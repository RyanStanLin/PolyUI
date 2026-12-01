import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePolyTheme } from '../../providers/PolyThemeProvider';
import {
  RADIUS_VAR_MAP,
  SHADOW_DROP_VAR_MAP,
  SHADOW_VAR_MAP,
  SPACE_VAR_MAP,
  type RadiusToken,
  type ShadowToken,
  type SpaceToken,
} from '../../tokens';
import { cn } from '../../utils/cn';
import {
  getSmoothCornerPath,
  readComputedCornerRadii,
  readComputedCornerSmoothing,
} from '../../utils/smoothCurve';
import './SmoothSurface.css';

export interface SmoothShapeMetrics {
  width: number;
  height: number;
  clipPath: string;
  strokePath: string;
  strokeWidth: number;
  capWidth: number;
  capHeight: number;
  capClipPath: string;
  capStrokePath: string;
}

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function parseCssLengthPx(raw: string, rootFontPx: number): number {
  const val = raw.trim();
  if (!val) return 0;
  const num = parseFloat(val);
  if (Number.isNaN(num)) return 0;
  if (val.endsWith('rem')) return num * rootFontPx;
  return num;
}

export interface SmoothCornersDOMRefs {
  faceClipEl?: HTMLElement | null;
  plateEl?: HTMLElement | null;
  svgEl?: SVGSVGElement | null;
  pathEl?: SVGPathElement | null;
  faceSvgEl?: SVGSVGElement | null;
  facePathEl?: SVGPathElement | null;
  depthSvgEl?: SVGSVGElement | null;
  depthPathEl?: SVGPathElement | null;
}

/**
 * Computes live Apple smooth-curve 100% clip-path & inset SVG border stroke path
 * and applies synchronous DOM geometry updates inside ResizeObserver so resizing
 * animations (such as Accordions) never stutter or desync by 1 frame.
 */
export function useSmoothCorners<T extends HTMLElement, C extends HTMLElement = HTMLSpanElement>(
  ref: React.RefObject<T | null>,
  options?: {
    capRef?: React.RefObject<C | null>;
    domRefs?: React.RefObject<SmoothCornersDOMRefs>;
    smoothing?: number;
    border?: boolean;
    depth?: boolean;
    borderWidth?: number;
    disabled?: boolean;
  },
): SmoothShapeMetrics | null {
  const [metrics, setMetrics] = useState<SmoothShapeMetrics | null>(null);
  const latestRef = useRef<SmoothShapeMetrics | null>(null);
  const disabled = options?.disabled ?? false;
  const capRef = options?.capRef;
  const domRefs = options?.domRefs;
  const hasBorder = options?.border ?? false;
  const hasDepth = options?.depth ?? false;

  const measure = useCallback(
    (entry?: ResizeObserverEntry) => {
      const el = ref.current;
      if (!el || disabled) {
        latestRef.current = null;
        setMetrics(null);
        return;
      }

      const targetMatch = !entry || entry.target === el ? entry : undefined;
      const boxSize = targetMatch?.borderBoxSize?.[0];
      const width = boxSize?.inlineSize || el.offsetWidth || el.getBoundingClientRect().width;
      const height = boxSize?.blockSize || el.offsetHeight || el.getBoundingClientRect().height;
      if (width <= 0 || height <= 0) return;

      const rootFontPx =
        typeof document !== 'undefined'
          ? parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
          : 16;
      const capEl = capRef?.current;
      const radii = readComputedCornerRadii(capEl ?? el);
      const smoothing = options?.smoothing ?? readComputedCornerSmoothing(el, 1);
      const cs = getComputedStyle(el);
      const cssBw = parseCssLengthPx(
        cs.getPropertyValue('--pk-surface-border-width'),
        rootFontPx,
      );
      const strokeWidth = hasBorder
        ? (options?.borderWidth ?? (cssBw || 1))
        : (options?.borderWidth ?? cssBw);

      const clipPath = getSmoothCornerPath({
        width,
        height,
        radius: radii,
        cornerSmoothing: smoothing,
        inset: 0,
      });

      const strokePath =
        strokeWidth > 0
          ? getSmoothCornerPath({
            width,
            height,
            radius: radii,
            cornerSmoothing: smoothing,
            inset: strokeWidth / 2,
          })
          : '';

      const capWidth = capEl ? capEl.offsetWidth || width : 0;
      const capHeight = capEl ? capEl.offsetHeight || height : 0;
      const capClipPath =
        capEl && capWidth > 0 && capHeight > 0
          ? getSmoothCornerPath({
            width: capWidth,
            height: capHeight,
            radius: radii,
            cornerSmoothing: smoothing,
            inset: 0,
          })
          : '';
      const capStrokePath =
        capEl && strokeWidth > 0 && capWidth > 0 && capHeight > 0
          ? getSmoothCornerPath({
            width: capWidth,
            height: capHeight,
            radius: radii,
            cornerSmoothing: smoothing,
            inset: strokeWidth / 2,
          })
          : '';

      const next: SmoothShapeMetrics = {
        width,
        height,
        clipPath,
        strokePath,
        strokeWidth,
        capWidth,
        capHeight,
        capClipPath,
        capStrokePath,
      };
      latestRef.current = next;

      // Apply synchronously to DOM before paint to prevent 1-frame SVG viewBox lag during height transitions
      const dom = domRefs?.current;
      if (!hasDepth && clipPath) {
        el.style.clipPath = `path('${clipPath}')`;
      }
      if (dom?.svgEl && dom.pathEl && strokePath) {
        dom.svgEl.setAttribute('viewBox', `0 0 ${width} ${height}`);
        dom.pathEl.setAttribute('d', strokePath);
        dom.pathEl.setAttribute('stroke-width', String(strokeWidth));
      }
      if (hasDepth && capClipPath) {
        if (dom?.plateEl) dom.plateEl.style.clipPath = `path('${capClipPath}')`;
        if (dom?.faceClipEl) dom.faceClipEl.style.clipPath = `path('${capClipPath}')`;
        if (dom?.faceSvgEl && dom.facePathEl && capStrokePath) {
          dom.faceSvgEl.setAttribute('viewBox', `0 0 ${capWidth} ${capHeight}`);
          dom.facePathEl.setAttribute('d', capStrokePath);
          dom.facePathEl.setAttribute('stroke-width', String(strokeWidth));
        }
        if (dom?.depthSvgEl && dom.depthPathEl && capStrokePath) {
          dom.depthSvgEl.setAttribute('viewBox', `0 0 ${capWidth} ${capHeight}`);
          dom.depthPathEl.setAttribute('d', capStrokePath);
          dom.depthPathEl.setAttribute('stroke-width', String(strokeWidth));
        }
      }

      setMetrics((prev) => {
        if (
          prev &&
          prev.strokeWidth === strokeWidth &&
          Boolean(prev.strokePath) === Boolean(strokePath) &&
          Boolean(prev.capStrokePath) === Boolean(capStrokePath) &&
          Boolean(prev.capClipPath) === Boolean(capClipPath) &&
          (entry || (prev.width === width && prev.height === height && prev.capHeight === capHeight))
        ) {
          return prev;
        }
        return next;
      });
    },
    [ref, capRef, domRefs, options?.smoothing, options?.borderWidth, hasBorder, hasDepth, disabled],
  );

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || disabled) return;
    measure();

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const baseEntry = entries.find((e) => e.target === el);
      measure(baseEntry);
    });
    ro.observe(el);
    if (capRef?.current) ro.observe(capRef.current);
    return () => ro.disconnect();
  }, [ref, capRef, measure, disabled]);

  return latestRef.current ?? metrics;
}

