import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export default function useCountUp(target, duration = 650) {
  const reducedMotion = useReducedMotion();
  const [value, setValue] = useState(reducedMotion ? target : 0);
  const current = useRef(value);

  useEffect(() => {
    const from = current.current;
    if (reducedMotion || from === target || typeof requestAnimationFrame !== 'function') {
      current.current = target;
      setValue(target);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const tick = time => {
      const progress = Math.min(1, Math.max(0, (time - start) / duration));
      current.current = from + (target - from) * (1 - (1 - progress) ** 3);
      setValue(current.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, reducedMotion]);

  return reducedMotion ? target : value;
}
