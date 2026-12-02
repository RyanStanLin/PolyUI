import React from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import type { RadiusToken } from '../../tokens';
import { cn } from '../../utils/cn';
import { CounterLabel } from '../Badge/Badge';
import { DynamicText, flattenPrimitiveChildren } from '../DynamicContent/DynamicText';
import { renderVisualSlot, type OcticonProps, type VisualSlot } from '../Icon/Icon';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import './Button.css';

export type ButtonVariant =
  | 'brand'
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'grouped'
  | 'yes'
  | 'no'
  | 'critical'
  | 'combo'
  | 'team';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

const DEFAULT_RADIUS_BY_SIZE: Record<ButtonSize, RadiusToken> = {
  xs: '3xs',
  sm: '2xs',
  md: 'xs',
  lg: 'xs',
  xl: 'sm',
  '2xl': 'sm-h',
};

const DEPTH_BY_SIZE: Record<ButtonSize, string> = {
  xs: 'var(--pk-border-width-depth-sm)',
  sm: 'var(--pk-border-width-depth-sm)',
  md: 'var(--pk-border-width-depth)',
  lg: 'var(--pk-border-width-depth-lg)',
  xl: 'var(--pk-border-width-depth-lg)',
  '2xl': 'var(--pk-border-width-depth-lg)',
};

