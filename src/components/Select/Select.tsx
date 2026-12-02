import React, { createContext, useCallback, useContext, useId, useRef, useState } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@primer/octicons-react';
import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';
import { cn } from '../../utils/cn';
import { allowsMotion, settledSpringEasing } from '../../utils/spring';
import { Button, type ButtonSize, type ButtonVariant } from '../Button/Button';
import { DynamicText } from '../DynamicContent/DynamicText';
import { Icon, renderVisualSlot, type OcticonProps, type VisualSlot } from '../Icon/Icon';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import { Text } from '../Typography/Typography';
import {
  AnchoredOverlay,
  type FloatingAlign,
  type FloatingPlacement,
  type FloatingWidthMode,
} from './FloatingOverlay';
import './Select.css';

function handleListKeyNavigation(e: React.KeyboardEvent, listEl: HTMLElement | null) {
  if (!listEl) return;
  const items = [
    ...listEl.querySelectorAll<HTMLElement>(
      '[role="option"]:not(:disabled), [role="menuitem"]:not(:disabled), [role="menuitemradio"]:not(:disabled), [role="menuitemcheckbox"]:not(:disabled)',
    ),
  ];
  if (items.length === 0) return;

  const currentIdx = items.indexOf(document.activeElement as HTMLElement);
  let nextIdx: number | null = null;
  if (e.key === 'ArrowDown') {
    nextIdx = currentIdx < 0 ? 0 : (currentIdx + 1) % items.length;
  } else if (e.key === 'ArrowUp') {
    nextIdx = currentIdx <= 0 ? items.length - 1 : currentIdx - 1;
  } else if (e.key === 'Home') {
    nextIdx = 0;
  } else if (e.key === 'End') {
    nextIdx = items.length - 1;
  }

  if (nextIdx !== null) {
    e.preventDefault();
    items[nextIdx]?.focus();
  }
}

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  /** Legacy Octicon shorthand; prefer `leadingVisual`. */
  icon?: React.ComponentType<OcticonProps>;
  /** Custom node or Octicon rendered before the option label. */
  leadingVisual?: VisualSlot;
  /** Custom node or Octicon rendered after the label (badge, shortcut, price, etc.). */
  trailingVisual?: VisualSlot;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  /** Trigger presentation style. @default 'inline' */
  variant?: 'inline' | 'field' | 'outline' | 'ghost';
  /** Trigger height scale for boxed variants (`sm` | `md` | `lg`). @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** Horizontal menu alignment relative to trigger. Defaults to `'end'` for inline, `'start'` for boxed triggers. */
  align?: FloatingAlign;
  /** Vertical placement preference (auto-flips on viewport collision). @default 'bottom' */
  placement?: FloatingPlacement;
  /** Stretches menu to at least the trigger width. Defaults to `true` for boxed variants. */
  matchTriggerWidth?: boolean;
  /** Optional custom placeholder when no matching option exists. */
  placeholder?: string;
  /** Optional leading visual inside trigger button. */
  leadingVisual?: VisualSlot;
  /** Optional trailing visual rendered before the chevron inside trigger button. */
  trailingVisual?: VisualSlot;
  /** Custom active value renderer inside trigger button. */
  renderValue?: (option: SelectOption | undefined) => React.ReactNode;
  disabled?: boolean;
  id?: string;
  ariaLabel?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  className?: string;
}

