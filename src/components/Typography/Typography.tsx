import React from 'react';
import type { Format, Trend } from '@number-flow/react';
import type { TypographyVariant } from '../../tokens';
import { cn } from '../../utils/cn';
import { DynamicText, flattenPrimitiveChildren } from '../DynamicContent/DynamicText';
import './Typography.css';

export type TextColor =
  | 'inherit'
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'quaternary'
  | 'disabled'
  | 'inverted'
  | 'brand'
  | 'green'
  | 'red'
  | 'yellow'
  | 'white';

const COLOR_VAR: Record<Exclude<TextColor, 'inherit'>, string> = {
  primary: 'var(--pk-color-content-primary)',
  secondary: 'var(--pk-color-content-secondary)',
  tertiary: 'var(--pk-color-content-tertiary)',
  quaternary: 'var(--pk-color-content-quaternary)',
  disabled: 'var(--pk-color-content-disabled)',
  inverted: 'var(--pk-color-content-inverted)',
  brand: 'var(--pk-color-content-accent-brand)',
  green: 'var(--pk-color-content-accent-green)',
  red: 'var(--pk-color-content-accent-red)',
  yellow: 'var(--pk-color-content-accent-yellow)',
  white: 'var(--pk-color-fixed-white)',
};

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  /** Underlying element or React component to render. @default 'span' */
  as?: React.ElementType;
  /** Semantic PolyKit typographic token scale. @default 'body-3-regular' */
  variant?: TypographyVariant;
  /** Semantic foreground color token. @default 'inherit' */
  color?: TextColor;
  /** Enables tabular lining numerals (`tnum`). @default false */
  tabular?: boolean;
  /** Truncates overflowing text to 1 or 2 lines. */
  truncate?: boolean | 2;
  /** Sets modern CSS text-wrap mode (`balance` | `pretty`). */
  wrap?: 'balance' | 'pretty';
  /** Automatically animates numeric changes via NumberFlow and string changes via spring morph. @default true */
  animate?: boolean;
  /** Enables continuous passing of intermediate digits for numeric animations. @default false */
  continuous?: boolean;
  /** Optional Intl.NumberFormat options passed to NumberFlow when content is numeric. */
  numberFormat?: Format;
  /** Digit roll trend direction for NumberFlow values. */
  trend?: Trend;
}

export function Text({
  as: Component = 'span',
  variant = 'body-3-regular',
  color = 'inherit',
  tabular = false,
  truncate = false,
  wrap,
  animate = true,
  continuous = false,
  numberFormat,
  trend,
  className,
  style,
  children,
  ...rest
}: TextProps) {
  const flat = animate ? flattenPrimitiveChildren(children) : null;

  return (
    <Component
      className={cn(
        'pk-text',
        `pk-text-${variant}`,
        tabular && 'pk-tabular',
        truncate === true && 'pk-text--truncate',
        truncate === 2 && 'pk-text--line-clamp-2',
        wrap === 'balance' && 'pk-text--balance',
        wrap === 'pretty' && 'pk-text--pretty',
        className,
      )}
      style={{
        ...(color !== 'inherit' ? { ['--pk-text-color' as string]: COLOR_VAR[color] } : null),
        ...style,
      }}
      {...rest}
    >
      {flat !== null ? (
        <DynamicText
          animate={animate}
          continuous={continuous}
          numberFormat={numberFormat}
          trend={trend}
        >
          {flat}
        </DynamicText>
      ) : (
        children
      )}
    </Component>
  );
}

export interface HeadingProps extends Omit<TextProps, 'as'> {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
}

export function Heading({
  level = 2,
  variant = 'heading-2-strong',
  color = 'primary',
  wrap = 'balance',
  ...rest
}: HeadingProps) {
  const Tag = `h${level}` as React.ElementType;
  return <Text as={Tag} variant={variant} color={color} wrap={wrap} {...rest} />;
}
