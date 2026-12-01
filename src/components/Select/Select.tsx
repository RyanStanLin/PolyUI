import React, {
  createContext,
  useCallback,
  useContext,
  useId,
  useRef,
  useState,
} from 'react';
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@primer/octicons-react';
import { cn } from '../../utils/cn';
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

function handleListKeyNavigation(
  e: React.KeyboardEvent,
  listEl: HTMLElement | null,
) {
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
  ariaLabel?: string;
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
  ariaLabel = 'Select option',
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
    <div
      ref={anchorRef}
      className={cn(
        'pk-select-root',
        variant !== 'inline' && 'pk-select-root--block',
        className,
      )}
    >
      {variant === 'inline' ? (
        <button
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={ariaLabel}
          onClick={() => !disabled && setOpen((o) => !o)}
          className="pk-select-inline-trigger"
        >
          {renderVisualSlot(triggerLeading, 'xs', 'pk-menu-item__icon')}
          <span className="pk-select-trigger__label">
            {renderValue ? (
              renderValue(activeOption)
            ) : (
              <Text variant="body-3-strong">{activeOption?.label ?? placeholder}</Text>
            )}
          </span>
          {renderVisualSlot(trailingVisual, 'xs', 'pk-menu-item__icon')}
          <Icon
            icon={ChevronDownIcon}
            size="sm"
            className="pk-select-chevron"
            style={open ? { transform: 'rotate(180deg)' } : undefined}
          />
        </button>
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
          onClick={() => !disabled && setOpen((o) => !o)}
          className={cn(
            'pk-select-box-trigger',
            `pk-select-box-trigger--${size}`,
            `pk-select-box-trigger--${variant}`,
          )}
        >
          <span className="pk-select-box-trigger__inner">
            <span className="pk-select-box-trigger__lead">
              {renderVisualSlot(triggerLeading, 'sm', 'pk-menu-item__icon')}
              <span className="pk-select-trigger__label">
                {renderValue ? (
                  renderValue(activeOption)
                ) : (
                  <Text variant="body-3-strong" color={activeOption ? 'primary' : 'tertiary'}>
                    {activeOption?.label ?? placeholder}
                  </Text>
                )}
              </span>
            </span>
            <span className="pk-select-box-trigger__trail">
              {renderVisualSlot(trailingVisual, 'xs', 'pk-menu-item__icon')}
              <Icon
                icon={ChevronDownIcon}
                size="sm"
                className="pk-select-chevron"
                style={open ? { transform: 'rotate(180deg)' } : undefined}
              />
            </span>
          </span>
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
        <div
          ref={listRef}
          role="listbox"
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
                <span className="pk-menu-item__lead">
                  {(visual || hasOptionLeading) && (
                    <span className="pk-menu-item__visual-slot" aria-hidden={!visual || undefined}>
                      {renderVisualSlot(visual, 'sm', 'pk-menu-item__icon')}
                    </span>
                  )}
                  <span className="pk-menu-item__text">
                    <Text variant={selected ? 'body-3-strong' : 'body-3-regular'}>
                      {opt.label}
                    </Text>
                    {opt.description && (
                      <Text variant="caption-1-regular" color="tertiary">
                        {opt.description}
                      </Text>
                    )}
                  </span>
                </span>
                <span className="pk-menu-item__trail">
                  {renderVisualSlot(opt.trailingVisual, 'xs', 'pk-menu-item__trailing-visual')}
                  <span className="pk-menu-item__check-slot" aria-hidden="true">
                    {selected && (
                      <Icon
                        icon={CheckIcon}
                        size="sm"
                        style={{ color: 'var(--pk-color-brand-500)' }}
                      />
                    )}
                  </span>
                </span>
              </SmoothSurface>
            );
          })}
        </div>
      </AnchoredOverlay>
    </div>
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
  const [submenuId, setSubmenuId] = useState<string | null>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => {
    setOpen(false);
    setSubmenuId(null);
  }, []);

  const activeSubmenu = items.find((i) => i.id === submenuId);
  const visibleItems = activeSubmenu?.children ?? items;
  const hasLeading = visibleItems.some((i) => Boolean(i.leadingVisual ?? i.icon));

  const renderMenuItem = (item: DropdownMenuItem) => {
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
        role={
          hasSub
            ? 'menuitem'
            : item.checked !== undefined
              ? 'menuitemradio'
              : 'menuitem'
        }
        aria-haspopup={hasSub ? 'menu' : undefined}
        aria-checked={item.checked}
        disabled={!item.href ? item.disabled : undefined}
        data-danger={isDanger ? 'true' : undefined}
        className={cn('pk-menu-item', isDanger && 'pk-menu-item--danger')}
        clipClassName="pk-menu-item__clip"
        onClick={() => {
          if (item.disabled) return;
          if (hasSub) {
            setSubmenuId(item.id);
          } else {
            item.onSelect?.();
            closeMenu();
          }
        }}
      >
        <span className="pk-menu-item__lead">
          {(visual || hasLeading) && (
            <span className="pk-menu-item__visual-slot" aria-hidden={!visual || undefined}>
              {renderVisualSlot(visual, 'sm', 'pk-menu-item__icon')}
            </span>
          )}
          <span className="pk-menu-item__text">
            <Text variant={item.checked ? 'body-3-strong' : 'body-3-regular'}>
              {item.label}
            </Text>
            {item.description && (
              <Text variant="caption-1-regular" color="tertiary">
                {item.description}
              </Text>
            )}
          </span>
        </span>
        <span className="pk-menu-item__trail">
          {renderVisualSlot(item.trailingVisual, 'xs', 'pk-menu-item__trailing-visual')}
          {hasSub && (
            <Icon icon={ChevronRightIcon} size="sm" className="pk-menu-item__icon" />
          )}
          {!hasSub && item.checked !== undefined && (
            <span className="pk-menu-item__check-slot" aria-hidden="true">
              {item.checked && (
                <Icon
                  icon={CheckIcon}
                  size="sm"
                  style={{ color: 'var(--pk-color-brand-500)' }}
                />
              )}
            </span>
          )}
        </span>
      </SmoothSurface>
    );
  };

  return (
    <div ref={anchorRef} className={cn('pk-select-root', className)}>
      {trigger({
        open,
        onClick: () => {
          setSubmenuId(null);
          setOpen((o) => !o);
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
          ref={listRef}
          role="menu"
          aria-label={ariaLabel}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && submenuId) {
              e.stopPropagation();
              setSubmenuId(null);
              return;
            }
            handleListKeyNavigation(e, listRef.current);
          }}
          className="pk-menu-list"
        >
          {activeSubmenu?.children ? (
            <>
              <SmoothSurface
                as="button"
                type="button"
                role="menuitem"
                radius="sm"
                background="transparent"
                className="pk-menu-item pk-menu-item--submenu-back"
                clipClassName="pk-menu-item__clip"
                onClick={() => setSubmenuId(null)}
              >
                <span className="pk-menu-item__lead">
                  <span className="pk-menu-item__visual-slot">
                    <Icon icon={ChevronLeftIcon} size="sm" className="pk-menu-item__icon" />
                  </span>
                  <Text variant="body-3-strong">{activeSubmenu.label}</Text>
                </span>
                <Text variant="caption-1-regular" color="tertiary">
                  Back
                </Text>
              </SmoothSurface>
              <hr className="pk-menu-separator" />
              {activeSubmenu.children.map(renderMenuItem)}
            </>
          ) : (
            items.map(renderMenuItem)
          )}
        </div>
      </AnchoredOverlay>
    </div>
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
      <div ref={anchorRef} className={cn('pk-select-root', className)}>
        {children}
      </div>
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
      const existing = (children.props as { onClick?: (ev: React.MouseEvent) => void })
        ?.onClick;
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
    <ActionListContext.Provider
      value={{ selectionVariant, closeMenu: menuCtx?.close }}
    >
      <div
        ref={listRef}
        role={menuCtx ? 'menu' : 'list'}
        aria-label={ariaLabel}
        onKeyDown={(e) => handleListKeyNavigation(e, listRef.current)}
        className={cn('pk-menu-list', className)}
      >
        {children}
      </div>
    </ActionListContext.Provider>
  );
}