export function Select({
  options,
  value,
  onChange,
  variant = 'inline',
  size = 'md',
  align,
  placement = 'bottom',
  matchTriggerWidth,
  placeholder = 'Select…',
  leadingVisual,
  trailingVisual,
  renderValue,
  disabled = false,
  id,
  ariaLabel = 'Select option',
  'aria-labelledby': labelledBy,
  'aria-describedby': describedBy,
  className,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const activeOption = options.find((o) => o.value === value);
  const resolvedAlign: FloatingAlign = align ?? (variant === 'inline' ? 'end' : 'start');
  const resolvedMatchTrigger = matchTriggerWidth ?? variant !== 'inline';
  const widthMode: FloatingWidthMode = resolvedMatchTrigger ? 'trigger' : 'menu';
  const hasOptionLeading = options.some((o) => Boolean(o.leadingVisual ?? o.icon));
  const triggerLeading = leadingVisual ?? activeOption?.leadingVisual ?? activeOption?.icon;

  return (
    <AutoLayoutFlow
      ref={anchorRef}
      className={cn('pk-select-root', variant !== 'inline' && 'pk-select-root--block', className)}
    >
      {variant === 'inline' ? (
        <AutoLayoutFlow
          as="button"
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={ariaLabel}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          id={id}
          onClick={() => !disabled && setOpen((o) => !o)}
          className="pk-select-inline-trigger"
        >
          {renderVisualSlot(triggerLeading, 'xs', 'pk-menu-item__icon')}
          <AutoLayoutFlow as="span" className="pk-select-trigger__label">
            {renderValue ? (
              renderValue(activeOption)
            ) : (
              <Text variant="body-3-strong">{activeOption?.label ?? placeholder}</Text>
            )}
          </AutoLayoutFlow>
          {renderVisualSlot(trailingVisual, 'xs', 'pk-menu-item__icon')}
          <Icon
            icon={ChevronDownIcon}
            size="sm"
            className="pk-select-chevron"
            style={open ? { transform: 'rotate(180deg)' } : undefined}
          />
        </AutoLayoutFlow>
      ) : (
        <SmoothSurface
          as="button"
          type="button"
          disabled={disabled}
          radius="sm"
          border={variant !== 'ghost'}
          borderColor={open ? 'var(--pk-color-brand-500)' : 'var(--pk-color-border)'}
          background={variant === 'ghost' ? 'transparent' : 'var(--pk-color-surface)'}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={ariaLabel}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          id={id}
          onClick={() => !disabled && setOpen((o) => !o)}
          className={cn(
            'pk-select-box-trigger',
            `pk-select-box-trigger--${size}`,
            `pk-select-box-trigger--${variant}`,
          )}
        >
          <AutoLayoutFlow as="span" className="pk-select-box-trigger__inner">
            <AutoLayoutFlow as="span" className="pk-select-box-trigger__lead">
              {renderVisualSlot(triggerLeading, 'sm', 'pk-menu-item__icon')}
              <AutoLayoutFlow as="span" className="pk-select-trigger__label">
                {renderValue ? (
                  renderValue(activeOption)
                ) : (
                  <Text variant="body-3-strong" color={activeOption ? 'primary' : 'tertiary'}>
                    {activeOption?.label ?? placeholder}
                  </Text>
                )}
              </AutoLayoutFlow>
            </AutoLayoutFlow>
            <AutoLayoutFlow as="span" className="pk-select-box-trigger__trail">
              {renderVisualSlot(trailingVisual, 'xs', 'pk-menu-item__icon')}
              <Icon
                icon={ChevronDownIcon}
                size="sm"
                className="pk-select-chevron"
                style={open ? { transform: 'rotate(180deg)' } : undefined}
              />
            </AutoLayoutFlow>
          </AutoLayoutFlow>
        </SmoothSurface>
      )}

      <AnchoredOverlay
        id={menuId}
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={anchorRef}
        align={resolvedAlign}
        placement={placement}
        widthMode={widthMode}
      >
        <AutoLayoutFlow
          ref={listRef}
          role="listbox"
          tabIndex={-1}
          aria-label={ariaLabel}
          onKeyDown={(e) => handleListKeyNavigation(e, listRef.current)}
          className="pk-menu-list"
        >
          {options.map((opt) => {
            const selected = opt.value === value;
            const visual = opt.leadingVisual ?? opt.icon;
            return (
              <SmoothSurface
                key={opt.value}
                as="button"
                type="button"
                radius="sm"
                background="transparent"
                role="option"
                aria-selected={selected}
                disabled={opt.disabled}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className="pk-menu-item"
                clipClassName="pk-menu-item__clip"
              >
                <AutoLayoutFlow as="span" className="pk-menu-item__lead">
                  {(visual || hasOptionLeading) && (
                    <AutoLayoutFlow
                      as="span"
                      className="pk-menu-item__visual-slot"
                      aria-hidden={!visual || undefined}
                    >
                      {renderVisualSlot(visual, 'sm', 'pk-menu-item__icon')}
                    </AutoLayoutFlow>
                  )}
                  <AutoLayoutFlow as="span" className="pk-menu-item__text">
                    <Text variant={selected ? 'body-3-strong' : 'body-3-regular'}>{opt.label}</Text>
                    {opt.description && (
                      <Text variant="caption-1-regular" color="tertiary">
                        {opt.description}
                      </Text>
                    )}
                  </AutoLayoutFlow>
                </AutoLayoutFlow>
                <AutoLayoutFlow as="span" className="pk-menu-item__trail">
                  {renderVisualSlot(opt.trailingVisual, 'xs', 'pk-menu-item__trailing-visual')}
                  <AutoLayoutFlow as="span" className="pk-menu-item__check-slot" aria-hidden="true">
                    {selected && (
                      <Icon
                        icon={CheckIcon}
                        size="sm"
                        style={{ color: 'var(--pk-color-brand-500)' }}
                      />
                    )}
                  </AutoLayoutFlow>
                </AutoLayoutFlow>
              </SmoothSurface>
            );
          })}
        </AutoLayoutFlow>
      </AnchoredOverlay>
    </AutoLayoutFlow>
  );
}

export interface DropdownMenuItem {
  id: string;
  label: string;
  description?: string;
  /** Legacy Octicon shorthand; prefer `leadingVisual`. */
  icon?: React.ComponentType<OcticonProps>;
  /** Custom node or Octicon rendered at start of row. */
  leadingVisual?: VisualSlot;
  /** Custom node or Octicon rendered before chevron/checkmark at end of row. */
  trailingVisual?: VisualSlot;
  checked?: boolean;
  disabled?: boolean;
  variant?: 'default' | 'danger';
  href?: string;
  onSelect?: () => void;
  children?: DropdownMenuItem[];
  type?: 'item' | 'separator';
}

export interface DropdownMenuProps {
  trigger: (props: {
    open: boolean;
    onClick: () => void;
    'aria-expanded': boolean;
    'aria-haspopup': 'menu';
  }) => React.ReactNode;
  items: DropdownMenuItem[];
  align?: FloatingAlign;
  placement?: FloatingPlacement;
  widthMode?: FloatingWidthMode;
  ariaLabel?: string;
  className?: string;
}

export function DropdownMenu({
  trigger,
  items,
  align = 'end',
  placement = 'bottom',
  widthMode = 'menu',
  ariaLabel = 'Menu',
  className,
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [path, setPath] = useState<string[]>([]);
  const [slide, setSlide] = useState<{ previous: string[]; forward: boolean } | null>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const outgoingRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const animations = useRef<Animation[]>([]);

  const closeMenu = useCallback(() => {
    setOpen(false);
    setSlide(null);
  }, []);

  const navigate = (next: string[]) => {
    const active = listRef.current?.ownerDocument.activeElement;
    if (active instanceof HTMLElement && listRef.current?.contains(active)) active.blur();
    setSlide({ previous: path, forward: next.length > path.length });
    setPath(next);
  };

  useIsomorphicLayoutEffect(() => {
    const entering = listRef.current;
    const leaving = outgoingRef.current;
    const stage = stageRef.current;
    if (!slide || !entering || !leaving || !stage) {
      animations.current.forEach((animation) => animation.cancel());
      animations.current = [];
      return;
    }

    leaving.inert = true;
    entering.inert = false;
    const returnId = slide.forward ? undefined : slide.previous.at(-1);
    const rows = Array.from(
      entering.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled)'),
    );
    (
      rows.find((row) => row.dataset.menuItem === returnId && returnId !== undefined) ?? rows[0]
    )?.focus({ preventScroll: true });
    if (!allowsMotion(stage)) {
      setSlide(null);
      return;
    }

    const width = stage.clientWidth;
    const direction =
      (slide.forward ? 1 : -1) * (getComputedStyle(stage).direction === 'rtl' ? -1 : 1);
    const readOffset = (page: HTMLElement, fallback: number) => {
      const current = parseFloat(getComputedStyle(page).translate);
      return Number.isFinite(current) ? current : fallback;
    };
    const fromX = readOffset(leaving, 0);
    const enterX = readOffset(entering, direction * width);
    const oldHeight = animations.current.some(
      (animation) => animation.playState === 'running' || animation.playState === 'paused',
    )
      ? stage.getBoundingClientRect().height
      : leaving.offsetHeight;
    const newHeight = entering.offsetHeight;
    animations.current.forEach((animation) => animation.cancel());
    const timing = {
      duration: 300,
      easing: settledSpringEasing(stage),
      fill: 'backwards',
    } as const;
    const slideOut = leaving.animate(
      [{ translate: `${fromX}px` }, { translate: `${-direction * width}px` }],
      { ...timing, id: 'polyui-menu-slide-out' },
    );
    const slideIn = entering.animate([{ translate: `${enterX}px` }, { translate: '0px' }], {
      ...timing,
      id: 'polyui-menu-slide-in',
    });
    animations.current = [slideOut, slideIn];
    if (oldHeight !== newHeight) {
      animations.current.push(
        stage.animate([{ height: `${oldHeight}px` }, { height: `${newHeight}px` }], timing),
      );
    }
    slideIn.onfinish = () => setSlide((current) => (current === slide ? null : current));
  }, [slide]);

  useIsomorphicLayoutEffect(
    () => () => animations.current.forEach((animation) => animation.cancel()),
    [],
  );

  function getPage(route: string[]) {
    let visibleItems = items;
    let parent: DropdownMenuItem | undefined;
    for (const id of route) {
      const next = visibleItems.find((item) => item.id === id);
      if (!next?.children) break;
      parent = next;
      visibleItems = next.children;
    }
    return { visibleItems, parent };
  }

  const renderMenuItem = (item: DropdownMenuItem, hasLeading: boolean) => {
    if (item.type === 'separator') {
      return <hr key={item.id} className="pk-menu-separator" />;
    }
    const hasSub = Boolean(item.children?.length);
    const visual = item.leadingVisual ?? item.icon;
    const isDanger = item.variant === 'danger';

    return (
      <SmoothSurface
        key={item.id}
        as={item.href ? 'a' : 'button'}
        type={item.href ? undefined : 'button'}
        href={item.href}
        radius="sm"
        background="transparent"
        role={hasSub ? 'menuitem' : item.checked !== undefined ? 'menuitemradio' : 'menuitem'}
        aria-haspopup={hasSub ? 'menu' : undefined}
        data-menu-item={item.id}
        aria-checked={item.checked}
        disabled={!item.href ? item.disabled : undefined}
        data-danger={isDanger ? 'true' : undefined}
        className={cn('pk-menu-item', isDanger && 'pk-menu-item--danger')}
        clipClassName="pk-menu-item__clip"
        onClick={() => {
          if (item.disabled) return;
          if (hasSub) {
            navigate([...path, item.id]);
          } else {
            item.onSelect?.();
            closeMenu();
          }
        }}
      >
        <AutoLayoutFlow as="span" className="pk-menu-item__lead">
          {(visual || hasLeading) && (
            <AutoLayoutFlow
              as="span"
              className="pk-menu-item__visual-slot"
              aria-hidden={!visual || undefined}
            >
              {renderVisualSlot(visual, 'sm', 'pk-menu-item__icon')}
            </AutoLayoutFlow>
          )}
          <AutoLayoutFlow as="span" className="pk-menu-item__text">
            <Text variant={item.checked ? 'body-3-strong' : 'body-3-regular'}>{item.label}</Text>
            {item.description && (
              <Text variant="caption-1-regular" color="tertiary">
                {item.description}
              </Text>
            )}
          </AutoLayoutFlow>
        </AutoLayoutFlow>
        <AutoLayoutFlow as="span" className="pk-menu-item__trail">
          {renderVisualSlot(item.trailingVisual, 'xs', 'pk-menu-item__trailing-visual')}
          {hasSub && <Icon icon={ChevronRightIcon} size="sm" className="pk-menu-item__icon" />}
          {!hasSub && item.checked !== undefined && (
            <AutoLayoutFlow as="span" className="pk-menu-item__check-slot" aria-hidden="true">
              {item.checked && (
                <Icon icon={CheckIcon} size="sm" style={{ color: 'var(--pk-color-brand-500)' }} />
              )}
            </AutoLayoutFlow>
          )}
        </AutoLayoutFlow>
      </SmoothSurface>
    );
  };

  const renderPage = (route: string[], outgoing: boolean) => {
    const { visibleItems, parent } = getPage(route);
    const hasLeading = visibleItems.some((item) => Boolean(item.leadingVisual ?? item.icon));
    return (
      <AutoLayoutFlow
        key={JSON.stringify(route)}
        ref={outgoing ? outgoingRef : listRef}
        aria-hidden={outgoing || undefined}
        className={cn('pk-menu-list', 'pk-dropdown-page', outgoing && 'pk-dropdown-page--outgoing')}
      >
        {parent && (
          <>
            <SmoothSurface
              as="button"
              type="button"
              role="menuitem"
              radius="sm"
              background="transparent"
              className="pk-menu-item pk-menu-item--submenu-back"
              clipClassName="pk-menu-item__clip"
              aria-label={`Back from ${parent.label}`}
              onClick={() => navigate(path.slice(0, -1))}
            >
              <AutoLayoutFlow as="span" className="pk-menu-item__lead">
                <AutoLayoutFlow as="span" className="pk-menu-item__visual-slot">
                  <Icon icon={ChevronLeftIcon} size="sm" className="pk-menu-item__icon" />
                </AutoLayoutFlow>
                <Text variant="body-3-strong">{parent.label}</Text>
              </AutoLayoutFlow>
              <Text variant="caption-1-regular" color="tertiary">
                Back
              </Text>
            </SmoothSurface>
            <hr className="pk-menu-separator" />
          </>
        )}
        {visibleItems.map((item) => renderMenuItem(item, hasLeading))}
      </AutoLayoutFlow>
    );
  };

  return (
    <AutoLayoutFlow ref={anchorRef} className={cn('pk-select-root', className)}>
      {trigger({
        open,
        onClick: () => {
          if (open) closeMenu();
          else {
            setPath([]);
            setOpen(true);
          }
        },
        'aria-expanded': open,
        'aria-haspopup': 'menu',
      })}

      <AnchoredOverlay
        open={open}
        onClose={closeMenu}
        anchorRef={anchorRef}
        align={align}
        placement={placement}
        widthMode={widthMode}
      >
        <div
          ref={stageRef}
          role="menu"
          tabIndex={-1}
          aria-label={ariaLabel}
          onKeyDown={(e) => {
            const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
            if (
              (e.key === 'Escape' || e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) &&
              path.length
            ) {
              e.preventDefault();
              e.stopPropagation();
              navigate(path.slice(0, -1));
              return;
            }
            if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight') && e.target instanceof HTMLElement) {
              const id = e.target.closest<HTMLElement>('[data-menu-item][aria-haspopup]')?.dataset
                .menuItem;
              if (id !== undefined) {
                e.preventDefault();
                navigate([...path, id]);
                return;
              }
            }
            handleListKeyNavigation(e, listRef.current);
          }}
          className="pk-dropdown-stage"
        >
          {slide && renderPage(slide.previous, true)}
          {renderPage(path, false)}
        </div>
      </AnchoredOverlay>
    </AutoLayoutFlow>
  );
}

