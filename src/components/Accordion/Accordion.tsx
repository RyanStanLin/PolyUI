import React, { useId, useRef, useState } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import { CheckIcon, ChevronRightIcon } from '@primer/octicons-react';
import { cn } from '../../utils/cn';
import { Icon, renderVisualSlot, type VisualSlot } from '../Icon/Icon';
import { Text } from '../Typography/Typography';
import './Accordion.css';

import { useIsomorphicLayoutEffect as useIsoLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';

export interface AccordionItem {
  id: string;
  title: React.ReactNode;
  defaultOpen?: boolean;
  /** Optional leading visual slot before the row title. */
  leadingVisual?: VisualSlot;
  /** Optional trailing visual slot before the chevron. */
  trailingVisual?: VisualSlot;
  /** Alias for `trailingVisual`. */
  trailingAdornment?: React.ReactNode;
  content: React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  exclusiveGroupName?: string;
  className?: string;
}

function AccordionRow({
  item,
  isOpen,
  headerId,
  panelId,
  onToggle,
}: {
  item: AccordionItem;
  isOpen: boolean;
  headerId: string;
  panelId: string;
  onToggle: () => void;
}) {
  const innerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number>(0);

  useIsoLayoutEffect(() => {
    if (panelRef.current) panelRef.current.inert = !isOpen;
  }, [isOpen]);

  useIsoLayoutEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;
    const update = () => {
      setMeasuredHeight(parseFloat(getComputedStyle(inner).height) || inner.scrollHeight);
    };
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(inner);
    return () => ro.disconnect();
  }, []);

  return (
    <div data-open={isOpen ? 'true' : 'false'} className="pk-accordion__item">
      <AutoLayoutFlow
        as="button"
        id={headerId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className="pk-accordion__summary"
      >
        <AutoLayoutFlow as="span" display="inline-flex" alignItems="center" gap="var(--pk-space-2)">
          {renderVisualSlot(item.leadingVisual, 'md')}
          <Text variant="body-1-strong" color="primary">
            {item.title}
          </Text>
        </AutoLayoutFlow>
        <AutoLayoutFlow as="span" className="pk-accordion__right">
          {renderVisualSlot(item.trailingVisual, 'sm')}
          {item.trailingAdornment}
          <Icon icon={ChevronRightIcon} size="md" className="pk-accordion__chevron" />
        </AutoLayoutFlow>
      </AutoLayoutFlow>
      <div
        ref={panelRef}
        id={panelId}
        role="region"
        aria-labelledby={headerId}
        aria-hidden={!isOpen}
        data-open={isOpen ? 'true' : 'false'}
        className="pk-accordion__panel"
        style={
          measuredHeight > 0
            ? { ['--pk-accordion-panel-height' as string]: `${measuredHeight}px` }
            : undefined
        }
      >
        <div ref={innerRef} className="pk-accordion__panel-inner">
          <div className="pk-accordion__body">{item.content}</div>
        </div>
      </div>
    </div>
  );
}

export function Accordion({ items, exclusiveGroupName, className }: AccordionProps) {
  const baseId = useId();
  const [openMap, setOpenMap] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const item of items) {
      if (item.defaultOpen) {
        initial[item.id] = true;
      }
    }
    return initial;
  });

  const toggle = (id: string) => {
    setOpenMap((prev) => {
      const nextOpen = !prev[id];
      if (exclusiveGroupName) {
        return nextOpen ? { [id]: true } : {};
      }
      return { ...prev, [id]: nextOpen };
    });
  };

  return (
    <AutoLayoutFlow className={cn('pk-accordion', className)}>
      {items.map((item) => (
        <AccordionRow
          key={item.id}
          item={item}
          isOpen={Boolean(openMap[item.id])}
          headerId={`${baseId}-h-${item.id}`}
          panelId={`${baseId}-p-${item.id}`}
          onToggle={() => toggle(item.id)}
        />
      ))}
    </AutoLayoutFlow>
  );
}

export interface TimelineStep {
  id: string;
  title: string;
  subtitle?: string;
  status: 'completed' | 'active' | 'upcoming';
}

export interface ResolutionTimelineProps {
  steps: TimelineStep[];
  mode?: 'inline' | 'vertical';
  className?: string;
}

export function ResolutionTimeline({
  steps,
  mode = 'vertical',
  className,
}: ResolutionTimelineProps) {
  if (mode === 'inline') {
    return (
      <AutoLayoutFlow as="span" className={cn('pk-timeline-inline', className)} aria-hidden="true">
        {steps.map((step, i) => (
          <React.Fragment key={step.id}>
            {step.status === 'completed' ? (
              <AutoLayoutFlow
                as="span"
                className="pk-timeline-inline__node pk-timeline-inline__node--done"
              >
                <Icon icon={CheckIcon} size="xs" />
              </AutoLayoutFlow>
            ) : (
              <AutoLayoutFlow
                as="span"
                className="pk-timeline-inline__node pk-timeline-inline__node--upcoming"
              />
            )}
            {i < steps.length - 1 && <span className="pk-timeline-inline__line" />}
          </React.Fragment>
        ))}
      </AutoLayoutFlow>
    );
  }

  return (
    <AutoLayoutFlow as="ol" className={cn('pk-timeline-vertical', className)}>
      {steps.map((step) => (
        <AutoLayoutFlow as="li" key={step.id} className="pk-timeline-step">
          <AutoLayoutFlow className="pk-timeline-step__rail">
            {step.status === 'completed' ? (
              <AutoLayoutFlow
                as="span"
                className="pk-timeline-inline__node pk-timeline-inline__node--done"
              >
                <Icon icon={CheckIcon} size="xs" />
              </AutoLayoutFlow>
            ) : (
              <AutoLayoutFlow
                as="span"
                className="pk-timeline-inline__node pk-timeline-inline__node--upcoming"
              />
            )}
            <span className="pk-timeline-step__connector" aria-hidden="true" />
          </AutoLayoutFlow>
          <AutoLayoutFlow className="pk-timeline-step__content">
            <Text
              variant="body-3-strong"
              color={step.status === 'completed' ? 'primary' : 'secondary'}
            >
              {step.title}
            </Text>
            {step.subtitle && (
              <Text variant="body-4-regular" color="tertiary">
                {step.subtitle}
              </Text>
            )}
          </AutoLayoutFlow>
        </AutoLayoutFlow>
      ))}
    </AutoLayoutFlow>
  );
}
