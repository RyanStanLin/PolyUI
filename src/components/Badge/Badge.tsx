import React from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  TriangleDownIcon,
  TriangleUpIcon,
  XIcon,
} from '@primer/octicons-react';
import type { Format, Trend } from '@number-flow/react';
import type { RadiusToken } from '../../tokens';
import { cn } from '../../utils/cn';
import { DynamicText } from '../DynamicContent/DynamicText';
import { Icon, renderVisualSlot, type OcticonProps, type VisualSlot } from '../Icon/Icon';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import { Text } from '../Typography/Typography';
import './Badge.css';

export type BadgeVariant =
  'brand' | 'neutral' | 'inverted' | 'yes' | 'no' | 'critical' | 'warning' | 'media';

const BADGE_STYLE: Record<
  BadgeVariant,
  { bg: string; fg: string; border?: boolean; borderColor?: string }
> = {
  brand: { bg: 'var(--pk-color-brand-500)', fg: 'var(--pk-color-fixed-white)' },
  neutral: {
    bg: 'var(--pk-color-grouped)',
    fg: 'var(--pk-color-content-secondary)',
    border: true,
    borderColor: 'var(--pk-color-border)',
  },
  inverted: {
    bg: 'var(--pk-color-inverted)',
    fg: 'var(--pk-color-content-inverted)',
  },
  yes: {
    bg: 'var(--pk-color-green-subtle)',
    fg: 'var(--pk-color-content-accent-green)',
  },
  no: {
    bg: 'var(--pk-color-red-subtle)',
    fg: 'var(--pk-color-content-accent-red)',
  },
  critical: {
    bg: 'var(--pk-color-red-500)',
    fg: 'var(--pk-color-fixed-white)',
  },
  warning: {
    bg: 'var(--pk-color-yellow-subtle)',
    fg: 'var(--pk-color-yellow-strong)',
  },
  media: {
    bg: 'var(--pk-color-grouped)',
    fg: 'var(--pk-color-content-primary)',
    border: true,
    borderColor: 'var(--pk-color-border)',
  },
};

