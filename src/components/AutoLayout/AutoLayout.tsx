import {
  forwardRef,
  useCallback,
  useRef,
  type ElementType,
  type ReactElement,
  type RefCallback,
} from 'react';
import { cn } from '../../utils/cn';
import {
  horizontalAlignment,
  verticalAlignment,
  length,
  layerStyles,
  paddingStyles,
  tracks,
  type LayoutStyle,
} from './layerStyles';
import { AutoLayoutFlow } from './Flow';
import { useLayoutFrame } from './useLayoutFrame';
import { useLayoutMotion } from './useLayoutMotion';
import type {
  AutoLayoutGridOptions,
  AutoLayoutItemProps,
  AutoLayoutProps,
  AutoLayoutStackOptions,
} from './types';
import './AutoLayout.css';

const DISTRIBUTION = { between: 'space-between', around: 'space-around', evenly: 'space-evenly' };
const zero = '0px';

function mightBeNegative(value: string) {
  return /^\s*-|\b(calc|min|max|clamp|var)\(/.test(value);
}

type RuntimeProps<P> = Omit<P, 'as'> & { as?: ElementType };
type RuntimeFrameProps = RuntimeProps<AutoLayoutProps> &
  Partial<Omit<AutoLayoutStackOptions & Omit<AutoLayoutGridOptions, 'direction'>, 'direction'>>;

const Frame = forwardRef<HTMLElement, RuntimeFrameProps>(function AutoLayout(props, forwardedRef) {
  const {
    as: Tag = 'div',
    direction = 'horizontal',
    padding,
    horizontalAlignment: x = 'leading',
    verticalAlignment: y = 'top',
    clipContent = false,
    overflowAlpha = true,
    scrollable,
    scrollSnapping = false,
    autoScrollToEdge = false,
    canvasStacking = 'last-on-top',
    withoutAnimation = false,
    width,
    height,
    minWidth,
    minHeight,
    maxWidth,
    maxHeight,
    absolute,
    cell,
    stroke,
    gap = 0,
    className,
    style,
    children,
    wrap = false,
    crossGap,
    autoSpacing = 'between',
    alignTextBaseline = false,
    columns = 2,
    rows = 'auto',
    rowGap,
    columnGap,
    ...rest
  } = props;

  const { data, style: sizing } = layerStyles({
    width,
    height,
    minWidth,
    minHeight,
    maxWidth,
    maxHeight,
    absolute,
    cell,
    stroke,
  });
  const grid = direction === 'grid';
  const horizontal = direction === 'horizontal';
  const singleTrack = !grid && !wrap;
  const snapping = singleTrack && scrollSnapping;
  const follow = singleTrack && autoScrollToEdge;
  const canScroll = scrollable ?? (clipContent || snapping || follow);
  const mainAlignment = horizontal ? x : y;
  const scrollAlignment =
    mainAlignment === 'center'
      ? 'center'
      : mainAlignment === 'leading' || mainAlignment === 'top'
        ? 'start'
        : 'end';
  const automatic = !grid && gap === 'auto';
  const automaticLines = crossGap === 'auto';
  const mainGap = gap === 'auto' ? zero : length(gap);
  const lineGap = automaticLines ? zero : length(crossGap ?? mainGap);
  const gapX = horizontal ? mainGap : wrap ? lineGap : zero;
  const gapY = horizontal ? (wrap ? lineGap : zero) : mainGap;
  const overlap = !grid && mightBeNegative(mainGap) ? `min(0px, ${mainGap})` : undefined;

  const alignX = horizontalAlignment[x];
  const alignY = verticalAlignment[y];
  const frameStyle: LayoutStyle = {
    ...sizing,
    ...paddingStyles(padding),
    '--pk-al-gap-x': grid ? (columnGap == null ? mainGap : length(columnGap)) : gapX,
    '--pk-al-gap-y': grid ? (rowGap == null ? mainGap : length(rowGap)) : gapY,
    '--pk-al-justify': automatic ? DISTRIBUTION[autoSpacing] : horizontal ? alignX : alignY,
    '--pk-al-align': horizontal && alignTextBaseline ? 'baseline' : horizontal ? alignY : alignX,
    '--pk-al-scroll-justify': automatic
      ? DISTRIBUTION[autoSpacing]
      : `safe ${horizontal ? alignX : alignY}`,
    '--pk-al-scroll-align':
      horizontal && alignTextBaseline ? 'baseline' : `safe ${horizontal ? alignY : alignX}`,
    '--pk-al-line-align': automaticLines ? 'space-between' : horizontal ? alignY : alignX,
    '--pk-flow-justify-items': grid ? alignX : undefined,
    '--pk-flow-align-items': grid ? alignY : undefined,
    '--pk-flow-grid-columns': grid ? tracks(columns) : undefined,
    '--pk-flow-grid-rows': grid && rows !== 'auto' ? tracks(rows) : undefined,
    ...style,
  };
  const element = useRef<HTMLElement>(null);
  const ref = useCallback(
    (node: HTMLElement | null) => {
      element.current = node;
      if (typeof forwardedRef === 'function') {
        const cleanup = (forwardedRef as RefCallback<HTMLElement>)(node);
        if (cleanup) {
          return () => {
            element.current = null;
            cleanup();
          };
        }
      } else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef],
  );
  useLayoutFrame(
    element,
    Tag,
    data['data-pk-al-width'],
    data['data-pk-al-height'],
    canvasStacking === 'first-on-top',
    horizontal ? overlap : undefined,
    horizontal ? undefined : overlap,
    !grid && wrap && !automaticLines ? (horizontal ? 'height' : 'width') : undefined,
  );
  useLayoutMotion(element, Tag);

  return (
    <AutoLayoutFlow
      as={Tag}
      {...rest}
      {...data}
      ref={ref}
      className={cn('pk-auto-layout', className)}
      data-pk-al-flow={direction}
      data-pk-al-wrap={!grid && wrap ? '' : undefined}
      tabIndex={rest.tabIndex ?? (canScroll ? 0 : undefined)}
      data-pk-al-clip={clipContent ? '' : undefined}
      data-pk-al-alpha={clipContent && overflowAlpha ? '' : undefined}
      data-pk-al-scroll={canScroll ? '' : undefined}
      data-pk-al-snap={canScroll && snapping ? '' : undefined}
      data-pk-al-follow={canScroll && follow ? '' : undefined}
      data-pk-al-scroll-align={scrollAlignment}
      data-pk-al-no-motion={withoutAnimation ? '' : undefined}
      style={frameStyle}
    >
      {children}
    </AutoLayoutFlow>
  );
});

const Item = forwardRef<HTMLElement, RuntimeProps<AutoLayoutItemProps>>(function AutoLayoutItem(
  {
    as: Tag = 'div',
    width,
    height,
    minWidth,
    minHeight,
    maxWidth,
    maxHeight,
    absolute,
    cell,
    stroke,
    style,
    className,
    children,
    ...rest
  },
  ref,
) {
  const { data, style: sizing } = layerStyles({
    width,
    height,
    minWidth,
    minHeight,
    maxWidth,
    maxHeight,
    absolute,
    cell,
    stroke,
  });
  return (
    <Tag
      {...rest}
      {...data}
      ref={ref}
      className={cn('pk-auto-layout-item', className)}
      style={{ ...sizing, ...style }}
    >
      {children}
    </Tag>
  );
});

type LayoutFrame = <T extends ElementType = 'div'>(
  props: AutoLayoutProps<T>,
) => ReactElement | null;
type LayoutItem = <T extends ElementType = 'div'>(
  props: AutoLayoutItemProps<T>,
) => ReactElement | null;

/** Figma-style horizontal, vertical and grid layout frames. */
export const AutoLayout = Object.assign(Frame as LayoutFrame, { Item: Item as LayoutItem });
