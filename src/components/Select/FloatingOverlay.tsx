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
    const pRect = panel?.getBoundingClientRect();
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;

    let minWidth: number | undefined;
    if (widthMode === 'trigger' && aRect.width > 0) {
      minWidth = aRect.width;
    }

    const panelW = Math.max(pRect?.width || 0, minWidth || 0, 180);
    const panelH = pRect?.height || 180;

    // Resolve horizontal position with viewport clamping
    let left = aRect.left;
    let originX: 'left' | 'center' | 'right' = 'left';

    if (align === 'end') {
      left = aRect.right - panelW;
      originX = 'right';
      if (left < VIEWPORT_GUTTER && aRect.left + panelW <= vw - VIEWPORT_GUTTER) {
        left = aRect.left;
        originX = 'left';
      }
    } else if (align === 'center') {
      left = aRect.left + (aRect.width - panelW) / 2;
      originX = 'center';
    } else {
      left = aRect.left;
      originX = 'left';
      if (left + panelW > vw - VIEWPORT_GUTTER && aRect.right - panelW >= VIEWPORT_GUTTER) {
        left = aRect.right - panelW;
        originX = 'right';
      }
    }

    left = Math.max(VIEWPORT_GUTTER, Math.min(left, vw - panelW - VIEWPORT_GUTTER));

    // Resolve vertical placement with automatic collision flip
    const spaceBelow = vh - aRect.bottom - ANCHOR_OFFSET - VIEWPORT_GUTTER;
    const spaceAbove = aRect.top - ANCHOR_OFFSET - VIEWPORT_GUTTER;
    let actualPlacement: FloatingPlacement = placement;

    if (placement === 'bottom' && spaceBelow < panelH && spaceAbove > spaceBelow) {
      actualPlacement = 'top';
    } else if (placement === 'top' && spaceAbove < panelH && spaceBelow > spaceAbove) {
      actualPlacement = 'bottom';
    }

    const top =
      actualPlacement === 'top'
        ? Math.max(VIEWPORT_GUTTER, aRect.top - ANCHOR_OFFSET - panelH)
        : Math.min(
            Math.max(VIEWPORT_GUTTER, vh - panelH - VIEWPORT_GUTTER),
            aRect.bottom + ANCHOR_OFFSET,
          );

    setPos({
      top: Math.round(top),
      left: Math.round(left),
      minWidth: minWidth ? Math.round(minWidth) : undefined,
      actualPlacement,
      originX,
    });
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
    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('resize', computePosition);
      window.removeEventListener('scroll', computePosition, true);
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
          transformOrigin,
        }}
      >
        <SmoothSurface
          radius="md"
          border
          borderColor="var(--pk-color-border-light)"
          background="var(--pk-color-elevated)"
          shadow="strong"
          clipClassName={contentClassName}
        >
          {children}
        </SmoothSurface>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
