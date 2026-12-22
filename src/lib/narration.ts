/** Speech chunks for child-friendly English narration. Playback waits for the
 * actual speech-end event; pauses below only control the gaps between chunks. */
export type NarrationChunk = { text: string; paragraph: number; pauseAfterMs: number; pitch: number; rateScale: number };

export function spokenEnglish(text: string) {
  return text
    .replace(/\bIP2Kids\b/gi, "I P two Kids")
    .replace(/\bIP\b/g, "I P")
    .replace(/\bXP\b/g, "X P")
    .replace(/\bHQ\b/g, "H Q")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[\uFE0F\u200D]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function makeNarrationChunks(paragraphs: readonly string[]): NarrationChunk[] {
  const chunks: NarrationChunk[] = [];
  for (let paragraph = 0; paragraph < paragraphs.length; paragraph++) {
    const text = spokenEnglish(paragraphs[paragraph]);
    if (!text) continue;
    // Segmenter keeps punctuation, abbreviations and quotation marks together.
    const sentences = typeof Intl.Segmenter === "function"
      ? Array.from(new Intl.Segmenter("en", { granularity: "sentence" }).segment(text), (part) => part.segment.trim())
      : (text.match(/[^.!?…]+(?:[.!?…]+["”’']?|$)/g) ?? [text]).map((part) => part.trim());
    for (const sentence of sentences) {
      if (!sentence) continue;
      const pieces: string[] = [];
      let remaining = sentence;
      // Short utterances also avoid long-speech stalls on some devices.
      while (remaining.length > 180) {
        const breakAt = remaining.lastIndexOf(" ", 180);
        if (breakAt < 1) break;
        pieces.push(remaining.slice(0, breakAt));
        remaining = remaining.slice(breakAt + 1).trim();
      }
      if (remaining) pieces.push(remaining);
      pieces.forEach((piece, index) => {
        const last = index === pieces.length - 1;
        // Questy sounds bright, curious and encouraging, never rushed.
        // The actual sentence-end event controls timing, not a guessed duration.
        const question = /\?["”’']?$/.test(piece);
        const delighted = /!["”’']?$/.test(piece) || /^(?:correct|yes|exactly|great|amazing|well done|brilliant)\b/i.test(piece);
        const gentle = /^(?:almost|not quite|try again|take your time)/i.test(piece);
        chunks.push({ text: piece, paragraph, pauseAfterMs: last ? (question ? 440 : delighted ? 350 : 300) : 140,
          pitch: delighted ? 1.43 : question ? 1.38 : gentle ? 1.24 : 1.31,
          rateScale: question ? .95 : gentle ? .94 : delighted ? 1.02 : 1 });
      });
    }
    const lastChunk = chunks[chunks.length - 1];
    if (lastChunk?.paragraph === paragraph) lastChunk.pauseAfterMs = 700;
  }
  return chunks;
}

export function chooseNarrationVoice(voices: readonly SpeechSynthesisVoice[], lang = "en-GB") {
  const base = lang.toLowerCase().split("-")[0];
  const english = voices.filter(voice => voice.lang.toLowerCase().replace("_", "-").split("-")[0] === base);
  const friendly = /\b(?:female|Samantha|Sonia|Serena|Karen|Moira|Tessa|Zira|Aria|Jenny|Libby|Emma|Ava|Allison|Susan|Victoria|Fiona|Joanna|Salli|Kimberly|Nicole|Natasha|Clara|Michelle|Amber|Ana|Sandy|Hannah|Kylie|Olivia|Cora|Mia|Nicky)\b/i;
  const score = (voice: SpeechSynthesisVoice) => {
    const locale = voice.lang.toLowerCase().replace("_", "-");
    return (voice.localService ? 6 : 0) + (/Natural|Enhanced|Premium|High Quality/i.test(voice.name) ? 12 : 0) + (locale === lang.toLowerCase() ? 8 : locale === "en-sg" ? 7 : locale === "en-gb" ? 5 : locale === "en-us" ? 3 : 0) + (friendly.test(voice.name) ? 4 : 0) + (voice.default ? 1 : 0);
  };
  return english.filter(voice => friendly.test(voice.name) && !/\bmale\b/i.test(voice.name)).sort((a, b) => score(b) - score(a))[0];
}

/** Only one read-to-me control may speak at once. */
let activeStop: (() => void) | null = null;
export function claimNarration(stop: () => void) {
  if (activeStop && activeStop !== stop) activeStop();
  activeStop = stop;
}
export function ownsNarration(stop: () => void) { return activeStop === stop; }
export function releaseNarration(stop: () => void) {
  if (activeStop === stop) activeStop = null;
}
export function stopAllNarration() { activeStop?.(); }
