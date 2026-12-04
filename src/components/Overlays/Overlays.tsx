import React, { useEffect, useId, useRef, useState } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import {
  ChevronRightIcon,
  LockIcon,
  PersonIcon,
  StackIcon,
  TrashIcon,
  XIcon,
} from '@primer/octicons-react';
import { useIsomorphicLayoutEffect as useIsoLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';
import { cn } from '../../utils/cn';
import { formatCurrency, formatMultiplier } from '../../utils/odds';
import { Avatar } from '../Avatar/Avatar';
import { Button, IconButton } from '../Button/Button';
import { CapsuleFilterBar } from '../CapsuleFilterBar/CapsuleFilterBar';
import { Icon } from '../Icon/Icon';
import { CurrencyInput, SearchInput, TextInput } from '../Input/Input';
import { OutcomeButton } from '../OutcomeButton/OutcomeButton';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import { Tabs } from '../Tabs/Tabs';
import { Text } from '../Typography/Typography';
import { AnchoredOverlay } from '../Select/FloatingOverlay';
import './Overlays.css';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  closeOnBackdropClick?: boolean;
  hideHeader?: boolean;
  children: React.ReactNode;
  className?: string;
}

const DIALOG_CLOSE_DURATION_MS = 220;

function useDialogLifecycle(
  dialogRef: React.RefObject<HTMLDialogElement | null>,
  open: boolean,
): boolean {
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      setClosing(false);
      if (!dialog.open) {
        dialog.showModal();
      }
      return;
    }

    if (!dialog.open) {
      setClosing(false);
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || typeof window === 'undefined') {
      dialog.close();
      setClosing(false);
      return;
    }

    setClosing(true);
    const timer = window.setTimeout(() => {
      if (dialog.open) dialog.close();
      setClosing(false);
    }, DIALOG_CLOSE_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [dialogRef, open]);

  return closing;
}

export function Modal({
  open,
  onClose,
  title,
  size = 'md',
  closeOnBackdropClick = true,
  hideHeader = false,
  children,
  className,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);
  const closing = useDialogLifecycle(dialogRef, open);

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : 'Dialog'}
      data-closing={closing ? 'true' : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        pressedOutsideRef.current = closeOnBackdropClick && isOutside(e);
      }}
      onPointerUp={(e) => {
        if (closeOnBackdropClick && pressedOutsideRef.current && isOutside(e)) {
          onClose();
        }
        pressedOutsideRef.current = false;
      }}
      className={cn('pk-dialog', `pk-dialog--${size}`, className)}
    >
      <SmoothSurface
        radius="xl"
        border
        borderColor="var(--pk-color-border-light)"
        background="var(--pk-color-elevated)"
        shadow="dialog"
        className="pk-dialog__surface"
      >
        <AutoLayoutFlow className="pk-dialog__body">
          {!hideHeader ? (
            <AutoLayoutFlow className="pk-dialog__header">
              {title ? (
                <Text id={titleId} as="h1" variant="heading-2-strong" color="primary">
                  {title}
                </Text>
              ) : (
                <span />
              )}
              <IconButton
                icon={XIcon}
                variant="ghost"
                size="md"
                pill
                aria-label="Close dialog"
                onClick={onClose}
              />
            </AutoLayoutFlow>
          ) : (
            <AutoLayoutFlow display="flex" justifyContent="flex-end">
              <IconButton
                icon={XIcon}
                variant="ghost"
                size="md"
                pill
                aria-label="Close dialog"
                onClick={onClose}
              />
            </AutoLayoutFlow>
          )}
          {children}
        </AutoLayoutFlow>
      </SmoothSurface>
    </dialog>
  );
}

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function Drawer({ open, onClose, title, children, className }: DrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);
  const closing = useDialogLifecycle(dialogRef, open);

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      data-closing={closing ? 'true' : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isOutside(e);
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isOutside(e)) onClose();
        pressedOutsideRef.current = false;
      }}
      className={cn('pk-drawer', className)}
    >
      <SmoothSurface
        radius="xl"
        border
        borderColor="var(--pk-color-border-light)"
        background="var(--pk-color-elevated)"
        shadow="dialog"
        className="pk-drawer__surface"
      >
        <AutoLayoutFlow className="pk-drawer__inner">
          <AutoLayoutFlow className="pk-dialog__header">
            <Text id={titleId} as="h1" variant="heading-3-strong" color="primary">
              {title}
            </Text>
            <IconButton
              icon={XIcon}
              variant="ghost"
              size="md"
              pill
              aria-label="Close drawer"
              onClick={onClose}
            />
          </AutoLayoutFlow>
          {children}
        </AutoLayoutFlow>
      </SmoothSurface>
    </dialog>
  );
}

