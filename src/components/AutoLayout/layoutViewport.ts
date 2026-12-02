import { springStep } from '../../utils/spring';
import { ghostAttribute, LayoutLayerOverlays } from './layoutLayerOverlays';
import type { LayoutPose } from './layoutMotionGeometry';

export const fadeAttribute = 'data-pk-al-fades';
const edgeTolerance = 1;
const scrollQuietTime = 150;
const stagger = 24;
const maxStagger = 144;

type Alignment = 'start' | 'center' | 'end';
interface ItemPosition {
  element: Element;
  start: number;
  end: number;
}
interface ViewportGeometry {
  horizontal: boolean;
  rtl: boolean;
  alignment: Alignment;
  size: number;
  limit: number;
  paddingStart: number;
  paddingEnd: number;
  items: ItemPosition[];
}

function clamp(value: number, limit: number) {
  return Math.max(0, Math.min(limit, value));
}

function offset(element: HTMLElement, { horizontal, rtl }: ViewportGeometry) {
  return horizontal ? element.scrollLeft * (rtl ? -1 : 1) : element.scrollTop;
}

const translate = (horizontal: boolean, distance: number) =>
  horizontal ? `${distance}px 0px` : `0px ${distance}px`;

export class LayoutViewport {
  private geometry?: ViewportGeometry;
  private lastGeometry?: ViewportGeometry;
  private following = false;
  private scrollDestination?: number;
  private scrollPosition?: number;
  private physicalScroll = { x: 0, y: 0 };
  private previousScroll = this.physicalScroll;
  private scrollFrame = 0;
  private snapTimer = 0;
  private pointer?: number;
  private scrollEnabled = false;
  private locked = false;
  private snapping = false;
  private reduced = false;
  private overlays: LayoutLayerOverlays;

  constructor(
    private frame: HTMLElement,
    private view: Window,
  ) {
    this.overlays = new LayoutLayerOverlays(frame);
  }

  private readPosition() {
    return this.geometry ? clamp(offset(this.frame, this.geometry), this.geometry.limit) : 0;
  }

  private writePosition(next: number) {
    const { frame, geometry } = this;
    if (!geometry) return;
    if (geometry.horizontal) {
      frame.scrollTo({ left: geometry.rtl ? -next : next, behavior: 'instant' });
    } else {
      frame.scrollTo({ top: next, behavior: 'instant' });
    }
    this.capturePosition();
    this.updateFade();
  }

  private capturePosition() {
    this.scrollPosition = this.readPosition();
    this.physicalScroll = { x: this.frame.scrollLeft, y: this.frame.scrollTop };
  }

  private edge() {
    return this.geometry?.alignment === 'start' ? 0 : (this.geometry?.limit ?? 0);
  }

  private stopScrolling() {
    this.view.cancelAnimationFrame(this.scrollFrame);
    this.scrollFrame = 0;
    this.scrollDestination = undefined;
  }

  private moveTo(target: number, animate: boolean) {
    if (target === this.scrollDestination && animate) return;
    const from = this.readPosition();
    this.stopScrolling();
    if (!animate || Math.abs(target - from) <= edgeTolerance) {
      this.writePosition(target);
      return;
    }
    this.scrollDestination = target;
    const time = this.view
      .getComputedStyle(this.frame)
      .getPropertyValue('--pk-duration-morph')
      .trim();
    const duration = parseFloat(time) * (time.endsWith('ms') ? 1 : 1000) || 380;
    const started = this.view.performance.now();
    const step = (timestamp: number) => {
      const progress = Math.min(1, Math.max(0, (timestamp - started) / duration));
      this.writePosition(from + (target - from) * springStep(progress));
      if (progress < 1) this.scrollFrame = this.view.requestAnimationFrame(step);
      else this.stopScrolling();
    };
    this.scrollFrame = this.view.requestAnimationFrame(step);
  }

  private clearSnap() {
    this.view.clearTimeout(this.snapTimer);
    this.snapTimer = 0;
  }

