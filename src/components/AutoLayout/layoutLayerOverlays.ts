import type { LayoutPose } from './layoutMotionGeometry';

export const ghostAttribute = 'data-pk-al-ghost';
type Box = LayoutPose['to'];

interface ScrollArea {
  width: number;
  height: number;
  left: number;
}

/** Paint temporary layers inside a fixed scroll extent so their transform does not expand it. */
export class LayoutLayerOverlays {
  private retained = new Map<HTMLElement, () => void>();
  private area: ScrollArea = { left: 0, width: 0, height: 0 };

  constructor(private frame: HTMLElement) {}

  suspend() {
    for (const stage of this.retained.keys()) stage.hidden = true;
  }

  resize(area: ScrollArea) {
    const shift = this.area.left - area.left;
    this.area = area;
    for (const stage of this.retained.keys()) {
      this.size(stage);
      const clone = stage.firstElementChild as (Element & ElementCSSInlineStyle) | null;
      if (shift && clone) clone.style.left = `${parseFloat(clone.style.left) + shift}px`;
      stage.hidden = false;
    }
  }

  private size(stage: HTMLElement) {
    const { left, width, height } = this.area;
    Object.assign(stage.style, {
      left: `${left}px`,
      top: '0px',
      width: `${width}px`,
      height: `${height}px`,
    });
  }

  animate(
    element: Element,
    box: Box,
    frames: Keyframe[],
    options: KeyframeAnimationOptions,
    source?: Animation,
  ) {
    const { frame, area } = this;
    const view = frame.ownerDocument.defaultView!;
    const { left, top } = frame.getBoundingClientRect();
    const stage = frame.ownerDocument.createElement(frame.matches('ul, ol, menu') ? 'li' : 'div');
    stage.setAttribute(ghostAttribute, '');
    stage.setAttribute('aria-hidden', 'true');
    stage.inert = true;
    this.size(stage);
    const clone = element.cloneNode(true) as Element & ElementCSSInlineStyle;
    clone.removeAttribute('id');
    for (const nested of clone.querySelectorAll('[id]')) nested.removeAttribute('id');
    const controls = 'input, button, select, textarea, output';
    for (const control of [clone, ...clone.querySelectorAll(controls)]) {
      if (control.matches(controls)) {
        control.removeAttribute('name');
        control.removeAttribute('form');
      }
    }
    Object.assign(clone.style, {
      boxSizing: 'border-box',
      width: `${box.width}px`,
      height: `${box.height}px`,
      left: `${box.x - left - view.scrollX - frame.clientLeft - area.left}px`,
      top: `${box.y - top - view.scrollY - frame.clientTop}px`,
      right: 'auto',
      bottom: 'auto',
      margin: '0',
    });
    stage.append(clone);
    frame.append(stage);
    const animation = clone.animate(frames, options);
    if (source?.startTime != null) animation.startTime = source.startTime;
    const release = () => {
      this.retained.delete(stage);
      animation.onfinish = null;
      animation.cancel();
      if (source) {
        source.oncancel = null;
        source.cancel();
      }
      stage.remove();
    };
    this.retained.set(stage, release);
    animation.onfinish = release;
    if (source) source.oncancel = release;
  }

  clear() {
    for (const release of this.retained.values()) release();
  }
}