export interface ActionListItemProps {
  onSelect?: () => void;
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
  const role =
    selectionVariant === 'single'
      ? 'menuitemradio'
      : selectionVariant === 'multiple'
        ? 'menuitemcheckbox'
        : 'menuitem';

  return (
    <SmoothSurface
      as="button"
      type="button"
      radius="sm"
      background="transparent"
      role={role}
      aria-checked={selectionVariant ? Boolean(selected) : selected}
      disabled={disabled}
      onClick={() => {
        if (disabled) return;
        onSelect?.();
        if (selectionVariant !== 'multiple') {
          closeMenu?.();
        }
      }}
      className={cn(
        'pk-menu-item',
        variant === 'danger' && 'pk-menu-item--danger',
        className,
      )}
      clipClassName="pk-menu-item__clip"
    >
      <span className="pk-menu-item__lead">
        {leadingVisual && (
          <span className="pk-menu-item__visual-slot">
            {renderVisualSlot(leadingVisual, 'sm', 'pk-menu-item__icon')}
          </span>
        )}
        <span className="pk-menu-item__text">
          <Text variant={selected ? 'body-3-strong' : 'body-3-regular'}>
            {children}
          </Text>
          {description && (
            <Text variant="caption-1-regular" color="tertiary">
              {description}
            </Text>
          )}
        </span>
      </span>
      <span className="pk-menu-item__trail">
        {renderVisualSlot(trailingVisual, 'xs', 'pk-menu-item__trailing-visual')}
        {(selectionVariant || selected) && (
          <span className="pk-menu-item__check-slot" aria-hidden="true">
            {selected && (
              <Icon
                icon={CheckIcon}
                size="sm"
                style={{ color: 'var(--pk-color-brand-500)' }}
              />
            )}
          </span>
        )}
      </span>
    </SmoothSurface>
  );
}

export interface ActionListLinkItemProps
  extends Omit<ActionListItemProps, 'onSelect'> {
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
      className={cn(
        'pk-menu-item',
        variant === 'danger' && 'pk-menu-item--danger',
        className,
      )}
      clipClassName="pk-menu-item__clip"
    >
      <span className="pk-menu-item__lead">
        {leadingVisual && (
          <span className="pk-menu-item__visual-slot">
            {renderVisualSlot(leadingVisual, 'sm', 'pk-menu-item__icon')}
          </span>
        )}
        <span className="pk-menu-item__text">
          <Text variant="body-3-regular">{children}</Text>
          {description && (
            <Text variant="caption-1-regular" color="tertiary">
              {description}
            </Text>
          )}
        </span>
      </span>
      {trailingVisual && (
        <span className="pk-menu-item__trail">
          {renderVisualSlot(trailingVisual, 'xs', 'pk-menu-item__trailing-visual')}
        </span>
      )}
    </SmoothSurface>
  );
}

function ActionListGroup({
  title,
  children,
}: {
  title?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div role="group" className="pk-menu-group">
      {title && (
        <div className="pk-menu-group__heading">
          <Text variant="caption-1-regular" color="tertiary">
            <DynamicText>{title}</DynamicText>
          </Text>
        </div>
      )}
      {children}
    </div>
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