export interface BadgeProps {
  /** Semantic tone styling for the badge. @default 'brand' */
  variant?: BadgeVariant;
  /** Compact height and padding scale. @default 'sm' */
  size?: 'xs' | 'sm';
  /** Uses uppercase condensed Barlow typography. @default true */
  condensed?: boolean;
  /** Uses full capsule radius. @default false */
  pill?: boolean;
  /** Explicit PolyKit radius token override. */
  radius?: RadiusToken;
  /** Legacy Octicon shorthand; prefer `leadingVisual`. */
  icon?: React.ComponentType<OcticonProps>;
  /** Custom node or Octicon rendered before the label. */
  leadingVisual?: VisualSlot;
  /** Custom node or Octicon rendered after the label. */
  trailingVisual?: VisualSlot;
  /** Animates numeric / text updates via NumberFlow / MorphText. @default true */
  animate?: boolean;
  /** Uses continuous digit passing in NumberFlow. @default false */
  continuous?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function Badge({
  variant = 'brand',
  size = 'sm',
  condensed = true,
  pill = false,
  radius,
  icon,
  leadingVisual,
  trailingVisual,
  animate = true,
  continuous = false,
  children,
  className,
}: BadgeProps) {
  const palette = BADGE_STYLE[variant];
  const r: RadiusToken = pill ? 'max' : (radius ?? (size === 'xs' ? '4xs' : '3xs'));
  const resolvedLeading = leadingVisual ?? icon;

  return (
    <SmoothSurface
      as="span"
      radius={r}
      background={palette.bg}
      border={palette.border}
      borderColor={palette.borderColor}
      inline
      clipClassName="pk-badge__inner"
      className={cn('pk-auto-layout-flow', 'pk-badge', `pk-badge--${size}`, className)}
      style={{ color: palette.fg }}
    >
      {renderVisualSlot(resolvedLeading, 'xs', 'pk-auto-layout-flow pk-badge__visual')}
      <Text
        variant={condensed ? 'caption-1-condensed' : 'caption-1-regular'}
        tabular
        animate={animate}
        continuous={continuous}
        className="pk-auto-layout-flow pk-badge__label"
      >
        {children}
      </Text>
      {renderVisualSlot(trailingVisual, 'xs', 'pk-auto-layout-flow pk-badge__visual')}
    </SmoothSurface>
  );
}

export type CounterLabelVariant = 'primary' | 'secondary' | 'brand' | 'yes' | 'no' | 'critical';

const COUNTER_STYLE: Record<CounterLabelVariant, { bg: string; fg: string; border?: boolean }> = {
  primary: { bg: 'var(--pk-color-inverted)', fg: 'var(--pk-color-content-inverted)' },
  secondary: {
    bg: 'var(--pk-color-grouped)',
    fg: 'var(--pk-color-content-secondary)',
    border: true,
  },
  brand: { bg: 'var(--pk-color-brand-500)', fg: 'var(--pk-color-fixed-white)' },
  yes: { bg: 'var(--pk-color-green-subtle)', fg: 'var(--pk-color-content-accent-green)' },
  no: { bg: 'var(--pk-color-red-subtle)', fg: 'var(--pk-color-content-accent-red)' },
  critical: { bg: 'var(--pk-color-red-500)', fg: 'var(--pk-color-fixed-white)' },
};

export interface CounterLabelProps {
  /** Numeric or text count value; numbers automatically animate via NumberFlow. */
  count?: number | string;
  /** Optional children shorthand when using `<CounterLabel>{12}</CounterLabel>`. */
  children?: React.ReactNode;
  /** Visual prominence variant. @default 'secondary' */
  variant?: CounterLabelVariant;
  /** Size scale. @default 'sm' */
  size?: 'xs' | 'sm' | 'md';
  /** Visual rendered before the count. */
  leadingVisual?: VisualSlot;
  /** Visual rendered after the count. */
  trailingVisual?: VisualSlot;
  /** Continuous NumberFlow digit animation. @default false */
  continuous?: boolean;
  /** Disables or enables dynamic count transition. @default true */
  animate?: boolean;
  /** Optional NumberFormat formatting options. */
  format?: Format;
  /** Digit roll direction hint. */
  trend?: Trend;
  /** Smooth corner radius token. @default 'max' */
  radius?: RadiusToken;
  className?: string;
  'aria-label'?: string;
}

/**
 * Quantitative counter pill powered by `@number-flow/react` and round pill chrome.
 */
export function CounterLabel({
  count,
  children,
  variant = 'secondary',
  size = 'sm',
  leadingVisual,
  trailingVisual,
  continuous = false,
  animate = true,
  format,
  trend,
  radius = 'max',
  className,
  'aria-label': ariaLabel,
}: CounterLabelProps) {
  const palette = COUNTER_STYLE[variant];
  const content = count !== undefined ? count : children;

  return (
    <SmoothSurface
      as="span"
      radius={radius}
      background={palette.bg}
      border={palette.border}
      borderColor="var(--pk-color-border)"
      inline
      aria-label={ariaLabel}
      clipClassName="pk-counter__inner"
      className={cn('pk-auto-layout-flow', 'pk-counter', `pk-counter--${size}`, className)}
      style={{ color: palette.fg }}
    >
      {renderVisualSlot(leadingVisual, 'xs', 'pk-auto-layout-flow pk-counter__visual')}
      <Text
        variant={size === 'xs' ? 'caption-2-regular' : 'body-4-strong'}
        tabular
        animate={animate}
        continuous={continuous}
        numberFormat={format}
        trend={trend}
        className="pk-auto-layout-flow pk-counter__value"
      >
        {content}
      </Text>
      {renderVisualSlot(trailingVisual, 'xs', 'pk-auto-layout-flow pk-counter__visual')}
    </SmoothSurface>
  );
}

export const Counter = CounterLabel;

export type TokenVariant = 'default' | 'brand' | 'subtle' | 'yes' | 'no' | 'critical' | 'outline';

const TOKEN_STYLE: Record<
  TokenVariant,
  { bg: string; fg: string; border: boolean; borderColor: string }
> = {
  default: {
    bg: 'var(--pk-color-grouped)',
    fg: 'var(--pk-color-content-primary)',
    border: true,
    borderColor: 'var(--pk-color-border)',
  },
  subtle: {
    bg: 'var(--pk-color-grouped-light)',
    fg: 'var(--pk-color-content-secondary)',
    border: true,
    borderColor: 'var(--pk-color-border-light)',
  },
  outline: {
    bg: 'var(--pk-color-surface)',
    fg: 'var(--pk-color-content-primary)',
    border: true,
    borderColor: 'var(--pk-color-border-strong)',
  },
  brand: {
    bg: 'var(--pk-color-brand-subtle)',
    fg: 'var(--pk-color-brand-strong)',
    border: true,
    borderColor: 'color-mix(in srgb, var(--pk-color-brand-500) 28%, transparent)',
  },
  yes: {
    bg: 'var(--pk-color-green-subtle)',
    fg: 'var(--pk-color-content-accent-green)',
    border: true,
    borderColor: 'color-mix(in srgb, var(--pk-color-green-600) 28%, transparent)',
  },
  no: {
    bg: 'var(--pk-color-red-subtle)',
    fg: 'var(--pk-color-content-accent-red)',
    border: true,
    borderColor: 'color-mix(in srgb, var(--pk-color-red-500) 28%, transparent)',
  },
  critical: {
    bg: 'var(--pk-color-red-500)',
    fg: 'var(--pk-color-fixed-white)',
    border: false,
    borderColor: 'transparent',
  },
};

export interface TokenProps {
  /** Token label string or element (alternative to `children`). */
  text?: React.ReactNode;
  children?: React.ReactNode;
  /** Semantic color variant. @default 'default' */
  variant?: TokenVariant;
  /** Size scale. @default 'md' */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Underlying element tag (`span`, `button`, or `a`). @default 'span' */
  as?: 'span' | 'button' | 'a';
  href?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  /** Renders a smooth remove button and supports Backspace/Delete removal. */
  onRemove?: () => void;
  /** Hides the trailing remove button even when `onRemove` is provided. @default false */
  hideRemoveButton?: boolean;
  /** Accessible label for the remove icon button. */
  removeLabel?: string;
  /** Highlights the token as active/selected. @default false */
  selected?: boolean;
  /** Primer alias for `selected`. */
  isSelected?: boolean;
  /** Custom visual rendered before token text (Octicon, Avatar, dot, etc.). */
  leadingVisual?: VisualSlot;
  /** Custom visual rendered after token text (CounterLabel, badge, Octicon, etc.). */
  trailingVisual?: VisualSlot;
  /** Disables interaction cleanly. @default false */
  disabled?: boolean;
  /** Smooth radius token. @default 'sm' */
  radius?: RadiusToken;
  /** Animates dynamic token text & number transitions. @default true */
  animate?: boolean;
  className?: string;
}

/**
 * Composable metadata Token with `leadingVisual`, `trailingVisual`, removable `onRemove`,
 * interactive states, continuous corners, and dynamic text animation.
 */
export function Token({
  text,
  children,
  variant = 'default',
  size = 'md',
  as = 'span',
  href,
  onClick,
  onRemove,
  hideRemoveButton = false,
  removeLabel,
  selected = false,
  isSelected = false,
  leadingVisual,
  trailingVisual,
  disabled = false,
  radius = 'sm',
  animate = true,
  className,
}: TokenProps) {
  const active = selected || isSelected;
  const palette = TOKEN_STYLE[active && variant === 'default' ? 'brand' : variant];
  const labelContent = text !== undefined ? text : children;
  const interactive = !disabled && (as === 'button' || as === 'a' || Boolean(onClick));
  const actionTag = as !== 'span' ? as : onClick ? 'button' : 'span';
  const separateAction = Boolean(onRemove && !hideRemoveButton && actionTag !== 'span');
  const rootTag = separateAction ? 'span' : actionTag;
  const Action = actionTag === 'a' ? 'a' : 'button';
  const resolvedLabel =
    typeof labelContent === 'string' || typeof labelContent === 'number'
      ? String(labelContent)
      : 'token';

  return (
    <SmoothSurface
      as={rootTag}
      type={rootTag === 'button' ? 'button' : undefined}
      href={rootTag === 'a' ? href : undefined}
      disabled={rootTag === 'button' ? disabled : undefined}
      radius={radius}
      background={palette.bg}
      border={palette.border}
      borderColor={active ? 'var(--pk-color-brand-500)' : palette.borderColor}
      inline
      onClick={!separateAction && !disabled ? onClick : undefined}
      onKeyDown={(e: React.KeyboardEvent) => {
        if (!disabled && onRemove && (e.key === 'Backspace' || e.key === 'Delete')) {
          e.preventDefault();
          onRemove();
        }
      }}
      data-selected={active ? 'true' : undefined}
      data-interactive={interactive ? 'true' : undefined}
      clipClassName="pk-token__inner"
      className={cn(
        'pk-auto-layout-flow',
        'pk-token',
        `pk-token--${size}`,
        disabled && 'pk-token--disabled',
        className,
      )}
      style={{ color: palette.fg }}
    >
      {separateAction ? (
        <Action
          type={actionTag === 'button' ? 'button' : undefined}
          href={actionTag === 'a' && !disabled ? href : undefined}
          disabled={actionTag === 'button' ? disabled : undefined}
          aria-disabled={disabled || undefined}
          onClick={!disabled ? onClick : undefined}
          className="pk-auto-layout-flow pk-token__action"
        >
          {renderVisualSlot(
            leadingVisual,
            size === 'xs' ? '2xs' : 'xs',
            'pk-auto-layout-flow pk-token__visual',
          )}
          <Text
            variant={size === 'lg' ? 'body-3-strong' : 'body-4-strong'}
            animate={animate}
            className="pk-auto-layout-flow pk-token__label"
          >
            {labelContent}
          </Text>
          {renderVisualSlot(
            trailingVisual,
            size === 'xs' ? '2xs' : 'xs',
            'pk-auto-layout-flow pk-token__visual',
          )}
        </Action>
      ) : (
        <>
          {renderVisualSlot(
            leadingVisual,
            size === 'xs' ? '2xs' : 'xs',
            'pk-auto-layout-flow pk-token__visual',
          )}
          <Text
            variant={size === 'lg' ? 'body-3-strong' : 'body-4-strong'}
            animate={animate}
            className="pk-auto-layout-flow pk-token__label"
          >
            {labelContent}
          </Text>
          {renderVisualSlot(
            trailingVisual,
            size === 'xs' ? '2xs' : 'xs',
            'pk-auto-layout-flow pk-token__visual',
          )}
        </>
      )}
      {onRemove && !hideRemoveButton && (
        <AutoLayoutFlow
          as="button"
          type="button"
          disabled={disabled}
          aria-label={removeLabel ?? `Remove ${resolvedLabel}`}
          onClick={(e) => {
            e.stopPropagation();
            if (!disabled) onRemove();
          }}
          className="pk-token__remove"
        >
          <Icon icon={XIcon} size="2xs" />
        </AutoLayoutFlow>
      )}
    </SmoothSurface>
  );
}

export function LiveBadge({
  label = 'Live',
  leadingVisual,
  trailingVisual,
  animate = true,
  className,
}: {
  label?: React.ReactNode;
  leadingVisual?: VisualSlot;
  trailingVisual?: VisualSlot;
  animate?: boolean;
  className?: string;
}) {
  return (
    <AutoLayoutFlow
      as="span"
      className={cn('pk-badge', className)}
      style={{ gap: 'var(--pk-space-1-5)' }}
    >
      {leadingVisual !== undefined ? (
        renderVisualSlot(leadingVisual, 'xs')
      ) : (
        <span className="pk-live-dot" aria-hidden="true" />
      )}
      <Text variant="body-3-strong" color="red" animate={animate}>
        {label}
      </Text>
      {renderVisualSlot(trailingVisual, 'xs')}
    </AutoLayoutFlow>
  );
}

export interface DeltaIndicatorProps {
  value: number | string;
  direction: 'up' | 'down' | 'flat';
  leadingVisual?: VisualSlot;
  trailingVisual?: VisualSlot;
  animate?: boolean;
  continuous?: boolean;
  className?: string;
}

export function DeltaIndicator({
  value,
  direction,
  leadingVisual,
  trailingVisual,
  animate = true,
  continuous = false,
  className,
}: DeltaIndicatorProps) {
  return (
    <AutoLayoutFlow as="span" className={cn('pk-delta', `pk-delta--${direction}`, className)}>
      {leadingVisual !== undefined ? (
        renderVisualSlot(leadingVisual, 'xs')
      ) : (
        <>
          {direction === 'up' && <Icon icon={TriangleUpIcon} size="xs" />}
          {direction === 'down' && <Icon icon={TriangleDownIcon} size="xs" />}
        </>
      )}
      <Text variant="caption-1-regular" tabular animate={animate} continuous={continuous}>
        <DynamicText animate={animate} continuous={continuous}>
          {value}
        </DynamicText>
      </Text>
      {renderVisualSlot(trailingVisual, 'xs')}
    </AutoLayoutFlow>
  );
}

export function StreakPills({
  label = 'Past',
  outcomes,
  className,
}: {
  label?: string;
  outcomes: Array<'up' | 'down'>;
  className?: string;
}) {
  return (
    <SmoothSurface
      as="div"
      radius="max"
      background="var(--pk-color-grouped)"
      inline
      clipClassName="pk-streak__inner"
      className={cn('pk-auto-layout-flow', 'pk-streak', className)}
    >
      <Text variant="body-4-strong" color="secondary">
        {label}
      </Text>
      <AutoLayoutFlow as="span" className="pk-streak__list">
        {outcomes.map((dir, i) => (
          <SmoothSurface
            key={i}
            as="span"
            radius="max"
            inline
            background={dir === 'up' ? 'var(--pk-color-green-600)' : 'var(--pk-color-red-500)'}
            clipClassName="pk-streak__item-clip"
            className="pk-auto-layout-flow pk-streak__item"
            aria-label={dir === 'up' ? 'Up' : 'Down'}
          >
            <Icon icon={dir === 'up' ? ArrowUpIcon : ArrowDownIcon} size="xs" />
          </SmoothSurface>
        ))}
      </AutoLayoutFlow>
    </SmoothSurface>
  );
}
