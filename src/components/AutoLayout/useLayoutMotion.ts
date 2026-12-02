import type { ElementType } from 'react';
import { settledSpringEasing } from '../../utils/spring';
import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';
import { fadeAttribute, LayoutViewport } from './layoutViewport';
import { ghostAttribute } from './layoutLayerOverlays';
import {
  clipInsets,
  interpolateBox,
  layoutKeyframes,
  measureBox,
  sameBox,
  type LayoutPose,
} from './layoutMotionGeometry';

const motionDisabled = '[data-pk-al-no-motion]';
const frameSelector = '.pk-auto-layout';
const layoutMotionId = 'polyui-autolayout-geometry';
const activeClip = 'data-pk-al-animating-clip';
const scrollingFrame = '[data-pk-al-scroll]';

function scrollOffset(
  element: Element,
  immediateCorrection?: Map<Element, readonly [number, number]>,
) {
  let x = 0;
  let y = 0;
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (!parent.matches(scrollingFrame)) continue;
    const [dx, dy] = immediateCorrection?.get(parent) ?? [parent.scrollLeft, parent.scrollTop];
    if (immediateCorrection && !immediateCorrection.has(parent)) continue;
    x += dx;
    y += dy;
  }
  return { x, y };
}

function isRelevantMutation(record: MutationRecord) {
  if (record.attributeName === activeClip || record.attributeName === fadeAttribute) return false;
  if (record.target instanceof Element && record.target.closest(`[${ghostAttribute}]`))
    return false;
  return (
    record.type !== 'childList' ||
    [...record.addedNodes, ...record.removedNodes].some(
      (node) => !(node instanceof Element && node.hasAttribute(ghostAttribute)),
    )
  );
}

interface Layer {
  root: Element;
  box: LayoutPose['to'];
  clipped: boolean;
  pose?: LayoutPose;
  motion?: Animation;
  entrance?: Animation;
  clipMotion?: Animation;
}

function currentBox(layer: Layer) {
  if (!layer.motion || !layer.pose || layer.motion.playState === 'finished') return layer.box;
  return interpolateBox(layer.pose, layer.motion.effect?.getComputedTiming().progress ?? 0);
}

function isLayoutBox(element: Element) {
  // Script, template, and display:contents nodes have no paint box. Inline SVG is a layer.
  return element.getClientRects().length > 0;
}

function motionTiming(root: Element, view: Window): KeyframeAnimationOptions {
  const style = view.getComputedStyle(root);
  const time = style.getPropertyValue('--pk-duration-morph').trim();
  const duration = parseFloat(time) * (time.endsWith('ms') ? 1 : 1000);
  return {
    duration: Number.isFinite(duration) ? Math.max(0, duration) : 380,
    easing: settledSpringEasing(root),
    fill: 'backwards',
  };
}

function stop(layer: Layer, element: Element) {
  layer.motion?.cancel();
  layer.entrance?.cancel();
  if (layer.clipMotion) {
    layer.clipMotion.cancel();
    element.removeAttribute(activeClip);
  }
}

class LayoutMotionObserver {
  private frames = new Set<HTMLElement>();
  private layers = new Map<Element, Layer>();
  private viewports = new Map<HTMLElement, LayoutViewport>();
  private observed = new Set<Element>();
  private queued = false;
  private mutations = new MutationObserver((records) => {
    if (records.some(isRelevantMutation)) this.queue();
  });
  private resize = new ResizeObserver(() => this.queue());
  private reducedMotion: MediaQueryList;

  constructor(private view: Window) {
    this.reducedMotion = view.matchMedia('(prefers-reduced-motion: reduce)');
    this.reducedMotion.addEventListener('change', this.queue);
    view.addEventListener('resize', this.queue);
  }

  private queue = () => {
    if (this.queued) return;
    this.queued = true;
    queueMicrotask(() => {
      this.queued = false;
      if (this.frames.size) this.refresh();
    });
  };

  private observe(frame: HTMLElement) {
    this.mutations.observe(frame, {
      subtree: true,
      childList: true,
      attributes: true,
      characterData: true,
    });
  }

  register(frame: HTMLElement) {
    this.frames.add(frame);
    this.viewports.set(frame, new LayoutViewport(frame, this.view));
    this.observe(frame);
    this.queue();
    return () => {
      this.frames.delete(frame);
      this.viewports.get(frame)?.dispose();
      this.viewports.delete(frame);
      this.mutations.disconnect();
      if (this.frames.size) {
        this.frames.forEach((element) => this.observe(element));
        this.queue();
        return;
      }
      this.resize.disconnect();
      this.reducedMotion.removeEventListener('change', this.queue);
      this.view.removeEventListener('resize', this.queue);
      this.layers.forEach(stop);
      observers.delete(this.view.document);
    };
  }

