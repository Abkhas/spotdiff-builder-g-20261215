// WebAudio market sounds: till bell on a find, low buzz on a miss,
// Mabel's claim whistle. No audio files, everything synthesised.
let ctx = null;
function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); return ctx; }
function tone(freq, t0, dur, type = "sine", gain = 0.12) {
  const a = ac(), o = a.createOscillator(), gn = a.createGain();
  o.type = type; o.frequency.value = freq;
  gn.gain.setValueAtTime(gain, a.currentTime + t0);
  gn.gain.exponentialRampToValueAtTime(0.001, a.currentTime + t0 + dur);
  o.connect(gn).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur);
}
export const sndFind = () => { tone(1318, 0, 0.18, "triangle"); tone(1760, 0.07, 0.24, "triangle"); };
export const sndMiss = () => tone(160, 0, 0.3, "sawtooth", 0.07);
export const sndMabel = () => { tone(880, 0, 0.12, "square", 0.05); tone(660, 0.12, 0.18, "square", 0.05); };
export const sndTool = () => tone(1046, 0, 0.15, "triangle", 0.09);
