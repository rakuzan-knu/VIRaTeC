let context: AudioContext | null = null;
let muted = false;

function tone(
  frequency: number,
  start: number,
  length: number,
  type: OscillatorType,
  volume: number,
  slide = 0,
) {
  if (muted || typeof AudioContext === 'undefined') return;
  context ??= new AudioContext();
  if (context.state === 'suspended') void context.resume();
  const at = context.currentTime + start;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, at);
  if (slide) oscillator.frequency.exponentialRampToValueAtTime(frequency * slide, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(at);
  oscillator.stop(at + length + 0.05);
}

export const learningSound = {
  tap: () => tone(620, 0, 0.07, 'triangle', 0.07, 1.3),
  good: () => [523, 659, 988].forEach((f, i) => tone(f, i * 0.07, 0.24, 'triangle', 0.1)),
  bad: () => tone(210, 0, 0.32, 'sawtooth', 0.05, 0.6),
  win: () =>
    [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, i * 0.1, 0.5, 'sine', 0.11)),
  hop: (step: number) => tone(240 + step * 40, 0, 0.2, 'sine', 0.13, 1.8),
  whoosh: () => tone(120, 0, 0.55, 'sawtooth', 0.04, 6),
  isMuted: () => muted,
  toggle: () => (muted = !muted),
};
