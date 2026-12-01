interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LayoutPose {
  from: Box;
  to: Box;
}

const minSize = 0.001;
const precision = 0.02;
const mix = (a: number, b: number, progress: number) => a + (b - a) * progress;

export function measureBox(element: Element, view: Window): Box {
  const { x, y, width, height } = element.getBoundingClientRect();
  return { x: x + view.scrollX, y: y + view.scrollY, width, height };
}

export function sameBox(a: Box, b: Box) {
  return (
    Math.abs(a.x - b.x) < precision &&
    Math.abs(a.y - b.y) < precision &&
    Math.abs(a.width - b.width) < precision &&
    Math.abs(a.height - b.height) < precision
  );
}

export function interpolateBox({ from, to }: LayoutPose, progress: number): Box {
  return {
    x: mix(from.x, to.x, progress),
    y: mix(from.y, to.y, progress),
    width: mix(from.width, to.width, progress),
    height: mix(from.height, to.height, progress),
  };
}

export function clipInsets(element: Element, box: Box, view: Window) {
  const style = view.getComputedStyle(element);
  const border = [
    style.borderTopWidth,
    style.borderRightWidth,
    style.borderBottomWidth,
    style.borderLeftWidth,
  ];
  const overflow = [0, 0, 0, 0];
  for (const child of element.querySelectorAll('*')) {
    if (!child.getClientRects().length) continue;
    const layer = measureBox(child, view);
    overflow[0] = Math.min(overflow[0], layer.y - box.y);
    overflow[1] = Math.min(overflow[1], box.x + box.width - layer.x - layer.width);
    overflow[2] = Math.min(overflow[2], box.y + box.height - layer.y - layer.height);
    overflow[3] = Math.min(overflow[3], layer.x - box.x);
  }
  const inset = (values: (string | number)[]) =>
    `inset(${values.map((value) => (typeof value === 'number' ? `${value}px` : value)).join(' ')})`;
  // Extra room keeps shadows from appearing abruptly when the mask is released.
  return { closed: inset(border), open: inset(overflow.map((value) => value - 16)) };
}

export function layoutKeyframes(
  pose: LayoutPose,
  parent: LayoutPose | undefined,
  style: CSSStyleDeclaration,
) {
  const [originX = 0, originY = 0] = style.transformOrigin
    .split(' ')
    .map((value) => parseFloat(value) || 0);
  // Sample the inverse parent scale. Without it, a resizing nested frame stretches its children twice.
  const samples = parent ? 13 : 2;
  return Array.from({ length: samples }, (_, index) => {
    const progress = index / (samples - 1);
    const box = interpolateBox(pose, progress);
    const ancestor = parent && interpolateBox(parent, progress);
    const parentX =
      ancestor && parent
        ? Math.max(minSize, ancestor.width) / Math.max(minSize, parent.to.width)
        : 1;
    const parentY =
      ancestor && parent
        ? Math.max(minSize, ancestor.height) / Math.max(minSize, parent.to.height)
        : 1;
    const x = ancestor && parent ? parent.to.x + (box.x - ancestor.x) / parentX : box.x;
    const y = ancestor && parent ? parent.to.y + (box.y - ancestor.y) / parentY : box.y;
    const sx = pose.to.width === 0 ? 1 : Math.max(minSize, box.width) / pose.to.width / parentX;
    const sy = pose.to.height === 0 ? 1 : Math.max(minSize, box.height) / pose.to.height / parentY;
    return {
      translate: `${x - pose.to.x + originX * (sx - 1)}px ${y - pose.to.y + originY * (sy - 1)}px`,
      scale: `${sx} ${sy}`,
    };
  });
}