/* ============================================================================
   Primer-Style Compound ActionMenu & ActionList
   ============================================================================ */

interface ActionMenuContextValue {
  open: boolean;
  setOpen: (next: boolean) => void;
  close: () => void;
  anchorRef: React.RefObject<HTMLDivElement | null>;
  menuId: string;
}

const ActionMenuContext = createContext<ActionMenuContextValue | null>(null);

export interface ActionMenuProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

function ActionMenuRoot({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
  className,
}: ActionMenuProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = controlledOpen ?? uncontrolledOpen;
  const anchorRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange],
  );

  const close = useCallback(() => setOpen(false), [setOpen]);

  return (
    <ActionMenuContext.Provider value={{ open, setOpen, close, anchorRef, menuId }}>
      <AutoLayoutFlow ref={anchorRef} className={cn('pk-select-root', className)}>
        {children}
      </AutoLayoutFlow>
    </ActionMenuContext.Provider>
  );
}

export interface ActionMenuButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leadingVisual?: VisualSlot;
  trailingVisual?: VisualSlot;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
}

function ActionMenuButton({
  variant = 'outline',
  size = 'md',
  leadingVisual,
  trailingVisual,
  disabled,
  children,
  className,
}: ActionMenuButtonProps) {
  const ctx = useContext(ActionMenuContext);
  if (!ctx) {
    throw new Error('ActionMenu.Button must be used inside <ActionMenu>');
  }

  return (
    <Button
      variant={variant}
      size={size}
      disabled={disabled}
      leadingVisual={leadingVisual}
      trailingVisual={
        trailingVisual ?? (
          <Icon
            icon={ChevronDownIcon}
            size="sm"
            className="pk-select-chevron"
            style={ctx.open ? { transform: 'rotate(180deg)' } : undefined}
          />
        )
      }
      aria-haspopup="menu"
      aria-expanded={ctx.open}
      aria-controls={ctx.menuId}
      onClick={() => ctx.setOpen(!ctx.open)}
      className={className}
    >
      {children}
    </Button>
  );
}

