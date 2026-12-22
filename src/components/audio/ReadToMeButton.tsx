"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Square, Volume2 } from "lucide-react";
import { chooseNarrationVoice, claimNarration, makeNarrationChunks, ownsNarration, releaseNarration } from "@/lib/narration";

type ReadToMeButtonProps = {
  text?: string;
  paragraphs?: readonly string[];
  label?: string;
  className?: string;
  onParagraphChange?: (index: number | null) => void;
  resetKey?: string | number | null;
};
type Playback = "idle" | "speaking" | "paused" | "finished" | "error";

const secondary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-2 border-detective-blue-200 bg-white px-4 py-2 font-display text-sm font-bold text-detective-blue-800 transition-colors hover:bg-detective-blue-50";
const primary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-detective-blue-700 px-4 py-2 font-display text-sm font-bold text-white hover:bg-detective-blue-600";

export function ReadToMeButton({ text, paragraphs, label = "Read to me", className = "", onParagraphChange, resetKey }: ReadToMeButtonProps) {
  const content = JSON.stringify(paragraphs ?? [text ?? ""]);
  const chunks = useMemo(() => makeNarrationChunks(JSON.parse(content) as string[]), [content]);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [state, setState] = useState<Playback>("idle");
  const [speed, setSpeed] = useState<"gentle" | "slow">("gentle");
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
      window.speechSynthesis.cancel();
    }
    current.current = 0;
    setProgress(0);
    setState("idle");
    notify.current?.(null);
  }, [invalidate]);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window);
    try {
      if (localStorage.getItem("ip2kids-reading-speed") === "slow") setSpeed("slow");
    } catch { /* Optional preference. */ }
    const leave = () => stop();
    const hidden = () => { if (document.hidden && ownsNarration(stop)) stop(); };
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [stop]);

  useEffect(() => {
    stop();
    return () => {
      invalidate();
      if (ownsNarration(stop)) {
        releaseNarration(stop);
        window.speechSynthesis.cancel();
      }
    };
  }, [content, resetKey, stop, invalidate]);

  function chooseSpeed(value: "gentle" | "slow") {
    setSpeed(value);
    try { localStorage.setItem("ip2kids-reading-speed", value); } catch { /* Optional preference. */ }
  }

  function playFrom(start: number) {
    if (!supported || !chunks.length) return;
    claimNarration(stop);
    invalidate();
    const synth = window.speechSynthesis;
    synth.cancel();
    if (synth.paused) synth.resume();
    const session = generation.current;
    const voice = chooseNarrationVoice(synth.getVoices());
    setState("speaking");

    function fail() {
      if (generation.current !== session) return;
      invalidate();
      releaseNarration(stop);
      synth.cancel();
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
      speech.rate = (speed === "slow" ? .72 : .86) * chunk.rateScale;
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
    if (ownsNarration(stop)) window.speechSynthesis.cancel();
    setState("paused");
  }

  if (!chunks.length) return null;
  if (supported === false) return <p className={`text-sm text-detective-blue-700 ${className}`}>Read to me is not available in this browser. You can still read the text below.</p>;
  const busy = state === "speaking" || state === "paused";

  return (
    <div className={`flex flex-col items-start gap-2 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">
        {state === "speaking" ? <button type="button" onClick={pause} className={primary}><Pause className="h-4 w-4" aria-hidden="true"/>Pause</button>
          : state === "paused" ? <button type="button" onClick={() => playFrom(current.current)} className={primary}><Play className="h-4 w-4" aria-hidden="true"/>Resume</button>
          : <button type="button" disabled={supported !== true} onClick={() => playFrom(0)} className={secondary} aria-label={state === "finished" ? "Read again" : label}>{state === "finished" ? <RotateCcw className="h-4 w-4" aria-hidden="true"/> : <Volume2 className="h-4 w-4" aria-hidden="true"/>}{state === "finished" ? "Read again" : label}</button>}
        {busy && <button type="button" onClick={stop} className={secondary}><Square className="h-4 w-4" aria-hidden="true"/>Stop</button>}
        {busy && <button type="button" onClick={() => playFrom(0)} className={secondary} aria-label="Replay from the beginning"><RotateCcw className="h-4 w-4" aria-hidden="true"/>Replay</button>}
        <label className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-detective-blue-200 bg-white px-3 text-xs font-semibold text-detective-blue-800">
          Speed
          <select aria-label={`${label} reading speed`} value={speed} disabled={busy} onChange={event => chooseSpeed(event.target.value as "gentle" | "slow")} className="rounded bg-transparent py-2 font-semibold disabled:opacity-60"><option value="gentle">Gentle</option><option value="slow">Slow</option></select>
        </label>
      </div>
      {busy && <div className="flex w-full max-w-xs items-center gap-2 text-xs font-semibold text-detective-blue-700"><progress className="h-2 flex-1 overflow-hidden rounded-full accent-detective-blue-600" max={chunks.length} value={Math.max(0, progress - 1)} aria-label="Narration progress"/><span>Part {progress} of {chunks.length}</span></div>}
      <p className="text-xs text-detective-blue-700" role="status">{state === "error" ? "The voice could not play. Tap Read to me to try again, or read the text on screen." : state === "finished" ? "Reading complete!" : state === "paused" ? "Paused. Resume continues from the current sentence." : state === "speaking" ? "Reading aloud…" : ""}</p>
    </div>
  );
}
