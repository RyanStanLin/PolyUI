import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import {
  ArrowDownIcon,
  ArrowSwitchIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@primer/octicons-react';
import { cn } from '../../utils/cn';
import { settledSpringEasing } from '../../utils/spring';
import { Avatar } from '../Avatar/Avatar';
import { Button, IconButton } from '../Button/Button';
import { DynamicText } from '../DynamicContent/DynamicText';
import { Icon, renderVisualSlot, type VisualSlot } from '../Icon/Icon';
import { Skeleton } from '../Feedback/Feedback';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import { Text } from '../Typography/Typography';
import './DataTable.css';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function canAnimateRows(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof HTMLElement !== 'undefined' &&
    typeof HTMLElement.prototype.animate === 'function' &&
    !(
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
  );
}

export interface DataColumn<T> {
  id: string;
  header: React.ReactNode;
  align?: 'start' | 'center' | 'end';
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  width?: string;
  minWidth?: string;
  maxWidth?: string;
  leadingVisual?: VisualSlot;
  trailingVisual?: VisualSlot;
  render?: (row: T) => React.ReactNode;
  /** Primer alias for `render`. */
  renderCell?: (row: T) => React.ReactNode;
}

export interface DataTableProps<T extends { id: string }> {
  caption: string;
  columns: Array<DataColumn<T>>;
  rows: T[];
  onRowClick?: (row: T) => void;
  /** Returns content for a non-interactive row spanning all columns. Return null for a standard row. */
  renderFullWidthRow?: (row: T) => React.ReactNode;
  /** Highlights a selected row cleanly. */
  selectedRowId?: string;
  /** Optional key representing active view/filter/tab/page so rows crossfade on switch. */
  transitionKey?: string | number;
  /** Enables FLIP reorder & enter row animations on sort and dataset switches. @default true */
  animateRows?: boolean;
  /** Table spacing density (`condensed` | `normal` | `spacious`). @default 'normal' */
  density?: 'condensed' | 'normal' | 'spacious';
  /** Shows skeleton placeholder rows while loading. @default false */
  loading?: boolean;
  /** Custom slot placed above the table header bar (title, tabs, SegmentedControl, search). */
  toolbar?: React.ReactNode;
  /** Custom footer rendered beneath the table (e.g. Pagination / summary). */
  footer?: React.ReactNode;
  /** Optional custom empty state when `rows` is empty and not loading. */
  emptyState?: React.ReactNode;
  className?: string;
}

export function DataTable<T extends { id: string }>({
  caption,
  columns,
  rows,
  onRowClick,
  renderFullWidthRow,
  selectedRowId,
  transitionKey,
  animateRows = true,
  density = 'normal',
  loading = false,
  toolbar,
  footer,
  emptyState,
  className,
}: DataTableProps<T>) {
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const rowRefs = useRef<Map<string, HTMLTableRowElement>>(new Map());
  const rowMotion = useRef(new Map<string, { animation: Animation; offset: number }>());
  const prevTopsRef = useRef<Map<string, number>>(new Map());
  const prevTransitionRef = useRef<string | number | undefined>(transitionKey);
  const hasMountedRef = useRef(false);

  const sortedRows = useMemo(() => {
    if (!sortCol) return rows;
    const col = columns.find((c) => c.id === sortCol);
    if (!col?.sortValue) return rows;
    const getVal = col.sortValue;
    return [...rows].sort((a, b) => {
      const av = getVal(a);
      const bv = getVal(b);
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [rows, columns, sortCol, sortDir]);

  // FLIP + dataset-switch staggered transitions across existing & newly entering rows
  useIsoLayoutEffect(() => {
    const prevTops = prevTopsRef.current;
    const transitionSwitched = prevTransitionRef.current !== transitionKey;
    prevTransitionRef.current = transitionKey;

    const nextTops = new Map<string, number>();
    const rowEntries = [...rowRefs.current.entries()];

    for (const [id, tr] of rowEntries) {
      nextTops.set(id, tr.offsetTop);
    }

    const shouldAnimate = hasMountedRef.current && animateRows && canAnimateRows();
    const active = rowMotion.current;
    for (const [id, motion] of active) {
      if (!shouldAnimate || !nextTops.has(id)) {
        motion.animation.cancel();
        active.delete(id);
      }
    }

    if (shouldAnimate) {
      const easing = settledSpringEasing(rowEntries[0]?.[1]);
      let enterIdx = 0;
      for (const [id, tr] of rowEntries) {
        const nextTop = nextTops.get(id)!;
        const prevTop = transitionSwitched ? undefined : prevTops.get(id);
        if (prevTop === nextTop) continue;

        const previousMotion = active.get(id);
        const progress = previousMotion?.animation.effect?.getComputedTiming().progress ?? 0;
        const offset =
          prevTop === undefined
            ? 6
            : prevTop - nextTop + (previousMotion?.offset ?? 0) * (1 - progress);
        previousMotion?.animation.cancel();
        active.delete(id);
        if (Math.abs(offset) < 1) continue;

        const entering = prevTop === undefined;
        const animation = tr.animate(
          [
            { opacity: entering ? 0 : 0.88, transform: `translateY(${offset}px)` },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          {
            duration: entering ? 220 : 280,
            delay: entering ? Math.min(enterIdx++, 6) * 18 : 0,
            fill: 'backwards',
            easing,
          },
        );
        active.set(id, { animation, offset });
        animation.onfinish = () => {
          if (active.get(id)?.animation === animation) active.delete(id);
        };
      }
    }

    hasMountedRef.current = true;
    prevTopsRef.current = nextTops;
  }, [sortedRows, transitionKey, animateRows, loading, density, columns]);

  const toggleSort = (id: string) => {
    if (sortCol === id) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(id);
      setSortDir('desc');
    }
  };

  const renderCellContent = (col: DataColumn<T>, row: T) => {
    const out = col.renderCell ? col.renderCell(row) : col.render?.(row);
    if (typeof out === 'string' || typeof out === 'number') {
      return <DynamicText>{out}</DynamicText>;
    }
    return out;
  };

  return (
    <SmoothSurface
      radius="lg"
      border
      borderColor="var(--pk-color-border)"
      background="var(--pk-color-elevated)"
      className={cn('pk-table-surface', `pk-table-surface--${density}`, className)}
    >
      {toolbar && <AutoLayoutFlow className="pk-table__toolbar">{toolbar}</AutoLayoutFlow>}
      {/* Scroll regions need a tab stop for keyboard-only horizontal scrolling. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <div className="pk-table-wrap" tabIndex={0} role="region" aria-label={caption}>
        <div className="pk-table__motion-clip">
          <table className="pk-table">
            <caption className="pk-visually-hidden">{caption}</caption>
            <thead>
              <tr>
                {columns.map((col) => {
                  const isSorted = sortCol === col.id;
                  const align = col.align ?? 'start';
                  const colStyle: React.CSSProperties | undefined =
                    col.width || col.minWidth || col.maxWidth
                      ? {
                          inlineSize: col.width,
                          minInlineSize: col.minWidth,
                          maxInlineSize: col.maxWidth,
                        }
                      : undefined;

                  return (
                    <th
                      key={col.id}
                      scope="col"
                      style={colStyle}
                      aria-sort={
                        isSorted ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined
                      }
                      className={cn(
                        align === 'end' && 'pk-table__align-end',
                        align === 'center' && 'pk-table__align-center',
                        col.sortable && 'pk-table__th-sortable',
                      )}
                    >
                      {col.sortable ? (
                        <AutoLayoutFlow
                          as="button"
                          type="button"
                          onClick={() => toggleSort(col.id)}
                          className={cn(
                            'pk-table__sort-btn',
                            align === 'end' && 'pk-table__sort-btn--end',
                            align === 'center' && 'pk-table__sort-btn--center',
                          )}
                        >
                          {renderVisualSlot(col.leadingVisual, 'xs')}
                          <Text variant="caption-1-regular">{col.header}</Text>
                          {renderVisualSlot(col.trailingVisual, 'xs')}
                          <Icon
                            icon={
                              isSorted
                                ? sortDir === 'asc'
                                  ? ArrowUpIcon
                                  : ArrowDownIcon
                                : ArrowSwitchIcon
                            }
                            size="xs"
                            className={cn(
                              'pk-table__sort-icon',
                              isSorted && 'pk-table__sort-icon--active',
                            )}
                          />
                        </AutoLayoutFlow>
                      ) : (
                        <AutoLayoutFlow
                          as="span"
                          className={cn(
                            'pk-table__header-static',
                            align === 'end' && 'pk-table__header-static--end',
                            align === 'center' && 'pk-table__header-static--center',
                          )}
                        >
                          {renderVisualSlot(col.leadingVisual, 'xs')}
                          <Text variant="caption-1-regular">{col.header}</Text>
                          {renderVisualSlot(col.trailingVisual, 'xs')}
                        </AutoLayoutFlow>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [0, 1, 2, 3].map((idx) => (
                  <tr key={`skeleton-${idx}`}>
                    {columns.map((col) => (
                      <AutoLayoutFlow as="td" key={col.id}>
                        <Skeleton height="var(--pk-control-xs)" width="85%" />
                      </AutoLayoutFlow>
                    ))}
                  </tr>
                ))
              ) : sortedRows.length === 0 ? (
                <tr>
                  <AutoLayoutFlow as="td" colSpan={columns.length} className="pk-table__empty-cell">
                    {emptyState ?? (
                      <Text variant="body-3-regular" color="tertiary">
                        No rows to display.
                      </Text>
                    )}
                  </AutoLayoutFlow>
                </tr>
              ) : (
                sortedRows.map((row) => {
                  const fullWidthContent = renderFullWidthRow?.(row);
                  const fullWidth = fullWidthContent != null;
                  const selected = !fullWidth && selectedRowId === row.id;
                  const interactive = !fullWidth && onRowClick;
                  return (
                    <tr
                      key={row.id}
                      ref={(el) => {
                        if (el) rowRefs.current.set(row.id, el);
                        else rowRefs.current.delete(row.id);
                      }}
                      data-selected={selected ? 'true' : undefined}
                      onClick={interactive ? () => interactive(row) : undefined}
                      style={interactive ? { cursor: 'pointer' } : undefined}
                    >
                      {fullWidth ? (
                        <AutoLayoutFlow
                          as="td"
                          colSpan={columns.length}
                          className="pk-table__spanning-cell"
                        >
                          {fullWidthContent}
                        </AutoLayoutFlow>
                      ) : (
                        columns.map((col) => {
                          const align = col.align ?? 'start';
                          return (
                            <AutoLayoutFlow
                              as="td"
                              key={col.id}
                              data-label={typeof col.header === 'string' ? col.header : col.id}
                              className={cn(
                                align === 'end' && 'pk-table__align-end',
                                align === 'center' && 'pk-table__align-center',
                              )}
                            >
                              {renderCellContent(col, row)}
                            </AutoLayoutFlow>
                          );
                        })
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      {footer && <AutoLayoutFlow className="pk-table__footer">{footer}</AutoLayoutFlow>}
    </SmoothSurface>
  );
}

export function Pagination({
  page,
  totalPages,
  onChange,
  className,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
}) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <AutoLayoutFlow as="nav" aria-label="Pagination" className={cn('pk-pagination', className)}>
      <IconButton
        icon={ChevronLeftIcon}
        variant="outline"
        size="md"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onChange(Math.max(1, page - 1))}
      />
      {pages.map((p) => (
        <Button
          key={p}
          variant={p === page ? 'primary' : 'ghost'}
          size="md"
          aria-current={p === page ? 'page' : undefined}
          onClick={() => onChange(p)}
        >
          {p}
        </Button>
      ))}
      <IconButton
        icon={ChevronRightIcon}
        variant="outline"
        size="md"
        aria-label="Next page"
        disabled={page >= totalPages}
        onClick={() => onChange(Math.min(totalPages, page + 1))}
      />
    </AutoLayoutFlow>
  );
}

export interface LeagueItem {
  id: string;
  sport: string;
  league: string;
  eventsCount: number;
  color: string;
  leadingVisual?: VisualSlot;
  trailingVisual?: VisualSlot;
}

export function PopularLeagues({
  title = 'Popular leagues',
  items,
  onSelect,
  className,
}: {
  title?: React.ReactNode;
  items: LeagueItem[];
  onSelect?: (id: string) => void;
  className?: string;
}) {
  return (
    <section
      className={className}
      aria-label={typeof title === 'string' ? title : 'Popular leagues'}
    >
      <Text
        as="h2"
        variant="body-2-strong"
        color="primary"
        style={{ marginBlockEnd: 'var(--pk-space-2)' }}
      >
        {title}
      </Text>
      <AutoLayoutFlow className="pk-leagues-list">
        {items.map((item) => (
          <AutoLayoutFlow
            as="button"
            key={item.id}
            type="button"
            onClick={() => onSelect?.(item.id)}
            className="pk-league-row"
          >
            <AutoLayoutFlow display="flex" as="span" alignItems="center" gap="var(--pk-space-2-5)">
              {item.leadingVisual !== undefined ? (
                renderVisualSlot(item.leadingVisual, 'md')
              ) : (
                <Avatar
                  alt={item.league}
                  fallback={item.league.slice(0, 3)}
                  bgColor={item.color}
                  textColor="var(--pk-color-fixed-white)"
                  size="md"
                  shape="circle"
                />
              )}
              <AutoLayoutFlow display="flex" as="span" direction="vertical">
                <Text variant="caption-1-regular" color="tertiary">
                  {item.sport}
                </Text>
                <Text variant="body-3-strong" color="primary">
                  {item.league}
                </Text>
              </AutoLayoutFlow>
            </AutoLayoutFlow>

            <AutoLayoutFlow
              as="span"
              display="inline-flex"
              alignItems="center"
              gap="var(--pk-space-1-5)"
              style={{ color: 'var(--pk-color-content-tertiary)' }}
            >
              <Text variant="caption-1-regular" color="tertiary" tabular>
                {item.eventsCount} events
              </Text>
              {renderVisualSlot(item.trailingVisual, 'sm') ?? (
                <Icon icon={ChevronRightIcon} size="sm" />
              )}
            </AutoLayoutFlow>
          </AutoLayoutFlow>
        ))}
      </AutoLayoutFlow>
    </section>
  );
}