export interface PopoverProps {
  trigger: (props: {
    open: boolean;
    onClick: () => void;
    'aria-expanded': boolean;
    'aria-controls': string;
  }) => React.ReactNode;
  content: React.ReactNode;
  /** Accessible name for the panel when it presents a distinct section of information. */
  ariaLabel?: string;
  align?: 'start' | 'end';
  placement?: 'bottom' | 'top';
  className?: string;
}

export function Popover({
  trigger,
  content,
  ariaLabel,
  align = 'start',
  placement = 'bottom',
  className,
}: PopoverProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  return (
    <div ref={anchorRef} className={cn('pk-popover-anchor', className)}>
      {trigger({
        open,
        onClick: () => setOpen((o) => !o),
        'aria-expanded': open,
        'aria-controls': panelId,
      })}
      <AnchoredOverlay
        id={panelId}
        role={ariaLabel ? 'region' : undefined}
        ariaLabel={ariaLabel}
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={anchorRef}
        align={align}
        placement={placement}
        widthMode="medium"
        className="pk-popover-panel--floating"
        contentClassName="pk-auto-layout-flow pk-popover-panel__inner"
      >
        {content}
      </AnchoredOverlay>
    </div>
  );
}

export interface TooltipProps {
  content: string;
  children: React.ReactElement;
  className?: string;
}

function useTooltipPosition(
  visible: boolean,
  trigger: React.RefObject<HTMLSpanElement | null>,
  tip: React.RefObject<HTMLElement | null>,
) {
  useIsoLayoutEffect(() => {
    const anchor = trigger.current;
    const panel = tip.current;
    if (!visible || !anchor || !panel) return;
    const viewport = window.visualViewport;
    function update() {
      if (!anchor || !panel) return;
      const bounds = anchor.getBoundingClientRect();
      const inset = 8;
      const viewportLeft = viewport?.offsetLeft ?? 0;
      const viewportWidth = viewport?.width ?? window.innerWidth;
      const availableWidth = Math.max(0, viewportWidth - inset * 2);
      panel.style.setProperty('--pk-tooltip-available-width', `${availableWidth}px`);
      const width = panel.offsetWidth;
      const centered = bounds.left + (bounds.width - width) / 2;
      const left = Math.max(
        viewportLeft + inset,
        Math.min(centered, viewportLeft + viewportWidth - inset - width),
      );
      panel.style.setProperty('--pk-tooltip-offset', `${left - centered}px`);
      panel.toggleAttribute(
        'data-below',
        bounds.top - panel.offsetHeight < (viewport?.offsetTop ?? 0) + inset,
      );
    }
    update();
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update);
    observer?.observe(panel);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    viewport?.addEventListener('resize', update);
    viewport?.addEventListener('scroll', update);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      viewport?.removeEventListener('resize', update);
      viewport?.removeEventListener('scroll', update);
    };
  }, [visible, trigger, tip]);
}

export function Tooltip({ content, children, className }: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLElement>(null);
  const touch = useRef(false);
  const tipId = useId();
  const childProps = children.props as React.DOMAttributes<Element> & React.AriaAttributes;

  useEffect(() => {
    if (!visible || !touch.current) return;
    function dismiss(event: PointerEvent) {
      if (!triggerRef.current?.contains(event.target as Node)) {
        touch.current = false;
        setVisible(false);
      }
    }
    document.addEventListener('pointerdown', dismiss, true);
    return () => document.removeEventListener('pointerdown', dismiss, true);
  }, [visible]);

  useTooltipPosition(visible, triggerRef, tipRef);

  return (
    <AutoLayoutFlow
      as="span"
      ref={triggerRef}
      className={cn('pk-tooltip-wrap', className)}
      onPointerDownCapture={(event) => {
        touch.current = event.pointerType === 'touch';
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse' || (event.pointerType === 'pen' && !event.buttons)) {
          touch.current = false;
          setVisible(true);
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'touch') setVisible(false);
      }}
      onFocus={() => {
        if (!touch.current) setVisible(true);
      }}
      onBlur={() => {
        touch.current = false;
        setVisible(false);
      }}
      onClick={(event) => {
        if (touch.current && event.detail > 0) setVisible((current) => !current);
      }}
    >
      {React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        'aria-describedby':
          [childProps['aria-describedby'], visible ? tipId : undefined].filter(Boolean).join(' ') ||
          undefined,
        onKeyDown: (event: React.KeyboardEvent) => {
          childProps.onKeyDown?.(event);
          if (event.key === 'Escape') setVisible(false);
        },
      })}
      {visible && (
        <SmoothSurface
          ref={tipRef}
          id={tipId}
          role="tooltip"
          radius="xs"
          background="var(--pk-color-tooltip-bg)"
          border
          borderColor="var(--pk-color-tooltip-border)"
          shadow="minimal"
          inline
          className="pk-tooltip"
        >
          <span className="pk-tooltip__inner">
            <Text variant="caption-1-regular" className="pk-tooltip__label">
              {content}
            </Text>
          </span>
        </SmoothSurface>
      )}
    </AutoLayoutFlow>
  );
}

export interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  probabilityPercent: number;
  avatarFallback?: string;
  avatarColor?: string;
}

export interface SearchPopoverProps {
  open: boolean;
  query: string;
  loading?: boolean;
  topics?: Array<{ id: string; label: string }>;
  results: SearchResultItem[];
  onSelectTopic?: (id: string) => void;
  onSelectResult?: (id: string) => void;
  onSeeAll?: () => void;
  className?: string;
}

export function SearchPopover({
  open,
  query,
  loading = false,
  topics = [
    { id: 'econ', label: 'Econ' },
    { id: 'fed', label: 'Fed' },
    { id: 'nfl', label: 'NFL' },
    { id: 'crypto', label: 'Crypto' },
  ],
  results,
  onSelectTopic,
  onSelectResult,
  onSeeAll,
  className,
}: SearchPopoverProps) {
  const [topic, setTopic] = useState(topics[0]?.id ?? '');
  if (!open) return null;

  return (
    <SmoothSurface
      radius="md"
      border
      borderColor="var(--pk-color-border)"
      background="var(--pk-color-elevated)"
      shadow="strong"
      className={cn('pk-search-popover', className)}
    >
      <AutoLayoutFlow
        className="pk-search-popover__inner"
        role="region"
        aria-label="Search results"
      >
        <CapsuleFilterBar
          options={topics}
          value={topic}
          onChange={(id) => {
            setTopic(id);
            onSelectTopic?.(id);
          }}
        />

        {loading || !query.trim() ? (
          <AutoLayoutFlow display="flex" direction="vertical" gap="var(--pk-space-2)">
            <Text variant="caption-1-regular" color="tertiary">
              Trending
            </Text>
            {[0, 1, 2].map((idx) => (
              <SmoothSurface
                key={idx}
                radius="sm"
                background="var(--pk-color-grouped)"
                style={{
                  blockSize: 'var(--pk-control-xl)',
                  animation:
                    'pk-shimmer var(--pk-duration-skeleton) var(--pk-ease-spring-settle) infinite',
                }}
              />
            ))}
          </AutoLayoutFlow>
        ) : results.length === 0 ? (
          <div style={{ paddingBlock: 'var(--pk-space-4)', textAlign: 'center' }}>
            <Text variant="body-3-regular" color="tertiary">
              No markets matching "{query}"
            </Text>
          </div>
        ) : (
          <>
            {results.map((item) => (
              <AutoLayoutFlow
                as="button"
                key={item.id}
                type="button"
                onClick={() => onSelectResult?.(item.id)}
                className="pk-search-popover__row"
              >
                <AutoLayoutFlow
                  display="flex"
                  as="span"
                  alignItems="center"
                  gap="var(--pk-space-2-5)"
                  style={{ minInlineSize: 0 }}
                >
                  <Avatar
                    alt={item.title}
                    fallback={item.avatarFallback}
                    bgColor={item.avatarColor}
                    size="md"
                  />
                  <AutoLayoutFlow
                    display="flex"
                    as="span"
                    direction="vertical"
                    style={{ minInlineSize: 0 }}
                  >
                    <Text variant="body-3-strong" color="primary" truncate>
                      {item.title}
                    </Text>
                    <Text variant="caption-1-regular" color="tertiary" truncate>
                      {item.subtitle}
                    </Text>
                  </AutoLayoutFlow>
                </AutoLayoutFlow>
                <Text variant="body-3-strong" color="primary" tabular>
                  {item.probabilityPercent}%
                </Text>
              </AutoLayoutFlow>
            ))}
            {onSeeAll && (
              <Button variant="ghost" size="md" trailingIcon={ChevronRightIcon} onClick={onSeeAll}>
                See all results
              </Button>
            )}
          </>
        )}
      </AutoLayoutFlow>
    </SmoothSurface>
  );
}

export interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  onContinueEmail?: (email: string) => void;
  onContinueProvider?: (provider: 'google' | 'apple') => void;
}

export function AuthModal({
  open,
  onClose,
  title = 'Welcome to Polymarket',
  onContinueEmail,
  onContinueProvider,
}: AuthModalProps) {
  const [email, setEmail] = useState('');

  return (
    <Modal open={open} onClose={onClose} size="sm" hideHeader>
      <AutoLayoutFlow className="pk-auth-modal">
        <SmoothSurface
          radius="md"
          background="var(--pk-color-brand-500)"
          inline
          style={{
            inlineSize: 'var(--pk-avatar-xl)',
            blockSize: 'var(--pk-avatar-xl)',
            color: 'var(--pk-color-fixed-white)',
          }}
        >
          <Icon icon={LockIcon} size="lg" />
        </SmoothSurface>

        <Text as="h1" variant="heading-2-strong" color="primary">
          {title}
        </Text>

        <AutoLayoutFlow className="pk-auth-modal__actions">
          <Button
            variant="primary"
            size="2xl"
            fullWidth
            leadingIcon={PersonIcon}
            onClick={() => onContinueProvider?.('google')}
          >
            Continue with Google
          </Button>
          <Button
            variant="outline"
            size="2xl"
            fullWidth
            onClick={() => onContinueProvider?.('apple')}
          >
            Continue with Apple
          </Button>

          <AutoLayoutFlow
            display="flex"
            onSubmit={(e) => {
              e.preventDefault();
              if (email.trim()) onContinueEmail?.(email.trim());
            }}
            as="form"
            direction="vertical"
            gap="var(--pk-space-2)"
          >
            <TextInput
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              aria-label="Email address"
            />
            <Button type="submit" variant="brand" size="2xl" depth fullWidth>
              Continue
            </Button>
          </AutoLayoutFlow>
        </AutoLayoutFlow>

        <Text variant="caption-1-regular" color="tertiary">
          By continuing, you agree to Polymarket&apos;s legal terms.
        </Text>
      </AutoLayoutFlow>
    </Modal>
  );
}

export interface ComboLeg {
  id: string;
  eventTitle: string;
  outcomeLabel: string;
  priceCents: number;
}

export interface ComboCandidateMarket {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  options: Array<{ id: string; label: string; priceCents: number }>;
}

export interface ComboModalProps {
  open: boolean;
  onClose: () => void;
  markets: ComboCandidateMarket[];
  onSubmitCombo?: (legs: ComboLeg[], stakeUsd: number) => void;
}