  private snap = () => {
    this.clearSnap();
    const geometry = this.geometry;
    if (!this.snapping || !geometry?.limit || this.pointer !== undefined || this.following) return;
    const { alignment, size, limit, paddingStart, paddingEnd } = geometry;
    const position = this.readPosition();
    const frameAnchor =
      alignment === 'start'
        ? paddingStart
        : alignment === 'end'
          ? size - paddingEnd
          : (size + paddingStart - paddingEnd) / 2;
    let target: number | undefined;
    for (const { start, end } of geometry.items) {
      const anchor = alignment === 'center' ? (start + end) / 2 : alignment === 'end' ? end : start;
      const candidate = clamp(anchor - frameAnchor, limit);
      if (target === undefined || Math.abs(candidate - position) < Math.abs(target - position)) {
        target = candidate;
      }
    }
    if (target === undefined) return;
    this.following = this.locked && Math.abs(target - this.edge()) <= edgeTolerance;
    this.moveTo(target, !this.reduced);
  };

  private scheduleSnap() {
    this.clearSnap();
    if (this.snapping && this.pointer === undefined && !this.following) {
      this.snapTimer = this.view.setTimeout(this.snap, scrollQuietTime);
    }
  }

  private onScroll = () => {
    this.updateFade();
    if (this.frame.hasAttribute('data-pk-al-animating-clip')) return;
    const position = this.readPosition();
    const changed = position !== this.scrollPosition;
    this.capturePosition();
    if (!changed) return;
    this.stopScrolling();
    this.following = this.locked && Math.abs(position - this.edge()) <= edgeTolerance;
    this.scheduleSnap();
  };

  private onScrollEnd = () => {
    if (this.snapTimer) this.snap();
  };

  private interrupt = () => {
    this.stopScrolling();
    this.clearSnap();
    this.following = this.locked && Math.abs(this.readPosition() - this.edge()) <= edgeTolerance;
  };

  private onPointerDown = (event: Event) => {
    if (!(event instanceof PointerEvent)) return;
    this.pointer = event.pointerId;
    this.interrupt();
  };

  private onPointerUp = (event: Event) => {
    if (!(event instanceof PointerEvent)) return;
    if (event.pointerId !== this.pointer) return;
    this.pointer = undefined;
    this.scheduleSnap();
  };

  private onKeyDown = (event: Event) => {
    if (!(event instanceof KeyboardEvent)) return;
    if (
      event.target === this.frame &&
      [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Home',
        'End',
        'PageUp',
        'PageDown',
        ' ',
      ].includes(event.key)
    ) {
      this.interrupt();
    }
  };

  private listen(enabled: boolean) {
    if (this.scrollEnabled === enabled) return;
    this.scrollEnabled = enabled;
    const method = enabled ? 'addEventListener' : 'removeEventListener';
    this.frame[method]('scroll', this.onScroll);
    this.frame[method]('scrollend', this.onScrollEnd);
    this.frame[method]('wheel', this.interrupt);
    this.frame[method]('keydown', this.onKeyDown);
    this.frame[method]('pointerdown', this.onPointerDown);
    this.view[method]('pointerup', this.onPointerUp);
    this.view[method]('pointercancel', this.onPointerUp);
    if (!enabled) {
      this.pointer = undefined;
      this.clearSnap();
      this.stopScrolling();
    }
  }

  private updateFade(staticEdges: string[] = []) {
    const { frame } = this;
    let edges = staticEdges;
    if (frame.hasAttribute('data-pk-al-alpha') && this.scrollEnabled) {
      const rangeX = this.geometry?.horizontal
        ? this.geometry.limit
        : frame.scrollWidth - frame.clientWidth;
      const rangeY =
        this.geometry && !this.geometry.horizontal
          ? this.geometry.limit
          : frame.scrollHeight - frame.clientHeight;
      const rtl = this.geometry?.rtl;
      const x = rtl ? rangeX + frame.scrollLeft : frame.scrollLeft;
      const y = frame.scrollTop;
      edges = [];
      if (x > edgeTolerance) edges.push('left');
      if (rangeX - x > edgeTolerance) edges.push('right');
      if (y > edgeTolerance) edges.push('top');
      if (rangeY - y > edgeTolerance) edges.push('bottom');
    }
    const value = edges.join(' ');
    if (!value) frame.removeAttribute(fadeAttribute);
    else if (frame.getAttribute(fadeAttribute) !== value) frame.setAttribute(fadeAttribute, value);
  }