function ActionMenuAnchor({ children }: { children: React.ReactElement }) {
  const ctx = useContext(ActionMenuContext);
  if (!ctx) {
    throw new Error('ActionMenu.Anchor must be used inside <ActionMenu>');
  }

  return React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
    'aria-haspopup': 'menu',
    'aria-expanded': ctx.open,
    'aria-controls': ctx.menuId,
    onClick: (e: React.MouseEvent) => {
      const existing = (children.props as { onClick?: (ev: React.MouseEvent) => void })?.onClick;
      existing?.(e);
      ctx.setOpen(!ctx.open);
    },
  });
}

export interface ActionMenuOverlayProps {
  align?: FloatingAlign;
  placement?: FloatingPlacement;
  width?: FloatingWidthMode;
  children: React.ReactNode;
  className?: string;
}

function ActionMenuOverlay({
  align = 'start',
  placement = 'bottom',
  width = 'menu',
  children,
  className,
}: ActionMenuOverlayProps) {
  const ctx = useContext(ActionMenuContext);
  if (!ctx) {
    throw new Error('ActionMenu.Overlay must be used inside <ActionMenu>');
  }

  return (
    <AnchoredOverlay
      id={ctx.menuId}
      open={ctx.open}
      onClose={ctx.close}
      anchorRef={ctx.anchorRef}
      align={align}
      placement={placement}
      widthMode={width}
      className={className}
    >
      {children}
    </AnchoredOverlay>
  );
}

