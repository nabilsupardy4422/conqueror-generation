import { useCallback, useEffect, useRef, useState } from 'react';
import { useMotionValueEvent, useScroll, useVelocity } from 'motion/react';

/** Hysteresis gates visibility; velocity never drives the transform directly. */
export function useScrollNavigation(pinned: boolean) {
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const [hidden, setHidden] = useState(false);
  const sample = useRef({ y: 0, direction: 0, travel: 0, holdUntil: 0 });
  const reveal = useCallback(() => {
    sample.current.holdUntil = performance.now() + 1400;
    sample.current.travel = 0;
    setHidden(false);
  }, []);
  useEffect(() => { if (pinned) setHidden(false); }, [pinned]);
  useMotionValueEvent(velocity, 'change', speed => {
    const y = Math.max(0, scrollY.get());
    const state = sample.current;
    const delta = y - state.y;
    state.y = y;
    const focusInside = !!document.activeElement?.closest('[data-scroll-nav]');
    if (pinned || focusInside || y <= 100 || performance.now() < state.holdUntil) {
      state.travel = 0; state.direction = 0; setHidden(false); return;
    }
    if (Math.abs(speed) < 85 || Math.abs(delta) < .5) return;
    const direction = Math.sign(delta);
    state.travel = direction === state.direction ? state.travel + Math.abs(delta) : Math.abs(delta);
    state.direction = direction;
    if (direction > 0 && y > 240 && state.travel >= 56) setHidden(true);
    else if (direction < 0 && state.travel >= 24) setHidden(false);
  });
  return { hidden: hidden && !pinned, reveal };
}