  private refresh() {
    const members = new Map<Element, Element>();
    const observed = new Set<Element>();
    for (const frame of this.frames) {
      if (!frame.isConnected) continue;
      const children = [...frame.children].filter((child) => !child.hasAttribute(ghostAttribute));
      observed.add(frame);
      children.forEach((child) => observed.add(child));
      if (this.reducedMotion.matches || frame.closest(motionDisabled)) continue;
      let root: Element = frame;
      for (
        let parent = root.parentElement?.closest(frameSelector);
        parent;
        parent = parent.parentElement?.closest(frameSelector)
      ) {
        root = parent;
      }
      members.set(frame, root);
      for (const child of children) {
        if (!child.matches(motionDisabled)) members.set(child, root);
      }
    }

    for (const element of this.observed) {
      if (!observed.has(element)) this.resize.unobserve(element);
    }
    for (const element of observed) {
      if (!this.observed.has(element)) this.resize.observe(element, { box: 'border-box' });
    }
    this.observed = observed;

    // Detach only our geometry effects while measuring the underlying CSS layout.
    // Keeping their timelines running lets unrelated updates leave in-flight motion alone.
    const removedBoxes = new Map<Element, LayoutPose['to']>();
    const effects = new Map<Element, KeyframeEffect>();
    const entrances = new Map<Element, KeyframeEffect>();
    for (const [element, layer] of this.layers) {
      if (members.get(element) !== layer.root) {
        if (!element.isConnected) removedBoxes.set(element, currentBox(layer));
        stop(layer, element);
        continue;
      }
      for (const [animation, detached] of [
        [layer.motion, effects],
        [layer.entrance, entrances],
      ] as const) {
        if (animation?.effect instanceof KeyframeEffect && animation.playState !== 'finished') {
          detached.set(element, animation.effect);
          animation.effect.target = null;
        }
      }
    }
    const corrections = new Map<Element, readonly [number, number]>();
    const listMutations = new Map<Element, NonNullable<ReturnType<LayoutViewport['mutations']>>>();
    for (const [frame, viewport] of this.viewports) {
      if (!frame.isConnected) continue;
      const reduced = this.reducedMotion.matches || !!frame.closest(motionDisabled);
      const correction = viewport.sync(reduced);
      if (correction[0] || correction[1]) corrections.set(frame, correction);
      if (!reduced) {
        const mutation = viewport.mutations();
        if (mutation) listMutations.set(frame, mutation);
      }
    }

    const next = new Map<Element, Layer>();
    const dirty = new Set<Element>();
    const oldRoots = new Set(Array.from(this.layers.values(), (layer) => layer.root));
    for (const [element, root] of members) {
      if (!isLayoutBox(element)) continue;
      const box = measureBox(element, this.view);
      const scroll = scrollOffset(element);
      box.x += scroll.x;
      box.y += scroll.y;
      const previous = this.layers.get(element);
      const clipped = element.hasAttribute('data-pk-al-clip');
      next.set(element, { root, box, clipped });
      if (previous?.root !== root || previous.clipped !== clipped || !sameBox(previous.box, box))
        dirty.add(root);
    }
    for (const [element, previous] of this.layers) {
      if (!next.has(element)) dirty.add(previous.root);
    }

    const poses = new Map<Element, LayoutPose>();
    const timings = new Map<Element, KeyframeAnimationOptions>();
    for (const [element, layer] of next) {
      const previous = this.layers.get(element);
      if (!dirty.has(layer.root) && previous) {
        const effect = effects.get(element);
        if (effect) effect.target = element;
        next.set(element, previous);
      } else if (previous?.root === layer.root) {
        const from = currentBox(previous);
        const correction = scrollOffset(element, corrections);
        poses.set(element, {
          from: { ...from, x: from.x + correction.x, y: from.y + correction.y },
          to: layer.box,
        });
        previous.motion?.cancel();
        layer.entrance = previous.entrance;
        layer.clipMotion = previous.clipMotion;
      }
    }

    // Finish layout and style reads before attaching the effects that alter paint geometry.
    const changes: (() => void)[] = [];
    const startTime = this.view.document.timeline.currentTime;
    for (const [frame, mutation] of listMutations) {
      const viewport = this.viewports.get(frame as HTMLElement)!;
      const ancestorScroll = scrollOffset(frame);
      for (const element of mutation.removed) {
        const previous = this.layers.get(element);
        if (!previous) continue;
        const from = removedBoxes.get(element) ?? previous.box;
        const timing = motionTiming(previous.root, this.view);
        changes.push(() =>
          viewport.exit(
            element,
            {
              ...from,
              x: from.x - ancestorScroll.x,
              y: from.y - ancestorScroll.y,
            },
            timing,
            mutation.offset,
          ),
        );
      }
    }

    for (const [element, layer] of next) {
      if (!dirty.has(layer.root) || !oldRoots.has(layer.root)) continue;
      let timing = timings.get(layer.root);
      if (!timing) {
        timing = motionTiming(layer.root, this.view);
        timings.set(layer.root, timing);
      }
      const listMutation = element.parentElement && listMutations.get(element.parentElement);
      const pose = poses.get(element);
      if (!pose) {
        if (element !== layer.root) {
          const opacity = this.view.getComputedStyle(element).opacity;
          const sliding = listMutation?.added.has(element) ? listMutation : undefined;
          const parentElement = element.parentElement;
          const viewport =
            sliding?.needsEntranceOverlay && parentElement
              ? this.viewports.get(parentElement)
              : undefined;
          const options = {
            ...timing,
            delay: sliding?.entranceDelay ?? 0,
            id: 'polyui-autolayout-entrance',
          };
          const ancestorScroll = parentElement && scrollOffset(parentElement);
          changes.push(() => {
            layer.entrance = element.animate(
              viewport
                ? [{ opacity: 0 }, { opacity: 0 }]
                : sliding
                  ? [
                      { translate: sliding.offset, opacity: 0 },
                      { translate: '0px 0px', opacity },
                    ]
                  : [{ opacity: 0 }, { opacity }],
              viewport
                ? { ...options, id: 'polyui-autolayout-entrance-source', fill: 'both' }
                : options,
            );
            if (startTime != null) layer.entrance.startTime = startTime;
            if (viewport && sliding && ancestorScroll) {
              viewport.enter(
                element,
                {
                  ...layer.box,
                  x: layer.box.x - ancestorScroll.x,
                  y: layer.box.y - ancestorScroll.y,
                },
                sliding.offset,
                opacity,
                options,
                layer.entrance,
              );
            }
          });
        }
        continue;
      }
      const previous = this.layers.get(element)!;
      if (previous.clipped !== layer.clipped) {
        const { open, closed } = clipInsets(element, measureBox(element, this.view), this.view);
        const from = layer.clipMotion
          ? this.view.getComputedStyle(element).clipPath
          : previous.clipped
            ? closed
            : open;
        changes.push(() => {
          layer.clipMotion?.cancel();
          element.setAttribute(activeClip, '');
          const animation = element.animate(
            [{ clipPath: from }, { clipPath: layer.clipped ? closed : open }],
            {
              ...timing,
              id: 'polyui-autolayout-clip',
              fill: 'both',
            },
          );
          if (startTime != null) animation.startTime = startTime;
          layer.clipMotion = animation;
          animation.onfinish = () => {
            const current = this.layers.get(element);
            if (current?.clipMotion !== animation) return;
            element.removeAttribute(activeClip);
            current.clipMotion = undefined;
            animation.cancel();
            if (element.matches(scrollingFrame)) this.queue();
          };
        });
      }
      let parent: LayoutPose | undefined;
      for (let ancestor = element.parentElement; ancestor; ancestor = ancestor.parentElement) {
        const inherited = poses.get(ancestor);
        if (inherited && !sameBox(inherited.from, inherited.to)) {
          parent = inherited;
          break;
        }
      }
      if (sameBox(pose.from, pose.to) && !parent) continue;
      const keyframes = layoutKeyframes(pose, parent, this.view.getComputedStyle(element));
      changes.push(() => {
        layer.pose = pose;
        layer.motion = element.animate(keyframes, {
          ...timing,
          composite: 'add',
          delay: listMutation?.delays.get(element) ?? 0,
          id: layoutMotionId,
        });
        if (startTime != null) layer.motion.startTime = startTime;
      });
    }

    for (const [element, previous] of this.layers) {
      if (!next.has(element)) stop(previous, element);
    }
    for (const [element, effect] of entrances) {
      if (next.has(element)) effect.target = element;
    }
    this.layers = next;
    changes.forEach((apply) => apply());
  }
}

const observers = new WeakMap<Document, LayoutMotionObserver>();

export function useLayoutMotion(ref: { current: HTMLElement | null }, tag: ElementType) {
  useIsomorphicLayoutEffect(() => {
    const frame = ref.current;
    const document = frame?.ownerDocument;
    const view = document?.defaultView;
    if (
      !frame ||
      !document ||
      !view ||
      typeof frame.animate !== 'function' ||
      typeof ResizeObserver === 'undefined'
    )
      return;
    let observer = observers.get(document);
    if (!observer) {
      observer = new LayoutMotionObserver(view);
      observers.set(document, observer);
    }
    return observer.register(frame);
  }, [ref, tag]);
}
