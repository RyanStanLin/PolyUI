import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '../../utils/cn';
import { DynamicText } from '../DynamicContent/DynamicText';
import { renderVisualSlot, type VisualSlot } from '../Icon/Icon';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import './CapsulePill.css';

export interface CapsulePillProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  count?: number | string;
  leadingVisual?: VisualSlot;
  trailingVisual?: VisualSlot;
  animate?: boolean;
}

export function CapsulePill({
  selected = false,
  count,
  leadingVisual,
  trailingVisual,
  animate = true,
  children,
  className,
  ...rest
}: CapsulePillProps) {
  return (
    <SmoothSurface
      as="button"
      type="button"
      radius="max"
      border={selected}
      borderColor={selected ? 'var(--pk-color-border)' : 'transparent'}
      shadow={selected ? 'minimal-soft' : 'none'}
      background={selected ? 'var(--pk-color-surface)' : 'var(--pk-color-grouped-light)'}
      inline
      aria-pressed={selected}
      data-selected={selected ? 'true' : 'false'}
      data-polykit-slot="capsule"
      className={cn('pk-capsule-pill', className)}
      clipClassName="pk-capsule-pill__inner"
      {...(rest as Record<string, unknown>)}
    >
      {renderVisualSlot(leadingVisual, 'xs')}
      <span className="pk-capsule-pill__label">
        <DynamicText animate={animate}>{children}</DynamicText>
      </span>
      {count !== undefined && (
        <span className="pk-capsule-pill__count">
          <DynamicText animate={animate}>{count}</DynamicText>
        </span>
      )}
      {renderVisualSlot(trailingVisual, 'xs')}
    </SmoothSurface>
  );
}

export interface CapsuleFilterOption {
  id: string;
  label: React.ReactNode;
  count?: number | string;
  leadingVisual?: VisualSlot;
  trailingVisual?: VisualSlot;
  disabled?: boolean;
}

export interface CapsuleFilterBarProps {
  options: CapsuleFilterOption[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}

interface TravelGeom {
  x: number;
  w: number;
  h: number;
}

export function CapsuleFilterBar({
  options,
  value,
  onChange,
  ariaLabel = 'Filter options',
  className,
}: CapsuleFilterBarProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});
  const prevValueRef = useRef<string>(value);
  const [geom, setGeom] = useState<TravelGeom>({ x: 0, w: 0, h: 0 });
  const [travelSeq, setTravelSeq] = useState(0);

  const measure = useCallback(() => {
    const el = itemRefs.current[value];
    if (!el) return;
    setGeom({
      x: el.offsetLeft,
      w: el.offsetWidth,
      h: el.offsetHeight,
    });
  }, [value]);

  useLayoutEffect(() => {
    measure();
    if (prevValueRef.current !== value) {
      prevValueRef.current = value;
      setTravelSeq((n) => n + 1);
    }
    if (typeof ResizeObserver === 'undefined' || !barRef.current) return;
    const ro = new ResizeObserver(measure);
    ro.observe(barRef.current);
    return () => ro.disconnect();
  }, [measure, options, value]);

  return (
    <div
      ref={barRef}
      className={cn('pk-capsule-bar', className)}
      role="group"
      aria-label={ariaLabel}
      data-capsule-travel=""
    >
      {geom.w > 0 && (
        <div
          aria-hidden="true"
          data-polykit-slot="capsule-travel-chrome"
          className="pk-capsule-bar__travel"
          style={{
            ['--pk-capsule-x' as string]: `${geom.x}px`,
            ['--pk-capsule-w' as string]: `${geom.w}px`,
            ['--pk-capsule-h' as string]: `${geom.h}px`,
          }}
        >
          <div
            key={travelSeq}
            className={cn(
              'pk-capsule-bar__squish',
              travelSeq > 0 && 'pk-capsule-bar__squish--active',
            )}
          >
            <SmoothSurface
              radius="max"
              border
              borderColor="var(--pk-color-border)"
              shadow="minimal-soft"
              background="var(--pk-color-surface)"
              className="pk-capsule-bar__chrome"
            />
          </div>
        </div>
      )}
      {options.map((opt) => {
        const selected = opt.id === value;
        return (
          <button
            key={opt.id}
            ref={(el) => {
              itemRefs.current[opt.id] = el;
            }}
            type="button"
            disabled={opt.disabled}
            aria-pressed={selected}
            data-active={selected ? 'true' : undefined}
            data-polykit-slot="capsule"
            className={cn('pk-capsule-pill', 'pk-capsule-pill--in-bar')}
            onClick={() => onChange(opt.id)}
          >
            <span className="pk-capsule-pill__inner">
              {renderVisualSlot(opt.leadingVisual, 'xs')}
              <span className="pk-capsule-pill__label">
                <DynamicText>{opt.label}</DynamicText>
              </span>
              {opt.count !== undefined && (
                <span className="pk-capsule-pill__count">
                  <DynamicText>{opt.count}</DynamicText>
                </span>
              )}
              {renderVisualSlot(opt.trailingVisual, 'xs')}
            </span>
          </button>
        );
      })}
    </div>
  );
}
