import React, { useImperativeHandle, useRef } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import { useSelectionPulse } from '../../hooks/useSelectionPulse';
import { cn } from '../../utils/cn';
import { DynamicText } from '../DynamicContent/DynamicText';
import { renderVisualSlot, type VisualSlot } from '../Icon/Icon';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import './CapsulePill.css';

export interface CapsulePillProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  count?: number | string;
  leadingVisual?: VisualSlot;
  trailingVisual?: VisualSlot;
  animate?: boolean;
}

export const CapsulePill = React.forwardRef<HTMLButtonElement, CapsulePillProps>(
  function CapsulePill(
    {
      selected = false,
      count,
      leadingVisual,
      trailingVisual,
      animate = true,
      children,
      className,
      ...rest
    },
    ref,
  ) {
    const buttonRef = useRef<HTMLButtonElement>(null);
    useImperativeHandle(ref, () => buttonRef.current!, []);
    useSelectionPulse(buttonRef, selected, animate);
    return (
      <SmoothSurface
        as="button"
        ref={buttonRef as React.Ref<HTMLElement>}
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
        className={cn('pk-auto-layout-flow', 'pk-capsule-pill', className)}
        clipClassName="pk-capsule-pill__inner"
        {...(rest as Record<string, unknown>)}
      >
        {renderVisualSlot(leadingVisual, 'xs')}
        <AutoLayoutFlow as="span" className="pk-capsule-pill__label">
          <DynamicText animate={animate}>{children}</DynamicText>
        </AutoLayoutFlow>
        {count !== undefined && (
          <AutoLayoutFlow as="span" className="pk-capsule-pill__count">
            <DynamicText animate={animate}>{count}</DynamicText>
          </AutoLayoutFlow>
        )}
        {renderVisualSlot(trailingVisual, 'xs')}
      </SmoothSurface>
    );
  },
);

// Compatibility re-export: use the dedicated module for new internal imports.
export { CapsuleFilterBar } from '../CapsuleFilterBar/CapsuleFilterBar';
export type {
  CapsuleFilterBarProps,
  CapsuleFilterOption,
} from '../CapsuleFilterBar/CapsuleFilterBar';
