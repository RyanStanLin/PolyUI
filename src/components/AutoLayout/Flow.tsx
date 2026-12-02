import {
  forwardRef,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ElementType,
  type ReactElement,
} from 'react';
import { cn } from '../../utils/cn';
import './Flow.css';

const flowClass = 'pk-auto-layout-flow';

interface FlowOptions {
  direction?: 'horizontal' | 'vertical';
  display?: 'block' | 'flex' | 'inline-flex';
  wrap?: boolean;
  alignItems?: CSSProperties['alignItems'];
  justifyContent?: CSSProperties['justifyContent'];
  gap?: string;
}

type FlowProps<T extends ElementType> = FlowOptions & { as?: T } & Omit<
    ComponentPropsWithRef<T>,
    keyof FlowOptions | 'as'
  >;

/** Internal AutoLayout track. Keep native sizing and the owning component's motion. */
export const AutoLayoutFlow = forwardRef<HTMLElement, FlowProps<ElementType>>(
  function AutoLayoutFlow(
    {
      as: Tag = 'div',
      direction,
      display,
      wrap,
      alignItems,
      justifyContent,
      gap,
      className,
      style,
      ...rest
    },
    ref,
  ) {
    const layout =
      display !== undefined ||
      direction ||
      wrap ||
      alignItems ||
      justifyContent ||
      gap !== undefined
        ? ({
            '--pk-flow-display': display,
            '--pk-flow-direction': direction === 'vertical' ? 'column' : undefined,
            '--pk-flow-wrap': wrap ? 'wrap' : undefined,
            '--pk-flow-align-items': alignItems,
            '--pk-flow-justify-content': justifyContent,
            '--pk-flow-gap': gap,
            ...style,
          } as CSSProperties)
        : style;
    return <Tag {...rest} ref={ref} className={cn(flowClass, className)} style={layout} />;
  },
) as <T extends ElementType = 'div'>(props: FlowProps<T>) => ReactElement | null;