export interface SmoothSurfaceProps extends React.HTMLAttributes<HTMLElement> {
  as?: React.ElementType;
  radius?: RadiusToken;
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
    const effectiveSmoothing = smoothing ?? themeSmoothing ?? 1;
    const squirclePct = Math.round(Math.max(0, Math.min(1, effectiveSmoothing)) * 100);
    const clipRef = useRef<HTMLSpanElement>(null);
    const faceRef = useRef<HTMLSpanElement>(null);
    const domRefs = useRef<SmoothCornersDOMRefs>({});
    const metrics = useSmoothCorners(clipRef, {
      capRef: depth ? faceRef : undefined,
      domRefs,
      border,
      depth,
      smoothing: effectiveSmoothing,
    });

    const resolvedShadow =
      shadow === 'none'
        ? 'none'
        : border
          ? SHADOW_DROP_VAR_MAP[shadow]
          : SHADOW_VAR_MAP[shadow];

    const rootVars: React.CSSProperties = {
      ['--pk-surface-radius' as string]: RADIUS_VAR_MAP[radius],
      ['--pk-surface-bg' as string]: background,
      ['--pk-surface-border-width' as string]: border
        ? borderWidth ?? 'var(--pk-border-width-default)'
        : 'var(--pk-border-width-0)',
      ['--pk-surface-border-color' as string]: border ? borderColor : 'transparent',
      ['--pk-surface-shadow' as string]: resolvedShadow,
      ['--pk-surface-depth-height' as string]: depth
        ? depthHeight ?? 'var(--pk-border-width-depth)'
        : 'var(--pk-border-width-0)',
      ['--pk-surface-depth-color' as string]: depth ? depthColor : 'transparent',
      ...(padding !== undefined
        ? { ['--pk-surface-padding' as string]: SPACE_VAR_MAP[padding] }
        : null),
      ...(gap !== undefined
        ? { ['--pk-surface-gap' as string]: SPACE_VAR_MAP[gap] }
        : null),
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
        data-depth={depth ? 'true' : undefined}
        data-border={border ? 'true' : undefined}
        {...rest}
      >
        {depth ? (
          <span
            ref={clipRef}
            className="pk-squircle__depth-shell"
          >
            <span className="pk-squircle__depth-layer" aria-hidden="true">
              <span
                ref={(el) => {
                  domRefs.current.plateEl = el;
                }}
                className="pk-squircle__depth-plate"
                style={
                  metrics?.capClipPath
                    ? { clipPath: `path('${metrics.capClipPath}')` }
                    : undefined
                }
              />
              {border && metrics?.capStrokePath && (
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
              <span
                ref={(el) => {
                  domRefs.current.faceClipEl = el;
                }}
                className={cn(
                  'pk-squircle__face-clip',
                  inline && 'pk-squircle__clip--inline',
                  clipClassName,
                )}
                style={
                  metrics?.capClipPath
                    ? { clipPath: `path('${metrics.capClipPath}')` }
                    : undefined
                }
              >
                <span className="pk-squircle__content">{children}</span>
              </span>
              {border && metrics?.capStrokePath && (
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
          <span className="pk-squircle__shell">
            <span
              ref={clipRef}
              className={cn(
                'pk-squircle__clip',
                inline && 'pk-squircle__clip--inline',
                clipClassName,
              )}
              style={
                metrics?.clipPath ? { clipPath: `path('${metrics.clipPath}')` } : undefined
              }
            >
              <span className="pk-squircle__content">{children}</span>
            </span>
            {border && metrics?.strokePath && (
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
          </span>
        )}
      </Component>
    );
  },
);
