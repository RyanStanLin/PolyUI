import React, { useRef } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import { useActiveIndicator } from '../../hooks/useActiveIndicator';
import { useSelectionPulse } from '../../hooks/useSelectionPulse';
import { cn } from '../../utils/cn';
import { DynamicText } from '../DynamicContent/DynamicText';
import { renderVisualSlot, type VisualSlot } from '../Icon/Icon';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import '../CapsulePill/CapsulePill.css';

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

export function CapsuleFilterBar({
  options,
  value,
  onChange,
  ariaLabel = 'Filter options',
  className,
}: CapsuleFilterBarProps) {
  const { trackRef: barRef, itemRefs, geometry: geom } = useActiveIndicator(value);
  const chromeRef = useRef<HTMLElement>(null);
  useSelectionPulse(chromeRef, value);

  return (
    <AutoLayoutFlow
      className={cn('pk-capsule-bar', className)}
      role="group"
      aria-label={ariaLabel}
      data-capsule-travel=""
    >
      <AutoLayoutFlow ref={barRef} className="pk-capsule-bar__viewport">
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
            <SmoothSurface
              ref={chromeRef}
              radius="max"
              border
              borderColor="var(--pk-color-border)"
              shadow="minimal-soft"
              background="var(--pk-color-surface)"
              className="pk-capsule-bar__chrome"
            />
          </div>
        )}
        {options.map((opt) => {
          const selected = opt.id === value;
          return (
            <AutoLayoutFlow
              as="button"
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
              <AutoLayoutFlow as="span" className="pk-capsule-pill__inner">
                {renderVisualSlot(opt.leadingVisual, 'xs')}
                <AutoLayoutFlow as="span" className="pk-capsule-pill__label">
                  <DynamicText>{opt.label}</DynamicText>
                </AutoLayoutFlow>
                {opt.count !== undefined && (
                  <AutoLayoutFlow as="span" className="pk-capsule-pill__count">
                    <DynamicText>{opt.count}</DynamicText>
                  </AutoLayoutFlow>
                )}
                {renderVisualSlot(opt.trailingVisual, 'xs')}
              </AutoLayoutFlow>
            </AutoLayoutFlow>
          );
        })}
      </AutoLayoutFlow>
    </AutoLayoutFlow>
  );
}
