import React, { useRef } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import { useSmoothCorners, type SmoothCornersDOMRefs } from './useSmoothCorners';
export { useSmoothCorners } from './useSmoothCorners';
export type { SmoothCornersDOMRefs, SmoothShapeMetrics } from './useSmoothCorners';
import { usePolyTheme } from '../../providers/PolyThemeProvider';
import {
  RADIUS_VAR_MAP,
  SHADOW_DROP_VAR_MAP,
  SHADOW_FILTER_VAR_MAP,
  SHADOW_OUTLINE_VAR_MAP,
  SHADOW_VAR_MAP,
  SPACE_VAR_MAP,
  type RadiusToken,
  type ShadowToken,
  type SpaceToken,
} from '../../tokens';
import { cn } from '../../utils/cn';
import './SmoothSurface.css';

export interface SmoothSurfaceProps extends React.HTMLAttributes<HTMLElement> {
  as?: React.ElementType;
  radius?: RadiusToken;
  /** Automatic uses round corners for max radius, continuous corners otherwise. */
  shape?: 'auto' | 'round' | 'smooth';
  shadow?: ShadowToken;
  border?: boolean;
  borderColor?: string;
  borderWidth?: string;
  background?: string;
  depth?: boolean;
  depthColor?: string;
  depthHeight?: string;
  inline?: boolean;
  padding?: SpaceToken;
  gap?: SpaceToken;
  smoothing?: number;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  href?: string;
  target?: string;
  rel?: string;
  clipClassName?: string;
  children?: React.ReactNode;
}

