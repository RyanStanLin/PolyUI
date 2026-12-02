import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react';

export type AutoLayoutFlow = 'horizontal' | 'vertical' | 'grid';
export type AutoLayoutLength = number | string;

/** Numbers are CSS pixels. Use an object for a fixed CSS length or token. */
export type AutoLayoutSize = 'hug' | 'fill' | number | { fixed: AutoLayoutLength };
export type AutoLayoutHorizontalAlignment = 'leading' | 'center' | 'trailing';
export type AutoLayoutVerticalAlignment = 'top' | 'center' | 'bottom';
export type AutoLayoutAutoSpacing = 'between' | 'around' | 'evenly';
export type AutoLayoutCanvasStacking = 'last-on-top' | 'first-on-top';

export interface AutoLayoutInsets {
  horizontal?: AutoLayoutLength;
  vertical?: AutoLayoutLength;
  top?: AutoLayoutLength;
  right?: AutoLayoutLength;
  bottom?: AutoLayoutLength;
  left?: AutoLayoutLength;
}

export interface AutoLayoutAbsolutePosition {
  top?: AutoLayoutLength;
  right?: AutoLayoutLength;
  bottom?: AutoLayoutLength;
  left?: AutoLayoutLength;
  /** Offset from the parent center. If set, the matching edge offsets are ignored. */
  centerX?: true | AutoLayoutLength;
  centerY?: true | AutoLayoutLength;
}

export interface AutoLayoutStroke {
  color: string;
  width: AutoLayoutLength;
  position?: 'inside' | 'center' | 'outside';
  /** Only inside strokes are eligible to take up layout space. Defaults to true. */
  includeInLayout?: boolean;
}

/** Grid tracks support fixed lengths, intrinsic Hug, and fractional Fill. */
export type AutoLayoutTrack = AutoLayoutSize | { fr: number };

export interface AutoLayoutGridCell {
  /** One-based CSS Grid line. Leave unspecified for automatic placement. */
  column?: number;
  row?: number;
  columnSpan?: number;
  rowSpan?: number;
  horizontalAlignment?: AutoLayoutHorizontalAlignment;
  verticalAlignment?: AutoLayoutVerticalAlignment;
}

export interface AutoLayoutItemOptions {
  /** Defaults to Hug contents. Fill takes effect inside a direct AutoLayout parent. */
  width?: AutoLayoutSize;
  height?: AutoLayoutSize;
  minWidth?: AutoLayoutLength;
  maxWidth?: AutoLayoutLength;
  minHeight?: AutoLayoutLength;
  maxHeight?: AutoLayoutLength;
  /** Ignore auto layout while positioning this layer relative to the frame. */
  absolute?: AutoLayoutAbsolutePosition;
  /** Placement and alignment when the parent flow is grid. */
  cell?: AutoLayoutGridCell;
  stroke?: AutoLayoutStroke;
  children?: ReactNode;
}

interface AutoLayoutFrameOptions extends AutoLayoutItemOptions {
  padding?: AutoLayoutLength | AutoLayoutInsets;
  horizontalAlignment?: AutoLayoutHorizontalAlignment;
  verticalAlignment?: AutoLayoutVerticalAlignment;
  clipContent?: boolean;
  /** Fade an edge while content overflows it. Requires clipContent. Defaults to true. */
  overflowAlpha?: boolean;
  /** Enable native scrolling with hidden scrollbars. Defaults to true with clipping, snapping, or edge following. */
  scrollable?: boolean;
  canvasStacking?: AutoLayoutCanvasStacking;
  /** Disable layout motion for this frame and its descendants. Defaults to false. */
  withoutAnimation?: boolean;
}

export interface AutoLayoutStackOptions extends AutoLayoutFrameOptions {
  direction?: 'horizontal' | 'vertical';
  /** Item gap in the flow direction. Auto distributes available space. */
  gap?: AutoLayoutLength;
  autoSpacing?: AutoLayoutAutoSpacing;
  wrap?: boolean;
  /** Distance between wrapped tracks, or Auto to distribute them. Defaults to the item gap. */
  crossGap?: AutoLayoutLength;
  alignTextBaseline?: boolean;
  /** Snap to the closest layer after scrolling an unwrapped stack. Defaults to false. */
  scrollSnapping?: boolean;
  /** Follow the aligned edge until the user scrolls away. Defaults to false. */
  autoScrollToEdge?: boolean;
}

export interface AutoLayoutGridOptions extends AutoLayoutFrameOptions {
  direction: 'grid';
  /** Number of equal Fill tracks, or explicit track definitions. */
  columns?: number | readonly AutoLayoutTrack[];
  /** Auto adds Hug rows as needed. */
  rows?: 'auto' | number | readonly AutoLayoutTrack[];
  gap?: AutoLayoutLength;
  columnGap?: AutoLayoutLength;
  rowGap?: AutoLayoutLength;
}

type ElementProps<T extends ElementType, P> = P & { as?: T } & Omit<
    ComponentPropsWithRef<T>,
    keyof P | 'as'
  >;

export type AutoLayoutProps<T extends ElementType = 'div'> =
  ElementProps<T, AutoLayoutStackOptions> | ElementProps<T, AutoLayoutGridOptions>;

export type AutoLayoutItemProps<T extends ElementType = 'div'> = ElementProps<
  T,
  AutoLayoutItemOptions
>;
