import type { ElementType } from 'react';
import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';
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
    easing: style.getPropertyValue('--pk-ease-settle').trim() || 'cubic-bezier(0.22, 1, 0.36, 1)',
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
  private observed = new Set<Element>();
  private queued = false;
  private mutations = new MutationObserver((records) => {
    if (records.some((record) => record.attributeName !== activeClip)) this.queue();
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
    this.observe(frame);
    this.queue();
    return () => {
      this.frames.delete(frame);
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
    if (!this.reducedMotion.matches) {
      for (const frame of this.frames) {
        if (!frame.isConnected || frame.closest(motionDisabled)) continue;
        let root: Element = frame;
        for (
          let parent = root.parentElement?.closest(frameSelector);
          parent;
          parent = parent.parentElement?.closest(frameSelector)
        ) {
          root = parent;
        }
        members.set(frame, root);
        for (const child of frame.children) {
          if (!child.matches(motionDisabled)) members.set(child, root);
        }
      }
    }

    for (const element of this.observed) {
      if (!members.has(element)) this.resize.unobserve(element);
    }
    for (const element of members.keys()) {
      if (!this.observed.has(element)) this.resize.observe(element, { box: 'border-box' });
    }
    this.observed = new Set(members.keys());

    // Detach only our geometry effects while measuring the underlying CSS layout.
    // Keeping their timelines running lets unrelated updates leave in-flight motion alone.
    const effects = new Map<Element, KeyframeEffect>();
    for (const [element, layer] of this.layers) {
      if (members.get(element) !== layer.root) {
        stop(layer, element);
      } else if (
        layer.motion?.effect instanceof KeyframeEffect &&
        layer.motion.playState !== 'finished'
      ) {
        effects.set(element, layer.motion.effect);
        layer.motion.effect.target = null;
      }
    }

    const next = new Map<Element, Layer>();
    const dirty = new Set<Element>();
    const oldRoots = new Set(Array.from(this.layers.values(), (layer) => layer.root));
    for (const [element, root] of members) {
      if (!isLayoutBox(element)) continue;
      const box = measureBox(element, this.view);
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
        poses.set(element, { from: currentBox(previous), to: layer.box });
        previous.motion?.cancel();
        layer.entrance = previous.entrance;
        layer.clipMotion = previous.clipMotion;
      }
    }

    // Finish layout and style reads before attaching the effects that alter paint geometry.
    const changes: (() => void)[] = [];
    const startTime = this.view.document.timeline.currentTime;
    for (const [element, layer] of next) {
      if (!dirty.has(layer.root) || !oldRoots.has(layer.root)) continue;
      let timing = timings.get(layer.root);
      if (!timing) {
        timing = motionTiming(layer.root, this.view);
        timings.set(layer.root, timing);
      }
      const pose = poses.get(element);
      if (!pose) {
        if (element !== layer.root) {
          const opacity = this.view.getComputedStyle(element).opacity;
          changes.push(() => {
            layer.entrance = element.animate([{ opacity: 0 }, { opacity }], {
              ...timing,
              id: 'polyui-autolayout-entrance',
            });
            if (startTime != null) layer.entrance.startTime = startTime;
          });
        }
        continue;
      }
      const previous = this.layers.get(element)!;
      if (previous.clipped !== layer.clipped) {
        const { open, closed } = clipInsets(element, layer.box, this.view);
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
          id: layoutMotionId,
        });
        if (startTime != null) layer.motion.startTime = startTime;
      });
    }

    for (const [element, previous] of this.layers) {
      if (!next.has(element)) stop(previous, element);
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