  sync(reduced: boolean): readonly [number, number] {
    const { frame } = this;
    const previous = this.geometry;
    this.lastGeometry = previous;
    this.previousScroll = this.physicalScroll;
    const horizontal = frame.dataset.pkAlFlow === 'horizontal';
    const style = this.view.getComputedStyle(frame);
    const rtl = style.direction === 'rtl';
    const scrollEnabled = frame.hasAttribute('data-pk-al-scroll');
    const alignment = frame.dataset.pkAlScrollAlign as Alignment;
    const singleTrack = frame.dataset.pkAlFlow !== 'grid' && !frame.hasAttribute('data-pk-al-wrap');
    const locked = scrollEnabled && singleTrack && frame.hasAttribute('data-pk-al-follow');
    const previousPosition = this.scrollPosition;
    const size = horizontal ? frame.clientWidth : frame.clientHeight;
    this.overlays.suspend();
    const width = frame.scrollWidth;
    const height = frame.scrollHeight;
    const limit = Math.max(0, (horizontal ? width : height) - size);
    this.overlays.resize({ width, height, left: rtl ? frame.clientWidth - width : 0 });
    const position = horizontal ? frame.scrollLeft * (rtl ? -1 : 1) : frame.scrollTop;
    const { left, top } = frame.getBoundingClientRect();
    const x = left + frame.clientLeft;
    const y = top + frame.clientTop;
    const staticEdges = new Set<string>();
    const items: ItemPosition[] = [];
    for (const element of frame.children) {
      if (element.hasAttribute(ghostAttribute) || !element.getClientRects().length) continue;
      const bounds = element.getBoundingClientRect();
      if (!scrollEnabled && frame.hasAttribute('data-pk-al-alpha')) {
        if (bounds.left < x - edgeTolerance) staticEdges.add('left');
        if (bounds.right > x + frame.clientWidth + edgeTolerance) staticEdges.add('right');
        if (bounds.top < y - edgeTolerance) staticEdges.add('top');
        if (bounds.bottom > y + frame.clientHeight + edgeTolerance) staticEdges.add('bottom');
      }
      if (!singleTrack || element.hasAttribute('data-pk-al-absolute')) continue;
      const placement = this.view.getComputedStyle(element).position;
      if (placement === 'absolute' || placement === 'fixed') continue;
      const start =
        position +
        (horizontal
          ? rtl
            ? x + frame.clientWidth - bounds.right
            : bounds.left - x
          : bounds.top - y);
      items.push({ element, start, end: start + (horizontal ? bounds.width : bounds.height) });
    }
    const hadLock = this.locked;
    this.locked = locked;
    this.snapping = scrollEnabled && singleTrack && frame.hasAttribute('data-pk-al-snap');
    if (!this.snapping) this.clearSnap();
    this.listen(scrollEnabled);
    const justEnabled =
      locked &&
      (!hadLock ||
        !previous ||
        previous.horizontal !== horizontal ||
        previous.rtl !== rtl ||
        previous.alignment !== alignment);
    const axisChanged = previous && (previous.horizontal !== horizontal || previous.rtl !== rtl);
    if (axisChanged) this.stopScrolling();
    this.geometry = {
      horizontal,
      rtl,
      alignment,
      size,
      limit,
      items,
      paddingStart: parseFloat(horizontal ? style.paddingInlineStart : style.paddingTop) || 0,
      paddingEnd: parseFloat(horizontal ? style.paddingInlineEnd : style.paddingBottom) || 0,
    };
    this.reduced = reduced;
    this.capturePosition();
    if (!locked) this.following = false;
    if (justEnabled) this.following = true;

    let correction =
      scrollEnabled && !axisChanged && previousPosition !== undefined && previousPosition > limit
        ? this.readPosition() - previousPosition
        : 0;
    if (this.following) {
      this.moveTo(this.edge(), !reduced && !justEnabled && !!previous);
    } else if (
      locked &&
      previous &&
      previousPosition !== undefined &&
      previous.limit &&
      !axisChanged
    ) {
      // Keep the first surviving visible item at its previous screen coordinate.
      const nextStarts = new Map(items.map(({ element, start }) => [element, start]));
      const anchor = previous.items.find(
        ({ element, start, end }) =>
          end > previousPosition &&
          start < previousPosition + previous.size &&
          nextStarts.has(element),
      );
      if (anchor) {
        const shift = nextStarts.get(anchor.element)! - anchor.start;
        if (Math.abs(shift) > edgeTolerance) {
          this.stopScrolling();
          this.clearSnap();
          this.writePosition(clamp(previousPosition + shift, limit));
          correction = this.readPosition() - previousPosition;
        }
      }
    } else if (reduced && this.scrollDestination !== undefined) {
      this.moveTo(clamp(this.scrollDestination, limit), false);
    }

    // Reaching the edge through a clamp (e.g. after deleting the last items) reattaches the lock.
    if (locked && Math.abs(this.readPosition() - this.edge()) <= edgeTolerance)
      this.following = true;
    this.updateFade([...staticEdges]);
    if (reduced) this.overlays.clear();
    const signed = correction * (horizontal && rtl ? -1 : 1);
    return horizontal ? [signed, 0] : [0, signed];
  }