export const SmoothSurface = React.forwardRef<HTMLElement, SmoothSurfaceProps>(
  function SmoothSurface(
    {
      as: Component = 'div',
      radius = 'md',
      shape = 'auto',
      shadow = 'none',
      border = false,
      borderColor = 'var(--pk-color-border)',
      borderWidth,
      background = 'var(--pk-color-elevated)',
      depth = false,
      depthColor = 'var(--pk-color-button-3d-overlay)',
      depthHeight,
      inline = false,
      padding,
      gap,
      smoothing,
      className,
      clipClassName,
      style,
      children,
      ...rest
    },
    forwardedRef,
  ) {
    const { cornerSmoothing: themeSmoothing } = usePolyTheme();
    const round = shape === 'round' || (shape === 'auto' && radius === 'max');
    const effectiveSmoothing = round ? 0 : Math.max(0, Math.min(1, smoothing ?? themeSmoothing));
    const hasOutline = border || (!round && shadow !== 'none');
    const squirclePct = Math.round(Math.max(0, Math.min(1, effectiveSmoothing)) * 100);
    const clipRef = useRef<HTMLSpanElement>(null);
    const faceRef = useRef<HTMLSpanElement>(null);
    const domRefs = useRef<SmoothCornersDOMRefs>({});
    const metrics = useSmoothCorners(clipRef, {
      capRef: depth ? faceRef : undefined,
      domRefs,
      border: hasOutline,
      depth,
      disabled: round,
      smoothing: effectiveSmoothing,
    });

    const resolvedShadow =
      shadow === 'none' ? 'none' : border ? SHADOW_DROP_VAR_MAP[shadow] : SHADOW_VAR_MAP[shadow];

    const rootVars: React.CSSProperties = {
      ['--pk-surface-radius' as string]: RADIUS_VAR_MAP[radius],
      ['--pk-surface-bg' as string]: background,
      ['--pk-surface-border-width' as string]: hasOutline
        ? (borderWidth ?? 'var(--pk-border-width-default)')
        : 'var(--pk-border-width-0)',
      ['--pk-surface-border-color' as string]: border
        ? borderColor
        : shadow !== 'none'
          ? SHADOW_OUTLINE_VAR_MAP[shadow]
          : 'transparent',
      ['--pk-surface-shadow' as string]: resolvedShadow,
      ['--pk-surface-shadow-filter' as string]:
        shadow === 'none' ? 'none' : SHADOW_FILTER_VAR_MAP[shadow],
      ['--pk-surface-depth-height' as string]: depth
        ? (depthHeight ?? 'var(--pk-border-width-depth)')
        : 'var(--pk-border-width-0)',
      ['--pk-surface-depth-color' as string]: depth ? depthColor : 'transparent',
      ...(padding !== undefined
        ? { ['--pk-surface-padding' as string]: SPACE_VAR_MAP[padding] }
        : null),
      ...(gap !== undefined ? { ['--pk-surface-gap' as string]: SPACE_VAR_MAP[gap] } : null),
      ...(smoothing !== undefined
        ? { ['--pk-corner-smoothing' as string]: String(smoothing) }
        : null),
      ...style,
    };

    return (
      <Component
        ref={forwardedRef}
        className={cn('pk-squircle', className)}
        style={rootVars}
        data-pk-squircle={String(squirclePct)}
        data-shape={round ? 'round' : 'smooth'}
        data-geometry={metrics ? 'ready' : undefined}
        data-depth={depth ? 'true' : undefined}
        data-border={border ? 'true' : undefined}
        {...rest}
      >
        {depth ? (
          <span ref={clipRef} className="pk-squircle__depth-shell">
            <span className="pk-squircle__depth-layer" aria-hidden="true">
              <span
                ref={(el) => {
                  domRefs.current.plateEl = el;
                }}
                className="pk-squircle__depth-plate"
                style={
                  metrics?.capClipPath ? { clipPath: `path('${metrics.capClipPath}')` } : undefined
                }
              />
              {hasOutline && metrics?.capStrokePath && (
                <svg
                  ref={(el) => {
                    domRefs.current.depthSvgEl = el;
                  }}
                  className="pk-squircle__border-svg"
                  viewBox={`0 0 ${metrics.capWidth} ${metrics.capHeight}`}
                  preserveAspectRatio="none"
                  shapeRendering="geometricPrecision"
                  aria-hidden="true"
                >
                  <path
                    ref={(el) => {
                      domRefs.current.depthPathEl = el;
                    }}
                    d={metrics.capStrokePath}
                    fill="none"
                    stroke="var(--pk-surface-border-color)"
                    strokeWidth={metrics.strokeWidth}
                  />
                </svg>
              )}
            </span>

            <span ref={faceRef} className="pk-squircle__face-cap">
              <AutoLayoutFlow
                as="span"
                ref={(el) => {
                  domRefs.current.faceClipEl = el;
                }}
                className={cn(
                  'pk-squircle__face-clip',
                  inline && 'pk-squircle__clip--inline',
                  clipClassName,
                )}
                style={
                  metrics?.capClipPath ? { clipPath: `path('${metrics.capClipPath}')` } : undefined
                }
              >
                <span className="pk-squircle__content">{children}</span>
              </AutoLayoutFlow>
              {hasOutline && metrics?.capStrokePath && (
                <svg
                  ref={(el) => {
                    domRefs.current.faceSvgEl = el;
                  }}
                  className="pk-squircle__border-svg"
                  viewBox={`0 0 ${metrics.capWidth} ${metrics.capHeight}`}
                  preserveAspectRatio="none"
                  shapeRendering="geometricPrecision"
                  aria-hidden="true"
                >
                  <path
                    ref={(el) => {
                      domRefs.current.facePathEl = el;
                    }}
                    d={metrics.capStrokePath}
                    fill="none"
                    stroke="var(--pk-surface-border-color)"
                    strokeWidth={metrics.strokeWidth}
                  />
                </svg>
              )}
            </span>
          </span>
        ) : (
          <AutoLayoutFlow as="span" className="pk-squircle__shell">
            {!round && shadow !== 'none' && metrics?.clipPath && (
              <span className="pk-squircle__shadow" aria-hidden="true">
                <span
                  ref={(el) => {
                    domRefs.current.shadowEl = el;
                  }}
                  className="pk-squircle__shadow-shape"
                  style={{ clipPath: `path('${metrics.clipPath}')` }}
                />
              </span>
            )}
            <AutoLayoutFlow
              as="span"
              ref={clipRef}
              className={cn(
                'pk-squircle__clip',
                inline && 'pk-squircle__clip--inline',
                clipClassName,
              )}
              style={metrics?.clipPath ? { clipPath: `path('${metrics.clipPath}')` } : undefined}
            >
              <span className="pk-squircle__content">{children}</span>
            </AutoLayoutFlow>
            {hasOutline && metrics?.strokePath && (
              <svg
                ref={(el) => {
                  domRefs.current.svgEl = el;
                }}
                className="pk-squircle__border-svg"
                viewBox={`0 0 ${metrics.width} ${metrics.height}`}
                preserveAspectRatio="none"
                shapeRendering="geometricPrecision"
                aria-hidden="true"
              >
                <path
                  ref={(el) => {
                    domRefs.current.pathEl = el;
                  }}
                  d={metrics.strokePath}
                  fill="none"
                  stroke="var(--pk-surface-border-color)"
                  strokeWidth={metrics.strokeWidth}
                />
              </svg>
            )}
          </AutoLayoutFlow>
        )}
      </Component>
    );
  },
);