/** Optional CSS colors overriding the chosen semantic variant. */
export interface ButtonColors {
  background: string;
  foreground?: string;
  border?: string;
  depth?: string;
  hoverOverlay?: string;
  focus?: string;
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Render as a custom tag (`'button' | 'a'`, or custom router link). @default 'button' */
  as?: React.ElementType;
  /** Target URL when `as="a"`. */
  href?: string;
  target?: string;
  rel?: string;
  /** Visual semantic color style. @default 'secondary' */
  variant?: ButtonVariant;
  /** Control height scale (`xs`..`2xl`). @default 'xl' */
  size?: ButtonSize;
  /** Enables 3D tactile bottom bevel lip. @default false */
  depth?: boolean;
  /** Pill capsule corners. @default false */
  pill?: boolean;
  /** Explicit PolyKit radius token override. */
  radius?: RadiusToken;
  /** Corner smoothing override (0..1). Defaults to theme smoothing (60% by default). */
  smoothing?: number;
  /** Stretches button to full container width. @default false */
  fullWidth?: boolean;
  /** Shows loading spinner and marks button `aria-busy`. @default false */
  loading?: boolean;
  /** Visually muted non-disabled interactive state (Primer convention). @default false */
  inactive?: boolean;
  /** Custom team accent color when `variant="team"`. */
  teamColor?: string;
  /** Custom CSS palette. Border and depth default to shades of the background. */
  colors?: ButtonColors;
  /** Custom visual slot rendered before label (Octicon, Avatar, Badge, etc.). */
  leadingVisual?: VisualSlot;
  /** Custom visual slot rendered immediately after label. */
  trailingVisual?: VisualSlot;
  /** Trailing action pinned to the far right edge (`alignContent="between"` or `fullWidth`). */
  trailingAction?: VisualSlot;
  /** Animated numeric counter rendered cleanly inside button via NumberFlow. */
  count?: number | string;
  /** Controls horizontal distribution of visuals + text inside the button face. @default 'center' */
  alignContent?: 'center' | 'start' | 'between';
  /** Legacy Octicon shorthand for `leadingVisual`. */
  leadingIcon?: React.ComponentType<OcticonProps>;
  /** Legacy Octicon shorthand for `trailingVisual`. */
  trailingIcon?: React.ComponentType<OcticonProps>;
  /** Animates dynamic text/number label changes via NumberFlow / MorphText. @default true */
  animateText?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    as = 'button',
    href,
    target,
    rel,
    variant = 'secondary',
    size = 'xl',
    depth = false,
    pill = false,
    radius,
    smoothing,
    fullWidth = false,
    loading = false,
    inactive = false,
    teamColor,
    colors,
    leadingVisual,
    trailingVisual,
    trailingAction,
    count,
    alignContent = 'center',
    leadingIcon,
    trailingIcon,
    animateText = true,
    disabled,
    className,
    style,
    children,
    type = 'button',
    ...rest
  },
  ref,
) {
  const effectiveRadius: RadiusToken = pill ? 'max' : (radius ?? DEFAULT_RADIUS_BY_SIZE[size]);
  const hasBorder = variant !== 'ghost';
  const effectiveDepth = depth && !disabled && !loading && !inactive && variant !== 'ghost';
  const iconSize = size === 'xs' ? 'xs' : size === 'sm' ? 'sm' : 'md';
  const resolvedLeading = leadingVisual ?? leadingIcon;
  const resolvedTrailing = trailingVisual ?? trailingIcon;
  const flatLabel = animateText ? flattenPrimitiveChildren(children) : null;
  const isNativeButton = as === 'button';

  return (
    <SmoothSurface
      as={as}
      ref={ref as React.Ref<HTMLElement>}
      type={isNativeButton ? type : undefined}
      href={as === 'a' ? href : undefined}
      target={as === 'a' ? target : undefined}
      rel={as === 'a' ? rel : undefined}
      radius={effectiveRadius}
      smoothing={smoothing}
      border={hasBorder}
      borderColor="var(--pk-btn-border)"
      background="var(--pk-btn-bg)"
      depth={effectiveDepth}
      depthColor="var(--pk-btn-depth-color)"
      depthHeight={DEPTH_BY_SIZE[size]}
      disabled={isNativeButton ? disabled || loading : undefined}
      aria-disabled={!isNativeButton && (disabled || loading) ? true : undefined}
      aria-busy={loading || undefined}
      data-inactive={inactive ? 'true' : undefined}
      inline={!fullWidth}
      className={cn(
        'pk-auto-layout-flow',
        'pk-btn',
        `pk-btn--${variant}`,
        `pk-btn--${size}`,
        `pk-btn--align-${alignContent}`,
        effectiveDepth && 'pk-btn--depth',
        fullWidth && 'pk-btn--full',
        inactive && 'pk-btn--inactive',
        className,
      )}
      style={{
        ...(teamColor ? { ['--pk-btn-team-color' as string]: teamColor } : null),
        ...(colors
          ? {
              ['--pk-btn-bg' as string]: colors.background,
              ['--pk-btn-fg' as string]: colors.foreground ?? 'var(--pk-color-fixed-white)',
              ['--pk-btn-border' as string]:
                colors.border ??
                'color-mix(in srgb, var(--pk-color-fixed-black) 30%, var(--pk-btn-bg))',
              ['--pk-btn-depth-color' as string]:
                colors.depth ??
                (variant === 'secondary'
                  ? 'var(--pk-btn-border)'
                  : 'color-mix(in srgb, var(--pk-color-fixed-black) 24%, var(--pk-btn-bg))'),
              ['--pk-btn-hover-overlay' as string]:
                colors.hoverOverlay ?? 'var(--pk-color-hover-overlay-lighter)',
              ['--pk-btn-focus-base' as string]: colors.focus ?? colors.background,
            }
          : null),
        ...style,
      }}
      {...(rest as Record<string, unknown>)}
    >
      <span className="pk-btn__hover-wash" aria-hidden="true" />
      <AutoLayoutFlow as="span" className="pk-btn__face">
        <AutoLayoutFlow as="span" className="pk-btn__label">
          {loading ? (
            <span className="pk-btn__spinner" aria-hidden="true" />
          ) : (
            renderVisualSlot(resolvedLeading, iconSize, 'pk-auto-layout-flow pk-btn__visual')
          )}
          {flatLabel !== null ? (
            <DynamicText animate={animateText}>{flatLabel}</DynamicText>
          ) : (
            children
          )}
          {count !== undefined && (
            <CounterLabel
              count={count}
              size="xs"
              variant={
                variant === 'brand' ||
                variant === 'primary' ||
                variant === 'yes' ||
                variant === 'no'
                  ? 'secondary'
                  : 'primary'
              }
            />
          )}
          {!loading &&
            renderVisualSlot(resolvedTrailing, iconSize, 'pk-auto-layout-flow pk-btn__visual')}
        </AutoLayoutFlow>
        {!loading && trailingAction && (
          <AutoLayoutFlow as="span" className="pk-btn__trailing-action">
            {renderVisualSlot(trailingAction, iconSize, 'pk-auto-layout-flow pk-btn__visual')}
          </AutoLayoutFlow>
        )}
      </AutoLayoutFlow>
    </SmoothSurface>
  );
});

export interface IconButtonProps extends Omit<
  ButtonProps,
  | 'leadingIcon'
  | 'trailingIcon'
  | 'leadingVisual'
  | 'trailingVisual'
  | 'trailingAction'
  | 'children'
  | 'fullWidth'
> {
  /** Octicon component or custom ReactNode icon. */
  icon: VisualSlot;
  /** Accessible button label. Required for icon-only controls. */
  'aria-label': string;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, size = 'md', className, ...rest },
  ref,
) {
  const iconSize = size === 'xs' ? 'xs' : size === 'sm' ? 'sm' : size === '2xl' ? 'lg' : 'md';
  return (
    <Button
      ref={ref}
      size={size}
      animateText={false}
      className={cn('pk-btn--icon-only', className)}
      {...rest}
    >
      {renderVisualSlot(icon, iconSize)}
    </Button>
  );
});
