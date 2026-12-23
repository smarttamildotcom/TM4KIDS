"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import recordings from "@/lib/narration-recordings.json";
import { Pause, Play, RotateCcw, Square, Volume2 } from "lucide-react";
import { chooseNarrationVoice, claimNarration, makeNarrationChunks, ownsNarration, releaseNarration } from "@/lib/narration";

type ReadToMeButtonProps = {
  text?: string;
  paragraphs?: readonly string[];
  label?: string;
  className?: string;
  onParagraphChange?: (index: number | null) => void;
  fallbackId?: string;
  resetKey?: string | number | null;
  preferRecording?: boolean;
};
type Recording = { src: string; signature: string; voice?: "coral"; marks: { start: number; end: number; paragraph: number }[] };
const recordingMap = recordings as Record<string, Recording>;
type Playback = "idle" | "speaking" | "paused" | "finished" | "error";

const secondary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-2 border-detective-blue-200 bg-white px-4 py-2 font-display text-sm font-bold text-detective-blue-800 transition-colors hover:bg-detective-blue-50";
const primary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-detective-blue-700 px-4 py-2 font-display text-sm font-bold text-white hover:bg-detective-blue-600";

export function ReadToMeButton({ text, paragraphs, label = "Read to me", className = "", onParagraphChange, fallbackId, resetKey, preferRecording = false }: ReadToMeButtonProps) {
  const pathname = usePathname();
  const match = /^\/worlds\/([1-9]|1[0-5])\/?$/.exec(pathname ?? "");
  const inAdventure = !!match && fallbackId === `w${match[1]}-passage`;
  const content = JSON.stringify(paragraphs ?? [text ?? ""]);
  const chunks = useMemo(() => makeNarrationChunks(JSON.parse(content) as string[]), [content]);
  const recorded = fallbackId ? recordingMap[fallbackId] : undefined;
  const fallback = recorded && recorded.signature === chunks.map(chunk => chunk.text).join(" ") ? recorded : undefined;
  const [supported, setSupported] = useState<boolean | null>(null);
  const [state, setState] = useState<Playback>("idle");
  const [engine, setEngine] = useState<"device" | "backup">("device");
  const useBackup = useRef(false);
  const recordingFailed = useRef(false);
  const media = useRef<HTMLAudioElement | null>(null);
  const mediaTick = useRef<ReturnType<typeof setInterval> | null>(null);
  const [progress, setProgress] = useState(0);
  const current = useRef(0);
  const generation = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const notify = useRef(onParagraphChange);
  notify.current = onParagraphChange;

  const clearTimer = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  // Cancellation invalidates callbacks BEFORE calling the browser's cancel.
  const invalidate = useCallback(() => {
    generation.current++;
    clearTimer();
    if (mediaTick.current !== null) clearInterval(mediaTick.current);
    mediaTick.current = null;
    if (media.current) {
      const audio = media.current;
      media.current = null;
      audio.onloadedmetadata = null; audio.ontimeupdate = null; audio.onerror = null; audio.onended = null;
      audio.pause(); audio.removeAttribute("src"); audio.load();
    }
    if (utterance.current) {
      utterance.current.onstart = null;
      utterance.current.onend = null;
      utterance.current.onerror = null;
      utterance.current = null;
    }
  }, [clearTimer]);

  const stop: () => void = useCallback(() => {
    invalidate();
    if (ownsNarration(stop)) {
      releaseNarration(stop);
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    }
    current.current = 0;
    setProgress(0);
    setState("idle");
    notify.current?.(null);
  }, [invalidate]);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && (!!fallback || ("speechSynthesis" in window && "SpeechSynthesisUtterance" in window)));
    if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
    const leave = () => stop();
    const hidden = () => { if (document.hidden && ownsNarration(stop)) stop(); };
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [stop, fallback]);

  useEffect(() => {
    stop();
    useBackup.current = false;
    recordingFailed.current = false;
    return () => {
      invalidate();
      if (ownsNarration(stop)) {
        releaseNarration(stop);
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      }
    };
  }, [content, resetKey, fallbackId, stop, invalidate]);

  function playRecorded(start: number) {
    if (!fallback) return;
    claimNarration(stop);
    invalidate();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    const session = generation.current;
    const marks = fallback.marks;
    start = Math.min(start, marks.length - 1);
    const first = marks[start];
    const last = marks[marks.length - 1];
    if (!first || !last) return;
    const audio = new Audio(fallback.src);
    media.current = audio;
    audio.preload = "auto";
    // Coral recordings already include the approved gentle delivery. Do not alter the voice.
    audio.playbackRate = fallback.voice === "coral" ? 1 : 1.09;
    audio.preservesPitch = fallback.voice === "coral";
    current.current = start;
    setProgress(start + 1);
    setEngine("backup");
    setState("speaking");
    notify.current?.(first.paragraph);
    const valid = () => generation.current === session && media.current === audio && ownsNarration(stop);
    const fail = () => {
      if (!valid()) return;
      const resume = current.current;
      invalidate(); releaseNarration(stop);
      recordingFailed.current = true; useBackup.current = false;
      if (fallback.voice !== "coral" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window) { playFrom(resume, false, true); return; }
      setState("error"); notify.current?.(null);
    };
    const finish = () => {
      if (!valid()) return;
      invalidate(); releaseNarration(stop); setProgress(marks.length); setState("finished"); notify.current?.(null);
    };
    const tick = () => {
      if (!valid() || audio.seeking || audio.currentTime < first.start - .1) return;
      if (audio.currentTime >= last.end + .05) { finish(); return; }
      let index = start;
      while (index + 1 < marks.length && audio.currentTime >= marks[index + 1].start) index++;
      if (index !== current.current) {
        current.current = index; setProgress(index + 1); notify.current?.(marks[index].paragraph);
      }
    };
    audio.onloadedmetadata = () => { if (valid() && Math.abs(audio.currentTime - first.start) > .15) audio.currentTime = first.start; };
    audio.ontimeupdate = tick;
    audio.onerror = fail;
    audio.onended = finish;
    try {
      audio.currentTime = first.start;
      mediaTick.current = setInterval(tick, 80);
      timer.current = setTimeout(fail, 20000);
      void audio.play().then(() => { if (valid()) clearTimer(); }).catch(fail);
    } catch { fail(); }
  }

  function playFrom(start: number, forceBackup = false, forceDevice = false) {
    if (!supported || !chunks.length) return;
    const hasNative = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
    const voices = hasNative ? window.speechSynthesis.getVoices() : [];
    if (fallback && !forceDevice && !recordingFailed.current && (preferRecording || forceBackup || useBackup.current || !hasNative || !chooseNarrationVoice(voices))) {
      useBackup.current = true;
      playRecorded(start);
      return;
    }
    if (!hasNative) { setState("error"); return; }
    claimNarration(stop);
    invalidate();
    const synth = window.speechSynthesis;
    synth.cancel();
    if (synth.paused) synth.resume();
    const session = generation.current;
    const voice = chooseNarrationVoice(voices);
    setEngine("device");
    setState("speaking");

    function fail() {
      if (generation.current !== session) return;
      invalidate();
      releaseNarration(stop);
      synth.cancel();
      if (fallback && !recordingFailed.current && !forceDevice) { useBackup.current = true; playRecorded(current.current); return; }
      setState("error");
      notify.current?.(null);
    }

    function read(index: number) {
      if (generation.current !== session || !ownsNarration(stop)) return;
      if (index >= chunks.length) {
        invalidate();
        releaseNarration(stop);
        setProgress(chunks.length);
        setState("finished");
        notify.current?.(null);
        return;
      }
      const chunk = chunks[index];
      current.current = index;
      setProgress(index + 1);
      const speech = new SpeechSynthesisUtterance(chunk.text);
      utterance.current = speech;
      speech.lang = voice?.lang || "en-GB";
      if (voice) speech.voice = voice;
      speech.rate = .85 * chunk.rateScale;
      speech.pitch = chunk.pitch;
      speech.volume = 1;
      const valid = () => generation.current === session && utterance.current === speech;
      speech.onstart = () => {
        if (!valid()) return;
        clearTimer();
        notify.current?.(chunk.paragraph);
        // Recover from a voice engine that never delivers an end event.
        timer.current = setTimeout(fail, Math.max(30000, chunk.text.length * 260));
      };
      speech.onend = () => {
        if (!valid()) return;
        clearTimer();
        utterance.current = null;
        current.current = Math.min(index + 1, chunks.length - 1);
        // The real end event determines when the next sentence may start.
        if (index === chunks.length - 1) read(index + 1);
        else timer.current = setTimeout(() => read(index + 1), chunk.pauseAfterMs);
      };
      speech.onerror = () => { if (valid()) fail(); };
      // Show the selected paragraph while a delayed browser voice starts.
      notify.current?.(chunk.paragraph);
      timer.current = setTimeout(fail, 15000);
      try { synth.speak(speech); } catch { fail(); }
    }

    read(start);
  }

  function pause() {
    // Native pause/resume is unreliable on some mobile engines. Pausing
    // cancels the current sentence; Resume repeats just that sentence.
    invalidate();
    if (ownsNarration(stop) && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setState("paused");
  }

  if (!inAdventure || !chunks.length) return null;
  if (supported === false) return <p className={`text-sm text-detective-blue-700 ${className}`}>Read to me is not available in this browser. You can still read the text below.</p>;
  const busy = state === "speaking" || state === "paused";
  const total = engine === "backup" && fallback ? fallback.marks.length : chunks.length;

  return (
    <div className={`flex flex-col items-start gap-2 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">
        {state === "speaking" ? <button type="button" onClick={pause} className={primary}><Pause className="h-4 w-4" aria-hidden="true"/>Pause</button>
          : state === "paused" ? <button type="button" onClick={() => playFrom(current.current)} className={primary}><Play className="h-4 w-4" aria-hidden="true"/>Resume</button>
          : <button type="button" disabled={supported !== true} onClick={() => { recordingFailed.current = false; playFrom(0); }} className={secondary} aria-label={state === "finished" ? "Read again" : label}>{state === "finished" ? <RotateCcw className="h-4 w-4" aria-hidden="true"/> : <Volume2 className="h-4 w-4" aria-hidden="true"/>}{state === "finished" ? "Read again" : label}</button>}
        {busy && <button type="button" onClick={stop} className={secondary}><Square className="h-4 w-4" aria-hidden="true"/>Stop</button>}
        {busy && <button type="button" onClick={() => playFrom(0)} className={secondary} aria-label="Replay from the beginning"><RotateCcw className="h-4 w-4" aria-hidden="true"/>Replay</button>}
        <span className="inline-flex min-h-11 items-center rounded-full border border-detective-blue-200 bg-white px-3 text-xs font-semibold text-detective-blue-800">Gentle speed</span>
        {fallback?.voice === "coral" && <span className="text-xs font-semibold text-detective-blue-700">Coral · AI-generated voice</span>}
      </div>
      {busy && <div className="flex w-full max-w-xs items-center gap-2 text-xs font-semibold text-detective-blue-700"><progress className="h-2 flex-1 overflow-hidden rounded-full accent-detective-blue-600" max={total} value={Math.max(0, progress - 1)} aria-label="Narration progress"/><span>Part {progress} of {total}</span></div>}
      <p className="text-xs text-detective-blue-700" role="status">{state === "error" ? "The voice could not play. Tap Read to me to try again, or read the text on screen." : state === "finished" ? "Reading complete!" : state === "paused" ? "Paused. Resume continues from the current part." : state === "speaking" ? ("Questy is reading aloud…") : ""}</p>
    </div>
  );
}
