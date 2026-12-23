/** Short, original sound effects. A single audio context is reused across
 * interactions, and each new cue replaces the previous one. No external audio
 * files or requests are needed. Narration uses its own independent player. */
type Cue = "correct" | "retry" | "discovery" | "caseFile" | "celebration";
type Note = { hz: number; at: number; length: number; volume?: number };
const cues: Record<Cue, Note[]> = {
  correct: [{hz:659.25,at:0,length:.17},{hz:880,at:.105,length:.23}],
  retry: [{hz:440,at:0,length:.17,volume:.65},{hz:349.23,at:.13,length:.24,volume:.55}],
  discovery: [{hz:523.25,at:0,length:.24},{hz:659.25,at:.12,length:.24},{hz:783.99,at:.24,length:.28},{hz:1046.5,at:.39,length:.48},{hz:1318.51,at:.54,length:.34,volume:.55}],
  caseFile: [{hz:587.33,at:0,length:.22},{hz:783.99,at:.14,length:.26},{hz:987.77,at:.30,length:.37}],
  celebration: [{hz:523.25,at:0,length:.42},{hz:659.25,at:.15,length:.42},{hz:783.99,at:.30,length:.42},{hz:1046.5,at:.45,length:.42}],
};

let context: AudioContext | null = null;
let active: GainNode | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let generation = 0;
let enabled = true;

export function soundEffectsEnabled() {
  try { return localStorage.getItem("ip2kids-sound") !== "off" && enabled; }
  catch { return enabled; }
}
export function stopSoundEffect() {
  generation++;
  if (timer !== null) { clearTimeout(timer); timer = null; }
  if (active) { try { active.disconnect(); } catch {} active = null; }
}
export function setSoundEffectsEnabled(value: boolean) {
  enabled = value;
  try { localStorage.setItem("ip2kids-sound", value ? "on" : "off"); } catch {}
  if (!value) stopSoundEffect();
}
export function playSoundEffect(cue: Cue) {
  if (typeof window === "undefined" || !soundEffectsEnabled()) return;
  const AudioContextCtor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return;
  stopSoundEffect();
  const current = generation;
  try {
    if (!context || context.state === "closed") context = new AudioContextCtor();
    const ctx = context;
    const play = () => {
      if (current !== generation || !soundEffectsEnabled() || ctx.state !== "running") return;
      try {
        const bus = ctx.createGain();
        bus.gain.value = .13;
        bus.connect(ctx.destination);
        active = bus;
        const start = ctx.currentTime + .015;
        for (const note of cues[cue]) {
          const t = start + note.at;
          const osc = ctx.createOscillator();
          const envelope = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(note.hz, t);
          envelope.gain.setValueAtTime(.0001, t);
          envelope.gain.exponentialRampToValueAtTime(note.volume ?? .75, t + .018);
          envelope.gain.exponentialRampToValueAtTime(.0001, t + note.length);
          osc.connect(envelope);
          envelope.connect(bus);
          osc.onended = () => { osc.disconnect(); envelope.disconnect(); };
          osc.start(t);
          osc.stop(t + note.length + .02);
        }
        timer = setTimeout(() => {
          if (current !== generation) return;
          bus.disconnect();
          active = null;
          timer = null;
        }, 1250);
      } catch { /* Sound is optional and must never block a game. */ }
    };
    // Called directly from a user gesture, including on iOS Safari.
    if (ctx.state === "running") play();
    else void ctx.resume().then(play).catch(() => {});
  } catch { /* Browser or device may not permit audio. */ }
}
export function playCelebrationSound() { playSoundEffect("celebration"); }