export function ComboModal({ open, onClose, markets, onSubmitCombo }: ComboModalProps) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('live');
  const [legs, setLegs] = useState<ComboLeg[]>([]);
  const [stake, setStake] = useState(10);

  const filtered = markets.filter((m) => m.title.toLowerCase().includes(query.toLowerCase()));

  const toggleLeg = (
    market: ComboCandidateMarket,
    opt: { id: string; label: string; priceCents: number },
  ) => {
    setLegs((prev) => {
      const exists = prev.find((l) => l.id === opt.id);
      if (exists) return prev.filter((l) => l.id !== opt.id);
      const withoutSameMarket = prev.filter((l) => l.eventTitle !== market.title);
      return [
        ...withoutSameMarket,
        {
          id: opt.id,
          eventTitle: market.title,
          outcomeLabel: opt.label,
          priceCents: opt.priceCents,
        },
      ];
    });
  };

  const combinedProb = legs.reduce((acc, l) => acc * (l.priceCents / 100), 1);
  const combinedCents = legs.length > 0 ? Math.max(1, Math.round(combinedProb * 100)) : 0;
  const estPayout = legs.length >= 2 && combinedProb > 0 ? stake / combinedProb : 0;

  return (
    <Modal open={open} onClose={onClose} title="Build a Combo" size="xl">
      <SearchInput value={query} onChange={setQuery} placeholder="Search events" />
      <Tabs
        value={cat}
        onChange={setCat}
        renderPanels={false}
        items={[
          { id: 'live', label: 'Live', count: 37 },
          { id: 'nba', label: 'NBA' },
          { id: 'nfl', label: 'NFL' },
          { id: 'crypto', label: 'Crypto' },
          { id: 'politics', label: 'Politics' },
        ]}
      />

      <AutoLayoutFlow className="pk-combo-layout">
        <AutoLayoutFlow className="pk-combo-legs">
          {filtered.map((m) => (
            <SmoothSurface
              key={m.id}
              radius="md"
              border
              borderColor="var(--pk-color-border)"
              background="var(--pk-color-surface)"
            >
              <AutoLayoutFlow
                display="flex"
                direction="vertical"
                gap="var(--pk-space-2-5)"
                style={{ padding: 'var(--pk-space-3-5)' }}
              >
                <div>
                  <Text as="div" variant="body-2-strong" color="primary">
                    {m.title}
                  </Text>
                  <Text variant="caption-1-regular" color="tertiary">
                    {m.subtitle}
                  </Text>
                </div>
                <AutoLayoutFlow display="flex" wrap gap="var(--pk-space-2)">
                  {m.options.map((opt) => (
                    <OutcomeButton
                      key={opt.id}
                      label={opt.label}
                      priceCents={opt.priceCents}
                      selected={legs.some((l) => l.id === opt.id)}
                      onClick={() => toggleLeg(m, opt)}
                    />
                  ))}
                </AutoLayoutFlow>
              </AutoLayoutFlow>
            </SmoothSurface>
          ))}
        </AutoLayoutFlow>

        <SmoothSurface
          radius="lg"
          border
          borderColor="color-mix(in srgb, var(--pk-color-combo-stop-1) 45%, var(--pk-color-combo-stop-2))"
          background="var(--pk-color-surface)"
        >
          <AutoLayoutFlow className="pk-combo-slip">
            {legs.length < 2 ? (
              <AutoLayoutFlow
                display="flex"
                direction="vertical"
                alignItems="center"
                gap="var(--pk-space-2)"
                style={{ paddingBlock: 'var(--pk-space-6)', textAlign: 'center' }}
              >
                <Icon icon={StackIcon} size="xl" style={{ color: 'var(--pk-color-purple-500)' }} />
                <Text variant="body-3-strong" color="primary">
                  Add 2+ markets to build a Combo
                </Text>
                <Text variant="caption-1-regular" color="tertiary">
                  {legs.length}/2 legs selected
                </Text>
              </AutoLayoutFlow>
            ) : (
              <>
                <AutoLayoutFlow display="flex" justifyContent="space-between" alignItems="center">
                  <Text variant="body-3-strong" color="primary">
                    {legs.length} Leg Combo
                  </Text>
                  <Text variant="body-3-strong" color="brand" tabular>
                    {formatMultiplier(combinedCents)}
                  </Text>
                </AutoLayoutFlow>
                {legs.map((leg) => (
                  <AutoLayoutFlow
                    display="flex"
                    key={leg.id}
                    as="div"
                    alignItems="center"
                    justifyContent="space-between"
                    gap="var(--pk-space-2)"
                  >
                    <div style={{ minInlineSize: 0 }}>
                      <Text as="div" variant="caption-1-regular" color="tertiary" truncate>
                        {leg.eventTitle}
                      </Text>
                      <Text variant="body-4-strong" color="primary">
                        {leg.outcomeLabel} · {leg.priceCents}%
                      </Text>
                    </div>
                    <IconButton
                      icon={TrashIcon}
                      variant="ghost"
                      size="xs"
                      aria-label={`Remove ${leg.outcomeLabel}`}
                      onClick={() => setLegs((p) => p.filter((l) => l.id !== leg.id))}
                    />
                  </AutoLayoutFlow>
                ))}
                <AutoLayoutFlow display="flex" alignItems="center" justifyContent="space-between">
                  <Text variant="body-3-strong">Amount</Text>
                  <CurrencyInput value={stake} onChange={setStake} />
                </AutoLayoutFlow>
                <AutoLayoutFlow display="flex" alignItems="center" justifyContent="space-between">
                  <Text variant="body-3-strong">Est. payout</Text>
                  <Text variant="heading-2-condensed" color="green" tabular>
                    {formatCurrency(estPayout)}
                  </Text>
                </AutoLayoutFlow>
                <Button
                  variant="brand"
                  size="2xl"
                  depth
                  fullWidth
                  onClick={() => onSubmitCombo?.(legs, stake)}
                >
                  Place Combo
                </Button>
              </>
            )}
          </AutoLayoutFlow>
        </SmoothSurface>
      </AutoLayoutFlow>
    </Modal>
  );
}
