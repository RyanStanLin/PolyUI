import { useRef } from 'react';
import { allowsMotion, springStep } from '../utils/spring';
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';

/** Deform the existing layer through a single compression and settling spring. */
export function useSelectionPulse(
  ref: { current: HTMLElement | null },
  selection: boolean | string,
  enabled = true,
) {
  const previous = useRef(selection);
  const active = useRef<Animation | null>(null);
  useIsomorphicLayoutEffect(() => {
    const element = ref.current;
    const changed = previous.current !== selection;
    previous.current = selection;
    if (!element || !enabled || !allowsMotion(element)) {
      active.current?.cancel();
      return;
    }
    if (!changed) return;

    const style = getComputedStyle(element);
    const [x = 1, y = x] = (style.scale || '').split(' ').map((value) => Number(value) || 1);
    const flatX = Number(style.getPropertyValue('--pk-scale-capsule-squish-x')) || 1.06;
    const flatY = Number(style.getPropertyValue('--pk-scale-capsule-squish-y')) || 0.82;
    const keyframes = Array.from({ length: 31 }, (_, index) => {
      const time = index / 30;
      const peak = 0.3;
      const compressing = time < peak;
      const progress = springStep(compressing ? time / peak : (time - peak) / (1 - peak));
      const width = compressing ? x + (flatX - x) * progress : flatX + (1 - flatX) * progress;
      const height = compressing ? y + (flatY - y) * progress : flatY + (1 - flatY) * progress;
      return { scale: `${width} ${height}` };
    });
    active.current?.cancel();
    active.current = element.animate(keyframes, {
      id: 'polyui-selection-squish',
      duration: 380,
    });
  }, [ref, selection, enabled]);
  useIsomorphicLayoutEffect(() => () => active.current?.cancel(), []);
}
