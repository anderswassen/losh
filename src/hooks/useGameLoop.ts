import { useEffect, useRef } from 'react';

/**
 * requestAnimationFrame loop hook.
 * Calls the callback with delta time (clamped) on each frame.
 */
export function useGameLoop(
  callback: (dt: number, now: number) => void,
  active: boolean = true
) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const lastTimeRef = useRef(0);
  const rafRef = useRef(0);

  useEffect(() => {
    if (!active) return;

    lastTimeRef.current = performance.now();

    const loop = (time: number) => {
      const rawDt = time - lastTimeRef.current;
      const dt = Math.min(rawDt, 50); // clamp to avoid spiral of death
      lastTimeRef.current = time;
      callbackRef.current(dt, time);
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [active]);
}
