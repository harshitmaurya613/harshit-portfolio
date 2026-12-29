// Lightweight Web Audio API sound synthesizer for tactile OS and arcade game feedback

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(
  frequency: number,
  durationMs: number,
  volumePercent: number,
  type: OscillatorType = 'sine',
  endFrequency?: number
) {
  if (volumePercent <= 0) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (endFrequency !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFrequency), now + durationMs / 1000);
  }

  const gainVal = Math.min(0.18, (volumePercent / 100) * 0.14);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationMs / 1000 + 0.02);
}

export const osSounds = {
  click(enabled: boolean, volume: number) {
    if (!enabled) return;
    playTone(540, 40, volume * 0.45, 'sine', 380);
  },
  open(enabled: boolean, volume: number) {
    if (!enabled) return;
    playTone(360, 80, volume * 0.55, 'sine', 520);
    setTimeout(() => playTone(560, 120, volume * 0.45, 'sine', 700), 45);
  },
  close(enabled: boolean, volume: number) {
    if (!enabled) return;
    playTone(460, 75, volume * 0.45, 'sine', 280);
  },
  chime(enabled: boolean, volume: number) {
    if (!enabled) return;
    playTone(523.25, 180, volume * 0.55, 'triangle');
    setTimeout(() => playTone(659.25, 180, volume * 0.5, 'triangle'), 90);
    setTimeout(() => playTone(783.99, 280, volume * 0.45, 'triangle'), 180);
  },
  point(enabled: boolean, volume: number) {
    if (!enabled) return;
    playTone(620, 70, volume * 0.6, 'sine', 880);
  },
  error(enabled: boolean, volume: number) {
    if (!enabled) return;
    playTone(220, 160, volume * 0.6, 'sawtooth', 140);
  },
  win(enabled: boolean, volume: number) {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => playTone(n, 220, volume * 0.55, 'triangle'), idx * 85);
    });
  },
};
