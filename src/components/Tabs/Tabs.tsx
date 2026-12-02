import React, { useId, useState } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import { useActiveIndicator } from '../../hooks/useActiveIndicator';
import { cn } from '../../utils/cn';
import { Badge, CounterLabel } from '../Badge/Badge';
import { renderVisualSlot, type OcticonProps, type VisualSlot } from '../Icon/Icon';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import { Text } from '../Typography/Typography';
import './Tabs.css';

export interface TabItem {
  id: string;
  label: React.ReactNode;
  count?: number;
  icon?: React.ComponentType<OcticonProps>;
  leadingVisual?: VisualSlot;
  trailingVisual?: VisualSlot;
  badge?: string;
  disabled?: boolean;
  content?: React.ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  size?: 'sm' | 'md';
  variant?: 'default' | 'condensed';
  ariaLabel?: string;
  renderPanels?: boolean;
  className?: string;
}

export function Tabs({
  items,
  value: controlledValue,
  defaultValue,
  onChange,
  size = 'sm',
  variant = 'default',
  ariaLabel = 'Tabs',
  renderPanels = true,
  className,
}: TabsProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue ?? items[0]?.id ?? '');
  const activeId = controlledValue ?? uncontrolled;
  const { itemRefs: tabRefs, trackRef: listRef, geometry: glide } = useActiveIndicator(activeId);
  const baseId = useId();

  const selectTab = (id: string) => {
    if (controlledValue === undefined) setUncontrolled(id);
    onChange?.(id);
  };

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const enabled = items.filter((t) => !t.disabled);
    const currentItem = items[idx];
    const currentEnabledIdx = enabled.findIndex((t) => t.id === currentItem?.id);
    if (currentEnabledIdx < 0) return;

    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (currentEnabledIdx + 1) % enabled.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (currentEnabledIdx - 1 + enabled.length) % enabled.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = enabled.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const nextTab = enabled[nextIdx];
      selectTab(nextTab.id);
      tabRefs.current[nextTab.id]?.focus();
    }
  };

  const activeItem = items.find((i) => i.id === activeId);

  return (
    <AutoLayoutFlow className={cn('pk-tabs-root', className)}>
      <AutoLayoutFlow className={cn('pk-tabs-list-wrap', size === 'md' && 'pk-tabs-list-wrap--md')}>
        <AutoLayoutFlow
          ref={listRef}
          role="tablist"
          aria-label={ariaLabel}
          className="pk-tabs-list"
        >
          {items.map((item, idx) => {
            const selected = item.id === activeId;
            return (
              <AutoLayoutFlow
                as="button"
                key={item.id}
                ref={(el) => {
                  tabRefs.current[item.id] = el;
                }}
                id={`${baseId}-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                disabled={item.disabled}
                onClick={() => selectTab(item.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className="pk-tab"
              >
                {renderVisualSlot(item.leadingVisual ?? item.icon, 'sm')}
                <Text variant={variant === 'condensed' ? 'heading-2-condensed' : 'body-3-strong'}>
                  {item.label}
                </Text>
                {item.count !== undefined && (
                  <CounterLabel
                    count={item.count}
                    variant={selected ? 'primary' : 'secondary'}
                    size="xs"
                  />
                )}
                {item.badge && (
                  <Badge variant="brand" size="xs">
                    {item.badge}
                  </Badge>
                )}
                {renderVisualSlot(item.trailingVisual, 'xs')}
              </AutoLayoutFlow>
            );
          })}
          <span
            className="pk-tabs-glide"
            aria-hidden="true"
            style={{
              ['--pk-tab-x' as string]: `${glide.x}px`,
              ['--pk-tab-w' as string]: `${glide.w}px`,
            }}
          />
        </AutoLayoutFlow>
      </AutoLayoutFlow>

      {renderPanels && activeItem?.content !== undefined && (
        <div
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.id}`}
          tabIndex={0}
          className="pk-tabs-panel"
        >
          {activeItem.content}
        </div>
      )}
    </AutoLayoutFlow>
  );
}

export interface SegmentedOption {
  id: string;
  label: React.ReactNode;
  count?: number;
  icon?: React.ComponentType<OcticonProps>;
  leadingVisual?: VisualSlot;
  trailingVisual?: VisualSlot;
  tone?: 'default' | 'yes' | 'no';
  disabled?: boolean;
}

export interface SegmentedControlProps {
  options: SegmentedOption[];
  value: string;
  onChange: (id: string) => void;
  size?: 'xs' | 'sm' | 'md';
  shape?: 'pill' | 'rounded';
  fullWidth?: boolean;
  ariaLabel?: string;
  className?: string;
}

export function SegmentedControl({
  options,
  value,
  onChange,
  size = 'sm',
  shape = 'pill',
  fullWidth = false,
  ariaLabel = 'Segmented switch',
  className,
}: SegmentedControlProps) {
  const { itemRefs, trackRef, geometry: thumb } = useActiveIndicator(value);

  const activeOpt = options.find((o) => o.id === value);
  const focusableId =
    activeOpt && !activeOpt.disabled ? activeOpt.id : options.find((item) => !item.disabled)?.id;
  const thumbBg =
    activeOpt?.tone === 'yes'
      ? 'var(--pk-color-buttons-yes)'
      : activeOpt?.tone === 'no'
        ? 'var(--pk-color-buttons-no)'
        : 'var(--pk-color-surface)';

  return (
    <SmoothSurface
      radius={shape === 'rounded' ? 'lg' : 'max'}
      background="var(--pk-color-grouped-light)"
      inline={!fullWidth}
      className={cn(
        'pk-auto-layout-flow',
        'pk-segmented',
        `pk-segmented--${size}`,
        fullWidth && 'pk-segmented--full',
        className,
      )}
      clipClassName="pk-segmented__clip"
    >
      <AutoLayoutFlow
        ref={trackRef}
        role="radiogroup"
        aria-label={ariaLabel}
        className="pk-segmented__track"
      >
        {thumb.w > 0 && (
          <SmoothSurface
            radius={shape === 'rounded' ? 'md' : 'max'}
            background={thumbBg}
            className="pk-segmented__thumb"
            aria-hidden="true"
            style={{
              ['--pk-seg-x' as string]: `${thumb.x}px`,
              ['--pk-seg-w' as string]: `${thumb.w}px`,
            }}
          />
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
              role="radio"
              aria-checked={selected}
              tabIndex={opt.id === focusableId ? 0 : -1}
              onKeyDown={(event) => {
                const enabled = options.filter((item) => !item.disabled);
                const index = enabled.findIndex((item) => item.id === opt.id);
                let next = index;
                if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
                  next = (index + 1) % enabled.length;
                else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
                  next = (index - 1 + enabled.length) % enabled.length;
                else if (event.key === 'Home') next = 0;
                else if (event.key === 'End') next = enabled.length - 1;
                else return;
                event.preventDefault();
                if (enabled[next]) {
                  onChange(enabled[next].id);
                  itemRefs.current[enabled[next].id]?.focus();
                }
              }}
              data-tone={opt.tone ?? 'default'}
              disabled={opt.disabled}
              onClick={() => onChange(opt.id)}
              className="pk-segmented__item"
            >
              {renderVisualSlot(opt.leadingVisual ?? opt.icon, 'sm')}
              <Text variant={size === 'md' ? 'body-3-strong' : 'body-4-strong'}>{opt.label}</Text>
              {opt.count !== undefined && (
                <CounterLabel count={opt.count} variant="critical" size="xs" />
              )}
              {renderVisualSlot(opt.trailingVisual, 'xs')}
            </AutoLayoutFlow>
          );
        })}
      </AutoLayoutFlow>
    </SmoothSurface>
  );
}
