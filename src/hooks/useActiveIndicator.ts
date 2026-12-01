import { useCallback, useRef, useState } from 'react';
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';

interface IndicatorGeometry {
  x: number;
  w: number;
  h: number;
}

/** Keep a travelling indicator aligned when labels, fonts, options, or width change. */
export function useActiveIndicator(value: string) {
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [geometry, setGeometry] = useState<IndicatorGeometry>({ x: 0, w: 0, h: 0 });
  const measure = useCallback(() => {
    const item = itemRefs.current[value];
    const next = item
      ? { x: item.offsetLeft, w: item.offsetWidth, h: item.offsetHeight }
      : { x: 0, w: 0, h: 0 };
    setGeometry((prev) =>
      prev.x === next.x && prev.w === next.w && prev.h === next.h ? prev : next,
    );
  }, [value]);

  // Also measure after React changes the option list, including a removed selection.
  useIsomorphicLayoutEffect(measure);

  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    const observe = () => {
      observer.disconnect();
      observer.observe(track);
      Object.values(itemRefs.current).forEach((item) => {
        if (item) observer.observe(item);
      });
      measure();
    };
    observe();
    const mutations = new MutationObserver(observe);
    mutations.observe(track, { childList: true, subtree: true });
    return () => {
      mutations.disconnect();
      observer.disconnect();
    };
  }, [measure]);

  return { trackRef, itemRefs, geometry };
}
