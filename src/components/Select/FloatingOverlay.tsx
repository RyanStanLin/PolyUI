import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../utils/cn';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';

import { useIsomorphicLayoutEffect as useIsoLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';

function canRunWebAnimations(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof HTMLElement !== 'undefined' &&
    typeof HTMLElement.prototype.animate === 'function'
  );
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export type FloatingAlign = 'start' | 'end' | 'center';
export type FloatingPlacement = 'bottom' | 'top';
export type FloatingWidthMode = 'auto' | 'trigger' | 'menu' | 'medium' | 'large';

export interface AnchoredOverlayProps {
  open: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  align?: FloatingAlign;
  placement?: FloatingPlacement;
  widthMode?: FloatingWidthMode;
  role?: React.AriaRole;
  ariaLabel?: string;
  id?: string;
  className?: string;
  contentClassName?: string;
  zIndex?: number;
  children: React.ReactNode;
}

const VIEWPORT_GUTTER = 8;
const ANCHOR_OFFSET = 6;

interface ComputedPos {
  top: number;
  left: number;
  minWidth?: number;
  maxWidth?: number;
  maxHeight?: number;
  actualPlacement: FloatingPlacement;
  originX: 'left' | 'center' | 'right';
}

export function AnchoredOverlay({
  open,
  onClose,
  anchorRef,
  align = 'start',
  placement = 'bottom',
  widthMode = 'auto',
  role,
  ariaLabel,
  id,
  className,
  contentClassName,
  children,
}: AnchoredOverlayProps) {
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);
  const [pos, setPos] = useState<ComputedPos>({
    top: 0,
    left: 0,
    actualPlacement: placement,
    originX: align === 'end' ? 'right' : align === 'center' ? 'center' : 'left',
  });
  const [themeAttrs, setThemeAttrs] = useState<{
    theme: string;
    oddsFormat: string;
    smoothing: string;
  }>({ theme: 'light', oddsFormat: 'percentage', smoothing: '0.6' });

  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setClosing(false);
      setRendered(true);
      return;
    }

    if (!rendered) return;

    if (!canRunWebAnimations() || prefersReducedMotion()) {
      setClosing(false);
      setRendered(false);
      return;
    }

    setClosing(true);
    const timer = window.setTimeout(() => {
      setClosing(false);
      setRendered(false);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [open, rendered]);

  const computePosition = useCallback(() => {
    const anchor = anchorRef.current;
    const panel = panelRef.current;
    if (!anchor) return;

    const themeHost = anchor.closest('[data-theme]') as HTMLElement | null;
    const theme =
      themeHost?.getAttribute('data-theme') ??
      document.documentElement.getAttribute('data-theme') ??
      'light';
    const oddsFormat =
      themeHost?.getAttribute('data-odds-format') ??
      document.documentElement.getAttribute('data-odds-format') ??
      'percentage';
    const smoothing =
      getComputedStyle(themeHost ?? document.documentElement)
        .getPropertyValue('--pk-corner-smoothing')
        .trim() || '0.6';

    setThemeAttrs((prev) =>
      prev.theme === theme && prev.oddsFormat === oddsFormat && prev.smoothing === smoothing
        ? prev
        : { theme, oddsFormat, smoothing },
    );

    const aRect = anchor.getBoundingClientRect();
    const viewport = window.visualViewport;
    const viewportLeft = viewport?.offsetLeft ?? 0;
    const viewportTop = viewport?.offsetTop ?? 0;
    const viewportWidth = viewport?.width ?? window.innerWidth;
    const viewportHeight = viewport?.height ?? window.innerHeight;
    const leftEdge = viewportLeft + VIEWPORT_GUTTER;
    const rightEdge = viewportLeft + viewportWidth - VIEWPORT_GUTTER;
    const topEdge = viewportTop + VIEWPORT_GUTTER;
    const bottomEdge = viewportTop + viewportHeight - VIEWPORT_GUTTER;
    const maxWidth = Math.max(0, rightEdge - leftEdge);
    const minWidth = widthMode === 'trigger' ? Math.min(aRect.width, maxWidth) : undefined;
    const panelW = Math.min(maxWidth, Math.max(panel?.offsetWidth || 0, minWidth || 0, 180));
    const content = panel?.querySelector<HTMLElement>('.pk-floating-panel__content');
    const panelH = Math.max(panel?.offsetHeight ?? 0, content?.scrollHeight ?? 0) || 180;

    // Resolve horizontal position with viewport clamping
    let left = aRect.left;
    let originX: 'left' | 'center' | 'right' = 'left';

    if (align === 'end') {
      left = aRect.right - panelW;
      originX = 'right';
      if (left < leftEdge && aRect.left + panelW <= rightEdge) {
        left = aRect.left;
        originX = 'left';
      }
    } else if (align === 'center') {
      left = aRect.left + (aRect.width - panelW) / 2;
      originX = 'center';
    } else {
      left = aRect.left;
      originX = 'left';
      if (left + panelW > rightEdge && aRect.right - panelW >= leftEdge) {
        left = aRect.right - panelW;
        originX = 'right';
      }
    }

    left = Math.max(leftEdge, Math.min(left, rightEdge - panelW));

    // Resolve vertical placement with automatic collision flip
    const spaceBelow = bottomEdge - aRect.bottom - ANCHOR_OFFSET;
    const spaceAbove = aRect.top - ANCHOR_OFFSET - topEdge;
    let actualPlacement: FloatingPlacement = placement;

    if (placement === 'bottom' && spaceBelow < panelH && spaceAbove > spaceBelow) {
      actualPlacement = 'top';
    } else if (placement === 'top' && spaceAbove < panelH && spaceBelow > spaceAbove) {
      actualPlacement = 'bottom';
    }

    const available = actualPlacement === 'top' ? spaceAbove : spaceBelow;
    const maxHeight = Math.max(0, Math.min(bottomEdge - topEdge, available));
    const height = Math.min(panelH, maxHeight);
    const anchorTop =
      actualPlacement === 'top' ? aRect.top - ANCHOR_OFFSET - height : aRect.bottom + ANCHOR_OFFSET;
    const top = Math.max(topEdge, Math.min(bottomEdge - height, anchorTop));

    const next: ComputedPos = {
      top: Math.round(top),
      left: Math.round(left),
      minWidth: minWidth ? Math.round(minWidth) : undefined,
      maxWidth: Math.floor(maxWidth),
      maxHeight: Math.floor(maxHeight),
      actualPlacement,
      originX,
    };
    setPos((previous) =>
      previous.top === next.top &&
      previous.left === next.left &&
      previous.minWidth === next.minWidth &&
      previous.maxWidth === next.maxWidth &&
      previous.maxHeight === next.maxHeight &&
      previous.actualPlacement === next.actualPlacement &&
      previous.originX === next.originX
        ? previous
        : next,
    );
  }, [anchorRef, align, placement, widthMode]);

  useIsoLayoutEffect(() => {
    if (!rendered) return;
    computePosition();

    const raf =
      typeof requestAnimationFrame === 'function' ? requestAnimationFrame(computePosition) : 0;
    const ro =
      typeof ResizeObserver !== 'undefined' && panelRef.current
        ? new ResizeObserver(computePosition)
        : null;
    if (ro && panelRef.current) ro.observe(panelRef.current);
    window.addEventListener('resize', computePosition);
    window.addEventListener('scroll', computePosition, true);
    const viewport = window.visualViewport;
    viewport?.addEventListener('resize', computePosition);
    viewport?.addEventListener('scroll', computePosition);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('resize', computePosition);
      window.removeEventListener('scroll', computePosition, true);
      viewport?.removeEventListener('resize', computePosition);
      viewport?.removeEventListener('scroll', computePosition);
    };
  }, [rendered, computePosition]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (anchorRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      onClose();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        const anchor = anchorRef.current;
        const trigger = anchor?.matches('button, [href], input, [tabindex]')
          ? anchor
          : anchor?.querySelector<HTMLElement>('button, [href], input, [tabindex]');
        trigger?.focus({ preventScroll: true });
      }
    };

    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, anchorRef]);

  if (!rendered || typeof document === 'undefined') return null;

  const transformOrigin = `${pos.actualPlacement === 'top' ? 'bottom' : 'top'} ${pos.originX}`;

  const content = (
    <div
      data-theme={themeAttrs.theme}
      data-odds-format={themeAttrs.oddsFormat}
      style={{ ['--pk-corner-smoothing' as string]: themeAttrs.smoothing }}
      className="pk-floating-portal-root"
    >
      <div
        ref={panelRef}
        id={id}
        role={role}
        aria-hidden={!open || undefined}
        aria-label={ariaLabel}
        data-closing={closing ? 'true' : undefined}
        data-placement={pos.actualPlacement}
        className={cn(
          'pk-floating-panel',
          widthMode === 'menu' && 'pk-floating-panel--menu',
          widthMode === 'medium' && 'pk-floating-panel--medium',
          widthMode === 'large' && 'pk-floating-panel--large',
          className,
        )}
        style={{
          top: `${pos.top}px`,
          left: `${pos.left}px`,
          minWidth: pos.minWidth ? `${pos.minWidth}px` : undefined,
          ['--pk-floating-viewport-width' as string]:
            pos.maxWidth === undefined ? undefined : `${pos.maxWidth}px`,
          ['--pk-floating-available-height' as string]:
            pos.maxHeight === undefined ? undefined : `${pos.maxHeight}px`,
          transformOrigin,
        }}
      >
        <SmoothSurface
          radius="md"
          border
          borderColor="var(--pk-color-border-light)"
          background="var(--pk-color-elevated)"
          shadow="strong"
          clipClassName={cn('pk-floating-panel__content', contentClassName)}
        >
          {children}
        </SmoothSurface>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
