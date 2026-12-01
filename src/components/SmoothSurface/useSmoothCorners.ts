import React, { useCallback, useRef, useState } from 'react';
import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';
import {
  getSmoothCornerPath,
  readComputedCornerRadii,
  readComputedCornerSmoothing,
} from '../../utils/smoothCurve';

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
  shadowEl?: HTMLElement | null;
  svgEl?: SVGSVGElement | null;
  pathEl?: SVGPathElement | null;
  faceSvgEl?: SVGSVGElement | null;
  facePathEl?: SVGPathElement | null;
  depthSvgEl?: SVGSVGElement | null;
  depthPathEl?: SVGPathElement | null;
}

/**
 * Measures a continuous contour shared by content, border, and shadow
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
      const cssBw = parseCssLengthPx(cs.getPropertyValue('--pk-surface-border-width'), rootFontPx);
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
        if (dom?.shadowEl) dom.shadowEl.style.clipPath = `path('${clipPath}')`;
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
          prev.width === width &&
          prev.height === height &&
          prev.strokeWidth === strokeWidth &&
          prev.clipPath === clipPath &&
          prev.strokePath === strokePath &&
          prev.capClipPath === capClipPath &&
          prev.capStrokePath === capStrokePath &&
          prev.capWidth === capWidth &&
          prev.capHeight === capHeight
        ) {
          return prev;
        }
        return next;
      });
    },
    [ref, capRef, domRefs, options?.smoothing, options?.borderWidth, hasBorder, hasDepth, disabled],
  );

  // Radius and inline CSS can change without resizing the element.
  useIsomorphicLayoutEffect(() => measure());

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    measure();
    if (disabled) return;

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const baseEntry = entries.find((e) => e.target === el);
      measure(baseEntry);
    });
    ro.observe(el);
    if (capRef?.current) ro.observe(capRef.current);
    return () => ro.disconnect();
  }, [ref, capRef, measure, disabled]);

  return disabled ? null : (latestRef.current ?? metrics);
}
