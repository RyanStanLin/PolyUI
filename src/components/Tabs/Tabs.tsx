import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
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

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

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
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const listRef = useRef<HTMLDivElement>(null);
  const [glide, setGlide] = useState<{ x: number; w: number }>({ x: 0, w: 0 });
  const baseId = useId();

  const updateGlide = useCallback(() => {
    const activeEl = tabRefs.current[activeId];
    if (!activeEl) return;
    setGlide({ x: activeEl.offsetLeft, w: activeEl.offsetWidth });
  }, [activeId]);

  useIsoLayoutEffect(() => {
    updateGlide();
    if (typeof ResizeObserver === 'undefined' || !listRef.current) return;
    const ro = new ResizeObserver(updateGlide);
    ro.observe(listRef.current);
    return () => ro.disconnect();
  }, [updateGlide, items]);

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
    else if (e.key === 'ArrowLeft') nextIdx = (currentEnabledIdx - 1 + enabled.length) % enabled.length;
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
    <div className={cn('pk-tabs-root', className)}>
      <div
        className={cn(
          'pk-tabs-list-wrap',
          size === 'md' && 'pk-tabs-list-wrap--md',
        )}
      >
        <div
          ref={listRef}
          role="tablist"
          aria-label={ariaLabel}
          className="pk-tabs-list"
        >
          {items.map((item, idx) => {
            const selected = item.id === activeId;
            return (
              <button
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
                <Text
                  variant={variant === 'condensed' ? 'heading-2-condensed' : 'body-3-strong'}
                >
                  {item.label}
                </Text>
                {item.count !== undefined && (
                  <CounterLabel count={item.count} variant={selected ? 'primary' : 'secondary'} size="xs" />
                )}
                {item.badge && (
                  <Badge variant="brand" size="xs">
                    {item.badge}
                  </Badge>
                )}
                {renderVisualSlot(item.trailingVisual, 'xs')}
              </button>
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
        </div>
      </div>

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
    </div>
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
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const trackRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ x: number; w: number }>({ x: 0, w: 0 });

  const measure = useCallback(() => {
    const el = itemRefs.current[value];
    if (!el) return;
    setThumb({ x: el.offsetLeft, w: el.offsetWidth });
  }, [value]);

  useIsoLayoutEffect(() => {
    measure();
    if (typeof ResizeObserver === 'undefined' || !trackRef.current) return;
    const ro = new ResizeObserver(measure);
    ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, [measure, options]);

  const activeOpt = options.find((o) => o.id === value);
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
        'pk-segmented',
        `pk-segmented--${size}`,
        fullWidth && 'pk-segmented--full',
        className,
      )}
      clipClassName="pk-segmented__clip"
    >
      <div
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
            <button
              key={opt.id}
              ref={(el) => {
                itemRefs.current[opt.id] = el;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              data-tone={opt.tone ?? 'default'}
              disabled={opt.disabled}
              onClick={() => onChange(opt.id)}
              className="pk-segmented__item"
            >
              {renderVisualSlot(opt.leadingVisual ?? opt.icon, 'sm')}
              <Text variant={size === 'md' ? 'body-3-strong' : 'body-4-strong'}>
                {opt.label}
              </Text>
              {opt.count !== undefined && (
                <CounterLabel count={opt.count} variant="critical" size="xs" />
              )}
              {renderVisualSlot(opt.trailingVisual, 'xs')}
            </button>
          );
        })}
      </div>
    </SmoothSurface>
  );
}
