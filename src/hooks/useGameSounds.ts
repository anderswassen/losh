import { useCallback, useRef } from 'react';

/**
 * Simple sound hook using Web Audio API.
 * We generate sounds programmatically to avoid needing audio files.
 */
export function useGameSounds() {
  const audioCtxRef = useRef<AudioContext | null>(null);

  const getCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    return audioCtxRef.current;
  }, []);

  const playShoot = useCallback(() => {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.1);
  }, [getCtx]);

  const playHeartPop = useCallback(() => {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.2);
  }, [getCtx]);

  const playKiss = useCallback(() => {
    const ctx = getCtx();
    const duration = 0.6;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const t = i / ctx.sampleRate;

      // Phase 1: lip suction build-up (0–0.15s) — filtered noise rising
      // Phase 2: wet smack pop (0.15–0.25s) — loud burst
      // Phase 3: juicy release (0.25–0.6s) — squelchy decay

      let sample = 0;

      if (t < 0.15) {
        // Suction: quiet filtered noise building up
        const rise = t / 0.15;
        const noise = (Math.random() * 2 - 1);
        sample = noise * rise * rise * 0.15;
        // Low rumble
        sample += Math.sin(2 * Math.PI * 120 * t) * rise * 0.1;
      } else if (t < 0.25) {
        // Wet smack: loud pop with multiple frequency components
        const pt = t - 0.15;
        const pop = Math.exp(-pt * 30);
        // Noise burst (the "smack")
        sample = (Math.random() * 2 - 1) * pop * 0.5;
        // Lip pop tone
        sample += Math.sin(2 * Math.PI * 800 * t) * pop * 0.3;
        sample += Math.sin(2 * Math.PI * 400 * t) * pop * 0.2;
        // Sub thump
        sample += Math.sin(2 * Math.PI * 150 * t) * pop * 0.25;
      } else {
        // Wet release: squelchy filtered noise decaying
        const rt = t - 0.25;
        const decay = Math.exp(-rt * 8);
        // Bubbly noise
        const noise = (Math.random() * 2 - 1);
        sample = noise * decay * 0.2;
        // Wobbling wet tone (frequency modulated for squelch)
        const wobble = Math.sin(2 * Math.PI * 25 * rt);
        sample += Math.sin(2 * Math.PI * (500 + wobble * 200) * t) * decay * 0.15;
        // Soft release pop
        sample += Math.sin(2 * Math.PI * 300 * t) * decay * 0.1;
      }

      data[i] = sample;
    }

    // Play through a bandpass filter for more realistic mouth sound
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, ctx.currentTime);
    filter.Q.setValueAtTime(0.8, ctx.currentTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.7, ctx.currentTime);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(ctx.currentTime);
  }, [getCtx]);

  return { playShoot, playHeartPop, playKiss };
}