  mutations() {
    const geometry = this.geometry;
    const former = this.lastGeometry;
    if (
      !geometry ||
      !former ||
      !(geometry.limit || former.limit) ||
      geometry.horizontal !== former.horizontal ||
      this.frame.hasAttribute('data-pk-al-wrap') ||
      this.frame.dataset.pkAlFlow === 'grid'
    )
      return;
    const previous = new Set(former.items.map(({ element }) => element));
    const added = geometry.items.filter(({ element }) => !previous.has(element));
    const remaining = new Set(geometry.items.map(({ element }) => element));
    const removed = [...previous].filter(
      (element) => !remaining.has(element) && !element.isConnected,
    );
    if (!added.length && !removed.length) return;
    // Layout changes are sequenced from the part of the track where the list changed.
    const firstRetained = geometry.items.findIndex(({ element }) => previous.has(element));
    const firstAdded = geometry.items.findIndex(({ element }) => !previous.has(element));
    const fromStart =
      firstRetained < 0 ||
      (firstAdded >= 0
        ? firstAdded <= firstRetained
        : !remaining.has(previous.values().next().value!));
    const sign = (fromStart ? -1 : 1) * (geometry.horizontal && geometry.rtl ? -1 : 1);
    const distance = Math.min(geometry.size * 0.6, 96);
    const delays = new Map<Element, number>();
    const ordered = fromStart ? geometry.items : [...geometry.items].reverse();
    let index = 0;
    for (const { element } of ordered) {
      if (previous.has(element)) {
        delays.set(element, Math.min(maxStagger, index * stagger));
        index++;
      }
    }
    return {
      added: new Set(added.map(({ element }) => element)),
      removed,
      delays,
      entranceDelay: fromStart ? Math.min(96, (index + 1) * stagger) : 0,
      offset: translate(geometry.horizontal, distance * sign),
      needsEntranceOverlay: this.scrollEnabled && !fromStart,
    };
  }

  enter(
    element: Element,
    box: LayoutPose['to'],
    translation: string,
    opacity: string,
    options: KeyframeAnimationOptions,
    source: Animation,
  ) {
    this.overlays.animate(
      element,
      box,
      [
        { translate: translation, opacity: 0 },
        { translate: '0px 0px', opacity },
      ],
      options,
      source,
    );
  }

  exit(
    element: Element,
    box: LayoutPose['to'],
    options: KeyframeAnimationOptions,
    translation: string,
  ) {
    if (!this.frame.getClientRects().length) return;
    const adjusted = {
      ...box,
      x: box.x + this.frame.scrollLeft - this.previousScroll.x,
      y: box.y + this.frame.scrollTop - this.previousScroll.y,
    };
    this.overlays.animate(
      element,
      adjusted,
      [
        { translate: '0px 0px', opacity: 1 },
        { translate: translation, opacity: 0 },
      ],
      { ...options, id: 'polyui-autolayout-exit' },
    );
  }

  dispose() {
    this.listen(false);
    this.overlays.clear();
    this.frame.removeAttribute(fadeAttribute);
  }
}
