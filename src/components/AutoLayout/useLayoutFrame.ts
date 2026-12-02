import { useRef, type ElementType } from 'react';
import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';

const axes = ['width', 'height'] as const;
type Size = Partial<Record<(typeof axes)[number], string>>;

/**
 * Capture the last Hug size when a Fill child converts the axis to Fixed.
 * Negative-gap visibility and paint order also depend on the actual DOM layers.
 */
export function useLayoutFrame(
  frame: { current: HTMLElement | null },
  tag: ElementType,
  widthMode: string,
  heightMode: string,
  firstOnTop: boolean,
  negativeX: string | undefined,
  negativeY: string | undefined,
  stretchAxis: 'width' | 'height' | undefined,
) {
  const previous = useRef<Size>({});
  useIsomorphicLayoutEffect(() => {
    const element = frame.current;
    if (!element) return;
    const measuresVisibility = negativeX !== undefined || negativeY !== undefined;
    const clearLock = (axis: 'width' | 'height') => {
      element.removeAttribute(`data-pk-al-${axis}-locked`);
      element.style.removeProperty(`--pk-al-locked-${axis}`);
    };
    const hugWidth = widthMode === 'hug';
    const hugHeight = heightMode === 'hug';
    if (!hugWidth) {
      delete previous.current.width;
      clearLock('width');
    }
    if (!hugHeight) {
      delete previous.current.height;
      clearLock('height');
    }
    if (!hugWidth && !hugHeight && !firstOnTop && !measuresVisibility && !stretchAxis) return;

    let layersWithOrder = new Set<HTMLElement | SVGElement>();
    let layersWithMargins = new Set<HTMLElement | SVGElement>();
    const clearMargins = (child: HTMLElement | SVGElement) => {
      child.removeAttribute('data-pk-al-overlap-x');
      child.removeAttribute('data-pk-al-overlap-y');
      child.style.removeProperty('--pk-al-negative-x');
      child.style.removeProperty('--pk-al-negative-y');
    };
    const clearOrder = (child: HTMLElement | SVGElement) => {
      child.removeAttribute('data-pk-al-layer-order');
      child.style.removeProperty('--pk-al-layer-z');
    };
    let first: HTMLElement | SVGElement | undefined;
    const measure = () => {
      if (!element.getClientRects().length) return;

      if (hugWidth || hugHeight) {
        const computed = getComputedStyle(element);
        for (const axis of axes) {
          if (axis === 'width' ? hugWidth : hugHeight) {
            previous.current[axis] = computed[axis];
          }
        }
      }
    };
    const synchronize = () => {
      const children = Array.from(element.children).filter(
        (child): child is HTMLElement | SVGElement =>
          (child instanceof HTMLElement || child instanceof SVGElement) &&
          !child.hasAttribute('data-pk-al-ghost'),
      );
      const inFlow = children.filter((child) => {
        if (child.hasAttribute('hidden') || child.hasAttribute('data-pk-al-absolute')) return false;
        const { display, position } = getComputedStyle(child);
        return display !== 'none' && position !== 'absolute' && position !== 'fixed';
      });

      if (stretchAxis) {
        element.toggleAttribute(
          'data-pk-al-stretch-lines',
          inFlow.length > 0 &&
            inFlow.every((child) => child.getAttribute(`data-pk-al-${stretchAxis}`) === 'fill'),
        );
      }

      if (firstOnTop) {
        for (const layer of layersWithOrder) {
          if (!children.includes(layer)) clearOrder(layer);
        }
        children.forEach((layer, index) => {
          const value = String(children.length - index);
          layer.toggleAttribute('data-pk-al-layer-order', true);
          if (layer.style.getPropertyValue('--pk-al-layer-z') !== value) {
            layer.style.setProperty('--pk-al-layer-z', value);
          }
        });
        layersWithOrder = new Set(children);
      }
      if (measuresVisibility) {
        for (const layer of layersWithMargins) {
          if (!inFlow.includes(layer)) clearMargins(layer);
        }
        for (const layer of inFlow) {
          if (
            negativeX !== undefined &&
            layer.style.getPropertyValue('--pk-al-negative-x') !== negativeX
          ) {
            layer.style.setProperty('--pk-al-negative-x', negativeX);
            layer.toggleAttribute('data-pk-al-overlap-x', true);
          }
          if (
            negativeY !== undefined &&
            layer.style.getPropertyValue('--pk-al-negative-y') !== negativeY
          ) {
            layer.style.setProperty('--pk-al-negative-y', negativeY);
            layer.toggleAttribute('data-pk-al-overlap-y', true);
          }
        }
        layersWithMargins = new Set(inFlow);
        element.toggleAttribute('data-pk-al-has-items', inFlow.length > 0);
      }
      if (measuresVisibility && first !== inFlow[0]) {
        first?.removeAttribute('data-pk-al-first');
        first = inFlow[0];
        first?.setAttribute('data-pk-al-first', '');
      }

      if ((hugWidth || hugHeight) && element.getClientRects().length) {
        for (const axis of axes) {
          const isHug = axis === 'width' ? hugWidth : hugHeight;
          const locked = `data-pk-al-${axis}-locked`;
          if (
            isHug &&
            !element.hasAttribute(locked) &&
            inFlow.some((child) => child.getAttribute(`data-pk-al-${axis}`) === 'fill')
          ) {
            const value = previous.current[axis] ?? getComputedStyle(element)[axis];
            if (axis === 'width') element.style.setProperty('--pk-al-locked-width', value);
            else element.style.setProperty('--pk-al-locked-height', value);
            element.setAttribute(locked, '');
          }
        }
        measure();
      }
    };

    synchronize();
    const changes = new MutationObserver((records) => {
      if (
        records.some(({ target, type }) =>
          type === 'childList'
            ? target === element
            : target instanceof Element && (target.parentElement === element || target === element),
        )
      ) {
        synchronize();
      }
    });
    changes.observe(element, {
      attributes: true,
      childList: true,
      subtree: true,
      attributeFilter: [
        'class',
        'style',
        'hidden',
        'data-pk-al-width',
        'data-pk-al-height',
        'data-pk-al-absolute',
      ],
    });
    const resize =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(() => {
            if (hugWidth || hugHeight) synchronize();
          });
    if (hugWidth || hugHeight) resize?.observe(element);
    return () => {
      changes.disconnect();
      resize?.disconnect();
      first?.removeAttribute('data-pk-al-first');
      layersWithOrder.forEach(clearOrder);
      layersWithMargins.forEach(clearMargins);
      element.removeAttribute('data-pk-al-has-items');
      element.removeAttribute('data-pk-al-stretch-lines');
    };
  }, [frame, tag, widthMode, heightMode, firstOnTop, negativeX, negativeY, stretchAxis]);
}