export const ActionMenu = Object.assign(ActionMenuRoot, {
  Button: ActionMenuButton,
  Anchor: ActionMenuAnchor,
  Overlay: ActionMenuOverlay,
});

interface ActionListContextValue {
  selectionVariant?: 'single' | 'multiple';
  closeMenu?: () => void;
}

const ActionListContext = createContext<ActionListContextValue>({});

export interface ActionListProps {
  selectionVariant?: 'single' | 'multiple';
  ariaLabel?: string;
  children: React.ReactNode;
  className?: string;
}

function ActionListRoot({
  selectionVariant,
  ariaLabel = 'Actions',
  children,
  className,
}: ActionListProps) {
  const menuCtx = useContext(ActionMenuContext);
  const listRef = useRef<HTMLDivElement>(null);

  return (
    <ActionListContext.Provider value={{ selectionVariant, closeMenu: menuCtx?.close }}>
      <AutoLayoutFlow
        ref={listRef}
        role={menuCtx ? 'menu' : 'list'}
        aria-label={ariaLabel}
        onKeyDown={(e) => handleListKeyNavigation(e, listRef.current)}
        className={cn('pk-menu-list', className)}
      >
        {children}
      </AutoLayoutFlow>
    </ActionListContext.Provider>
  );
}

export interface ActionListItemProps {
  onSelect?: () => void;
  /** Pass a boolean for a selectable item. Omit it for a command. */
  selected?: boolean;
  disabled?: boolean;
  variant?: 'default' | 'danger';
  leadingVisual?: VisualSlot;
  trailingVisual?: VisualSlot;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

function ActionListItem({
  onSelect,
  selected,
  disabled = false,
  variant = 'default',
  leadingVisual,
  trailingVisual,
  description,
  children,
  className,
}: ActionListItemProps) {
  const { selectionVariant, closeMenu } = useContext(ActionListContext);
  const selectable = selected !== undefined;
  const role = !selectable
    ? 'menuitem'
    : selectionVariant === 'single'
      ? 'menuitemradio'
      : 'menuitemcheckbox';

  return (
    <SmoothSurface
      as="button"
      type="button"
      radius="sm"
      background="transparent"
      role={role}
      aria-checked={selected}
      disabled={disabled}
      onClick={() => {
        if (disabled) return;
        onSelect?.();
        if (!selectable || selectionVariant !== 'multiple') {
          closeMenu?.();
        }
      }}
      className={cn('pk-menu-item', variant === 'danger' && 'pk-menu-item--danger', className)}
      clipClassName="pk-menu-item__clip"
    >
      <AutoLayoutFlow as="span" className="pk-menu-item__lead">
        {leadingVisual && (
          <AutoLayoutFlow as="span" className="pk-menu-item__visual-slot">
            {renderVisualSlot(leadingVisual, 'sm', 'pk-menu-item__icon')}
          </AutoLayoutFlow>
        )}
        <AutoLayoutFlow as="span" className="pk-menu-item__text">
          <Text variant={selected ? 'body-3-strong' : 'body-3-regular'}>{children}</Text>
          {description && (
            <Text variant="caption-1-regular" color="tertiary">
              {description}
            </Text>
          )}
        </AutoLayoutFlow>
      </AutoLayoutFlow>
      <AutoLayoutFlow as="span" className="pk-menu-item__trail">
        {renderVisualSlot(trailingVisual, 'xs', 'pk-menu-item__trailing-visual')}
        {selectable && (
          <AutoLayoutFlow as="span" className="pk-menu-item__check-slot" aria-hidden="true">
            {selected && (
              <Icon icon={CheckIcon} size="sm" style={{ color: 'var(--pk-color-brand-500)' }} />
            )}
          </AutoLayoutFlow>
        )}
      </AutoLayoutFlow>
    </SmoothSurface>
  );
}

export interface ActionListLinkItemProps extends Omit<ActionListItemProps, 'onSelect'> {
  href: string;
  target?: string;
  rel?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}

function ActionListLinkItem({
  href,
  target,
  rel,
  leadingVisual,
  trailingVisual,
  description,
  variant = 'default',
  children,
  onClick,
  className,
}: ActionListLinkItemProps) {
  const { closeMenu } = useContext(ActionListContext);

  return (
    <SmoothSurface
      as="a"
      href={href}
      target={target}
      rel={rel}
      radius="sm"
      background="transparent"
      role="menuitem"
      onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        closeMenu?.();
      }}
      className={cn('pk-menu-item', variant === 'danger' && 'pk-menu-item--danger', className)}
      clipClassName="pk-menu-item__clip"
    >
      <AutoLayoutFlow as="span" className="pk-menu-item__lead">
        {leadingVisual && (
          <AutoLayoutFlow as="span" className="pk-menu-item__visual-slot">
            {renderVisualSlot(leadingVisual, 'sm', 'pk-menu-item__icon')}
          </AutoLayoutFlow>
        )}
        <AutoLayoutFlow as="span" className="pk-menu-item__text">
          <Text variant="body-3-regular">{children}</Text>
          {description && (
            <Text variant="caption-1-regular" color="tertiary">
              {description}
            </Text>
          )}
        </AutoLayoutFlow>
      </AutoLayoutFlow>
      {trailingVisual && (
        <AutoLayoutFlow as="span" className="pk-menu-item__trail">
          {renderVisualSlot(trailingVisual, 'xs', 'pk-menu-item__trailing-visual')}
        </AutoLayoutFlow>
      )}
    </SmoothSurface>
  );
}

function ActionListGroup({
  title,
  children,
  selectionVariant,
}: {
  title?: React.ReactNode;
  children: React.ReactNode;
  /** Optional selection behavior for this group inside a mixed action list. */
  selectionVariant?: 'single' | 'multiple';
}) {
  const parent = useContext(ActionListContext);
  return (
    <AutoLayoutFlow role="group" className="pk-menu-group">
      {title && (
        <div className="pk-menu-group__heading">
          <Text variant="caption-1-regular" color="tertiary">
            <DynamicText>{title}</DynamicText>
          </Text>
        </div>
      )}
      <ActionListContext.Provider
        value={{
          selectionVariant: selectionVariant ?? parent.selectionVariant,
          closeMenu: parent.closeMenu,
        }}
      >
        {children}
      </ActionListContext.Provider>
    </AutoLayoutFlow>
  );
}

function ActionListDivider() {
  return <hr className="pk-menu-separator" />;
}

export const ActionList = Object.assign(ActionListRoot, {
  Item: ActionListItem,
  LinkItem: ActionListLinkItem,
  Group: ActionListGroup,
  Divider: ActionListDivider,
});
