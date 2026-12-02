import type { CSSProperties } from 'react';
import type {
  AutoLayoutHorizontalAlignment,
  AutoLayoutInsets,
  AutoLayoutItemOptions,
  AutoLayoutLength,
  AutoLayoutSize,
  AutoLayoutTrack,
  AutoLayoutVerticalAlignment,
} from './types';

export type LayoutStyle = CSSProperties &
  Record<`--pk-${'al' | 'flow'}-${string}`, string | number | undefined>;

export const horizontalAlignment: Record<AutoLayoutHorizontalAlignment, string> = {
  leading: 'start',
  center: 'center',
  trailing: 'end',
};

export const verticalAlignment: Record<AutoLayoutVerticalAlignment, string> = {
  top: 'start',
  center: 'center',
  bottom: 'end',
};

export function length(value: AutoLayoutLength): string {
  return typeof value === 'number' ? `${Number.isFinite(value) ? value : 0}px` : value;
}

function mode(size: AutoLayoutSize): 'hug' | 'fill' | 'fixed' {
  return size === 'hug' || size === 'fill' ? size : 'fixed';
}

function fixedValue(size: AutoLayoutSize) {
  if (typeof size === 'number') return length(size);
  if (typeof size === 'object') return length(size.fixed);
}

function position(center: AutoLayoutLength | true) {
  return center === true ? '50%' : `calc(50% + ${length(center)})`;
}

function gridPlacement(start?: number, span?: number) {
  if (start == null && span == null) return undefined;
  return `${start ?? 'auto'} / span ${Math.max(1, Math.trunc(span ?? 1))}`;
}

export function layerStyles({
  width = 'hug',
  height = 'hug',
  minWidth,
  maxWidth,
  minHeight,
  maxHeight,
  absolute,
  cell,
  stroke,
}: AutoLayoutItemOptions) {
  const style: LayoutStyle = {
    '--pk-al-width-value': fixedValue(width),
    '--pk-al-height-value': fixedValue(height),
    minWidth,
    minHeight,
    maxWidth,
    maxHeight,
  };
  const data = {
    'data-pk-al-layer': '',
    'data-pk-al-width': mode(width),
    'data-pk-al-height': mode(height),
    'data-pk-al-absolute': absolute ? '' : undefined,
    'data-pk-al-x-stretch':
      absolute && absolute.centerX == null && absolute.left != null && absolute.right != null
        ? ''
        : undefined,
    'data-pk-al-y-stretch':
      absolute && absolute.centerY == null && absolute.top != null && absolute.bottom != null
        ? ''
        : undefined,
  };
  if (absolute) {
    const { centerX, centerY } = absolute;
    style.left = centerX == null ? absolute.left : position(centerX);
    style.right = centerX == null ? absolute.right : undefined;
    style.top = centerY == null ? absolute.top : position(centerY);
    style.bottom = centerY == null ? absolute.bottom : undefined;
    if (centerX != null || centerY != null) {
      style.translate = `${centerX == null ? 0 : '-50%'} ${centerY == null ? 0 : '-50%'}`;
    }
  }
  if (cell && !absolute) {
    style.gridColumn = gridPlacement(cell.column, cell.columnSpan);
    style.gridRow = gridPlacement(cell.row, cell.rowSpan);
    style['--pk-al-cell-x'] =
      cell.horizontalAlignment && horizontalAlignment[cell.horizontalAlignment];
    style['--pk-al-cell-y'] = cell.verticalAlignment && verticalAlignment[cell.verticalAlignment];
  }
  if (stroke) {
    const position = stroke.position ?? 'inside';
    const width = length(stroke.width);
    if (position === 'inside' && stroke.includeInLayout !== false) {
      style.borderWidth = width;
      style.borderColor = stroke.color;
      style.borderStyle = 'solid';
    } else {
      style.outline = `${width} solid ${stroke.color}`;
      style.outlineOffset =
        position === 'outside' ? 0 : `calc(${width} * ${position === 'center' ? -0.5 : -1})`;
    }
  }
  return { data, style };
}

export function paddingStyles(padding: AutoLayoutLength | AutoLayoutInsets = 0): LayoutStyle {
  const sides =
    typeof padding === 'object'
      ? [
          padding.top ?? padding.vertical,
          padding.right ?? padding.horizontal,
          padding.bottom ?? padding.vertical,
          padding.left ?? padding.horizontal,
        ]
      : [padding, padding, padding, padding];
  const [top, right, bottom, left] = sides.map((side) => length(side ?? 0));
  return {
    '--pk-al-pad-top': top,
    '--pk-al-pad-right': right,
    '--pk-al-pad-bottom': bottom,
    '--pk-al-pad-left': left,
  };
}

export function tracks(value: number | readonly AutoLayoutTrack[]) {
  if (typeof value === 'number') {
    const count = Number.isFinite(value) ? Math.max(1, Math.trunc(value)) : 1;
    return `repeat(${count}, minmax(0, 1fr))`;
  }
  return (
    value
      .map((track) => {
        if (track === 'hug') return 'max-content';
        if (track === 'fill') return 'minmax(0, 1fr)';
        if (typeof track === 'object' && 'fr' in track) {
          const fraction = Number.isFinite(track.fr) ? Math.max(0, track.fr) : 1;
          return `minmax(0, ${fraction}fr)`;
        }
        return fixedValue(track);
      })
      .join(' ') || 'none'
  );
}
