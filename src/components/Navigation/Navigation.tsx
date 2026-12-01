import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  BookmarkFillIcon,
  BookmarkIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CodeIcon,
  CopyIcon,
  DeviceMobileIcon,
  GearIcon,
  MoonIcon,
  QuestionIcon,
  ShareIcon,
  ShieldCheckIcon,
  SlidersIcon,
  SunIcon,
  ThreeBarsIcon,
} from '@primer/octicons-react';
import { usePolyTheme } from '../../providers/PolyThemeProvider';
import { cn } from '../../utils/cn';
import { Avatar, AvatarStack } from '../Avatar/Avatar';
import { Badge, CounterLabel } from '../Badge/Badge';
import { Button, IconButton } from '../Button/Button';
import { Icon, renderVisualSlot, type OcticonProps, type VisualSlot } from '../Icon/Icon';
import { SearchInput } from '../Input/Input';
import { DropdownMenu, type DropdownMenuItem } from '../Select/Select';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import { Text } from '../Typography/Typography';
import './Navigation.css';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function BrandLogo({ className }: { className?: string }) {
  return (
    <span className={cn('pk-brand', className)}>
      <svg
        className="pk-brand__mark"
        viewBox="0 0 24 24"
        fill="none"
        role="img"
        aria-label="Polymarket"
      >
        <path
          d="M5 4.2L19 8.4V15.6L5 19.8V4.2ZM7.2 7.2V16.8L16.4 14.1V9.9L7.2 7.2ZM15.2 12L8.8 10.1V13.9L15.2 12Z"
          fill="currentColor"
        />
      </svg>
      <span className="pk-brand__wordmark">Polymarket</span>
    </span>
  );
}

export interface CategoryNavItem {
  id: string;
  label: string;
  live?: boolean;
  badge?: string;
}

export interface CategoryNavProps {
  items: CategoryNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  className?: string;
}

export function CategoryNav({ items, activeId, onSelect, className }: CategoryNavProps) {
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const navRef = useRef<HTMLElement>(null);
  const [glide, setGlide] = useState({ x: 0, w: 0 });

  const update = useCallback(() => {
    const el = itemRefs.current[activeId];
    if (!el) return;
    setGlide({ x: el.offsetLeft, w: el.offsetWidth });
  }, [activeId]);

  useIsoLayoutEffect(() => {
    update();
    if (typeof ResizeObserver === 'undefined' || !navRef.current) return;
    const ro = new ResizeObserver(update);
    ro.observe(navRef.current);
    return () => ro.disconnect();
  }, [update, items]);

  return (
    <nav ref={navRef} aria-label="Categories" className={cn('pk-catnav', className)}>
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            ref={(el) => {
              itemRefs.current[item.id] = el;
            }}
            type="button"
            aria-current={active ? 'page' : undefined}
            data-live={item.live ? 'true' : undefined}
            onClick={() => onSelect(item.id)}
            className="pk-catnav__item"
          >
            {item.live && <span className="pk-live-dot" aria-hidden="true" />}
            <Text variant="body-3-strong">{item.label}</Text>
            {item.badge && (
              <Badge variant="brand" size="xs">
                {item.badge}
              </Badge>
            )}
          </button>
        );
      })}
      <span
        className="pk-catnav__glide"
        aria-hidden="true"
        style={{
          ['--pk-cat-x' as string]: `${glide.x}px`,
          ['--pk-cat-w' as string]: `${glide.w}px`,
        }}
      />
    </nav>
  );
}

export interface NavbarProps {
  categories: CategoryNavItem[];
  activeCategory: string;
  onSelectCategory: (id: string) => void;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  onSearchFocus?: () => void;
  /** Called when focus leaves the search input and its results. */
  onSearchBlur?: () => void;
  searchPopover?: React.ReactNode;
  onLoginClick?: () => void;
  onSignUpClick?: () => void;
  extraMenuItems?: DropdownMenuItem[];
  className?: string;
}

export function Navbar({
  categories,
  activeCategory,
  onSelectCategory,
  searchValue = '',
  onSearchChange,
  onSearchFocus,
  onSearchBlur,
  searchPopover,
  onLoginClick,
  onSignUpClick,
  extraMenuItems = [],
  className,
}: NavbarProps) {
  const { theme, setTheme, oddsFormat, setOddsFormat } = usePolyTheme();
  const [searchDismissed, setSearchDismissed] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scope = searchRef.current;
    if (!scope) return;
    const keepFocusUntilClick = (event: MouseEvent) => {
      // WebKit does not always focus a clicked button. Avoid dismissing its results before click.
      if (
        event.button === 0 &&
        scope.contains(scope.ownerDocument.activeElement) &&
        event.target instanceof Element &&
        event.target.closest('button, a[href]')
      )
        event.preventDefault();
    };
    scope.addEventListener('mousedown', keepFocusUntilClick);
    return () => scope.removeEventListener('mousedown', keepFocusUntilClick);
  }, []);
  const dismissSearch = () => {
    setSearchDismissed(true);
    onSearchBlur?.();
  };

  const menuItems: DropdownMenuItem[] = [
    {
      id: 'odds-format',
      label: 'Odds format',
      icon: SlidersIcon,
      children: [
        {
          id: 'fmt-pct',
          label: 'Percent (65%)',
          checked: oddsFormat === 'percentage',
          onSelect: () => setOddsFormat('percentage'),
        },
        {
          id: 'fmt-price',
          label: 'Price (65¢)',
          checked: oddsFormat === 'price',
          onSelect: () => setOddsFormat('price'),
        },
        {
          id: 'fmt-dec',
          label: 'Decimal (1.54)',
          checked: oddsFormat === 'decimal',
          onSelect: () => setOddsFormat('decimal'),
        },
      ],
    },
    {
      id: 'theme',
      label: 'Theme',
      icon: theme === 'dark' ? MoonIcon : SunIcon,
      children: [
        {
          id: 'theme-light',
          label: 'Light',
          icon: SunIcon,
          checked: theme === 'light',
          onSelect: () => setTheme('light'),
        },
        {
          id: 'theme-dark',
          label: 'Dark',
          icon: MoonIcon,
          checked: theme === 'dark',
          onSelect: () => setTheme('dark'),
        },
        {
          id: 'theme-system',
          label: 'System',
          icon: GearIcon,
          checked: theme === 'system',
          onSelect: () => setTheme('system'),
        },
      ],
    },
    { id: 'sep-1', label: '', type: 'separator' },
    { id: 'faq', label: 'FAQ / Help', icon: QuestionIcon },
    { id: 'safety', label: 'Trust & Safety Hub', icon: ShieldCheckIcon },
    { id: 'api', label: 'Trading API', icon: CodeIcon },
    ...extraMenuItems,
  ];

  return (
    <header className={cn('pk-navbar', className)}>
      <div className="pk-navbar__inner">
        <div className="pk-navbar__top">
          <div className="pk-navbar__left">
            <a
              href="#home"
              aria-label="Polymarket Home"
              onClick={(e) => {
                e.preventDefault();
                onSelectCategory(categories[0]?.id ?? 'for-you');
              }}
              style={{ textDecoration: 'none' }}
            >
              <BrandLogo />
            </a>
            <div
              ref={searchRef}
              className="pk-navbar__search-wrap"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) dismissSearch();
              }}
            >
              <SearchInput
                value={searchValue}
                onChange={(v) => onSearchChange?.(v)}
                onFocus={() => {
                  setSearchDismissed(false);
                  onSearchFocus?.();
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') event.currentTarget.blur();
                }}
                placeholder="Search"
                aria-label="Search markets"
              />
              {!searchDismissed && searchPopover}
            </div>
          </div>

          <div className="pk-navbar__actions">
            <Button variant="ghost" size="lg" onClick={onLoginClick}>
              Log In
            </Button>
            <Button variant="brand" size="lg" pill onClick={onSignUpClick}>
              Sign Up
            </Button>
            <DropdownMenu
              ariaLabel="Navigation menu"
              items={menuItems}
              trigger={({ onClick, ...aria }) => (
                <IconButton
                  icon={ThreeBarsIcon}
                  variant="ghost"
                  size="lg"
                  aria-label="Open menu"
                  onClick={onClick}
                  {...aria}
                />
              )}
            />
          </div>
        </div>

        <CategoryNav items={categories} activeId={activeCategory} onSelect={onSelectCategory} />
      </div>
    </header>
  );
}

export interface BreadcrumbItem {
  label: React.ReactNode;
  leadingVisual?: VisualSlot;
  trailingVisual?: VisualSlot;
  href?: string;
  onClick?: () => void;
}

export function Breadcrumb({
  items,
  separator = '·',
  className,
}: {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  className?: string;
}) {
  return (
    <nav aria-label="Event categories" className={cn('pk-breadcrumb', className)}>
      <ol className="pk-breadcrumb__list">
        {items.map((item, idx) => (
          <li key={idx} className="pk-breadcrumb__item">
            {idx > 0 && <span aria-hidden="true">{separator}</span>}
            {item.href || item.onClick ? (
              <a
                href={item.href ?? '#'}
                onClick={(e) => {
                  if (item.onClick) {
                    e.preventDefault();
                    item.onClick();
                  }
                }}
                className="pk-breadcrumb__link"
              >
                {renderVisualSlot(item.leadingVisual, 'xs')}
                <Text variant="body-3-strong">{item.label}</Text>
                {renderVisualSlot(item.trailingVisual, 'xs')}
              </a>
            ) : (
              <span
                style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--pk-space-1)' }}
              >
                {renderVisualSlot(item.leadingVisual, 'xs')}
                <Text variant="body-3-strong" color="tertiary">
                  {item.label}
                </Text>
                {renderVisualSlot(item.trailingVisual, 'xs')}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export interface SidebarNode {
  id: string;
  label: React.ReactNode;
  icon?: React.ComponentType<OcticonProps>;
  leadingVisual?: VisualSlot;
  trailingVisual?: VisualSlot;
  count?: number | string;
  children?: SidebarNode[];
}

export interface SidebarNavProps {
  allLabel?: string;
  sectionLabel?: string;
  items: SidebarNode[];
  activeId: string;
  onSelect: (id: string) => void;
  className?: string;
}

function SidebarTreePanel({
  id,
  isOpen,
  children,
}: {
  id: string;
  isOpen: boolean;
  children: React.ReactNode;
}) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number>(0);

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const measure = () => {
      const h = el.scrollHeight;
      if (h > 0) setMeasuredHeight(h);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [children, isOpen]);

  return (
    <div
      id={id}
      data-open={isOpen ? 'true' : 'false'}
      aria-hidden={!isOpen}
      className="pk-sidebar__panel"
      style={
        measuredHeight > 0
          ? { ['--pk-sidebar-panel-height' as string]: `${measuredHeight}px` }
          : undefined
      }
    >
      <div ref={innerRef} className="pk-sidebar__children">
        {children}
      </div>
    </div>
  );
}

export function SidebarNav({
  allLabel = 'All',
  sectionLabel = 'Explore',
  items,
  activeId,
  onSelect,
  className,
}: SidebarNavProps) {
  const treeId = useId();
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const node of items) {
      if (node.id === activeId || node.children?.some((c) => c.id === activeId)) {
        initial[node.id] = true;
      }
    }
    return initial;
  });

  useEffect(() => {
    const parent = items.find((n) => n.children?.some((c) => c.id === activeId));
    if (parent?.children?.length) {
      setExpanded((prev) => (prev[parent.id] ? prev : { ...prev, [parent.id]: true }));
    }
  }, [activeId, items]);

  return (
    <nav aria-label="Category sidebar" className={cn('pk-sidebar', className)}>
      <SmoothSurface
        radius="sm"
        background={activeId === 'all' ? 'var(--pk-color-grouped)' : 'transparent'}
        data-active={activeId === 'all' ? 'true' : undefined}
        className="pk-sidebar__row"
        clipClassName="pk-sidebar__row-clip"
      >
        <button
          type="button"
          aria-current={activeId === 'all' ? 'page' : undefined}
          onClick={() => onSelect('all')}
          className="pk-sidebar__btn"
        >
          <Text variant="body-3-strong">{allLabel}</Text>
        </button>
      </SmoothSurface>

      <Text variant="caption-1-regular" className="pk-sidebar__section-label">
        {sectionLabel}
      </Text>

      {items.map((node) => {
        const hasChildren = Boolean(node.children?.length);
        const isOpen = expanded[node.id] ?? false;
        const active = activeId === node.id;
        const panelId = `${treeId}-${node.id}`;

        return (
          <div key={node.id}>
            <SmoothSurface
              radius="sm"
              background={active ? 'var(--pk-color-grouped)' : 'transparent'}
              data-active={active ? 'true' : undefined}
              className="pk-sidebar__row"
              clipClassName="pk-sidebar__row-clip"
            >
              <button
                type="button"
                aria-current={active ? 'page' : undefined}
                aria-expanded={hasChildren ? isOpen : undefined}
                aria-controls={hasChildren ? panelId : undefined}
                onClick={() => {
                  if (hasChildren) setExpanded((prev) => ({ ...prev, [node.id]: !prev[node.id] }));
                  onSelect(node.id);
                }}
                className="pk-sidebar__btn"
              >
                {renderVisualSlot(node.leadingVisual ?? node.icon, 'md')}
                <Text variant={active ? 'body-3-strong' : 'body-3-regular'} truncate>
                  {node.label}
                </Text>
                {(node.count !== undefined || node.trailingVisual) && (
                  <span
                    style={{
                      marginInlineStart: 'auto',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 'var(--pk-space-1)',
                    }}
                  >
                    {node.count !== undefined && (
                      <CounterLabel
                        count={node.count}
                        variant={active ? 'primary' : 'secondary'}
                        size="xs"
                      />
                    )}
                    {renderVisualSlot(node.trailingVisual, 'xs')}
                  </span>
                )}
                {hasChildren && (
                  <span aria-hidden="true" className="pk-sidebar__expand">
                    <span className="pk-sidebar__chevron" data-open={isOpen ? 'true' : 'false'}>
                      <Icon icon={ChevronDownIcon} size="sm" />
                    </span>
                  </span>
                )}
              </button>
            </SmoothSurface>

            {hasChildren && (
              <SidebarTreePanel id={panelId} isOpen={isOpen}>
                {node.children!.map((child) => {
                  const childActive = activeId === child.id;
                  return (
                    <SmoothSurface
                      key={child.id}
                      radius="sm"
                      background={childActive ? 'var(--pk-color-grouped)' : 'transparent'}
                      data-active={childActive ? 'true' : undefined}
                      className="pk-sidebar__row"
                      clipClassName="pk-sidebar__row-clip"
                    >
                      <button
                        type="button"
                        aria-current={childActive ? 'page' : undefined}
                        tabIndex={isOpen ? undefined : -1}
                        onClick={() => onSelect(child.id)}
                        className="pk-sidebar__btn"
                      >
                        {child.icon && <Icon icon={child.icon} size="sm" />}
                        <Text variant={childActive ? 'body-3-strong' : 'body-3-regular'} truncate>
                          {child.label}
                        </Text>
                      </button>
                    </SmoothSurface>
                  );
                })}
              </SidebarTreePanel>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export interface GamedayGame {
  id: string;
  timeLabel: string;
  awayAbbr: string;
  awayPct: number;
  awayColor: string;
  homeAbbr: string;
  homePct: number;
  homeColor: string;
}

export interface GamedayTickerProps {
  games: GamedayGame[];
  activeId: string;
  onSelect: (id: string) => void;
  onGamedayClick?: () => void;
  className?: string;
}

export function GamedayTicker({
  games,
  activeId,
  onSelect,
  onGamedayClick,
  className,
}: GamedayTickerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const nudge = (dir: number) => {
    scrollRef.current?.scrollBy({ left: dir * 180, behavior: 'smooth' });
  };

  return (
    <div className={cn('pk-gameday', className)}>
      <SmoothSurface
        as="button"
        type="button"
        radius="sm"
        border
        borderColor="var(--pk-color-border)"
        background="var(--pk-color-elevated)"
        onClick={onGamedayClick}
        className="pk-game-card"
      >
        <div className="pk-game-card__inner">
          <AvatarStack
            size="xs"
            items={[
              { alt: 'NFL', fallback: 'N', bgColor: 'var(--pk-color-brand-500)' },
              { alt: 'NBA', fallback: 'B', bgColor: 'var(--pk-color-red-500)' },
              { alt: 'CFB', fallback: 'C', bgColor: 'var(--pk-color-green-600)' },
            ]}
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text variant="caption-1-condensed" color="primary">
              GAMEDAY™
            </Text>
            <Icon icon={ChevronDownIcon} size="xs" />
          </div>
        </div>
      </SmoothSurface>

      <IconButton
        icon={ChevronLeftIcon}
        variant="ghost"
        size="sm"
        aria-label="Scroll games left"
        onClick={() => nudge(-1)}
      />

      <div ref={scrollRef} className="pk-gameday__scroll">
        {games.map((g) => {
          const active = g.id === activeId;
          return (
            <SmoothSurface
              key={g.id}
              as="button"
              type="button"
              radius="sm"
              border
              borderColor={active ? g.homeColor : 'var(--pk-color-border)'}
              background="var(--pk-color-elevated)"
              onClick={() => onSelect(g.id)}
              aria-pressed={active}
              className="pk-game-card"
            >
              <div className="pk-game-card__inner">
                <Text variant="caption-2-regular" color="tertiary" truncate>
                  {g.timeLabel}
                </Text>
                <div className="pk-game-card__team">
                  <span className="pk-game-card__team-id">
                    <Avatar
                      alt={g.awayAbbr}
                      fallback={g.awayAbbr.slice(0, 2)}
                      size="xs"
                      shape="circle"
                      bgColor={g.awayColor}
                      textColor="var(--pk-color-fixed-white)"
                    />
                    <Text variant="body-4-strong" color="primary">
                      {g.awayAbbr}
                    </Text>
                  </span>
                  <Text variant="body-4-strong" color="brand" tabular>
                    {g.awayPct}%
                  </Text>
                </div>
                <div className="pk-game-card__team">
                  <span className="pk-game-card__team-id">
                    <Avatar
                      alt={g.homeAbbr}
                      fallback={g.homeAbbr.slice(0, 2)}
                      size="xs"
                      shape="circle"
                      bgColor={g.homeColor}
                      textColor="var(--pk-color-fixed-white)"
                    />
                    <Text variant="body-4-strong" color="primary">
                      {g.homeAbbr}
                    </Text>
                  </span>
                  <Text variant="body-4-strong" color="red" tabular>
                    {g.homePct}%
                  </Text>
                </div>
              </div>
            </SmoothSurface>
          );
        })}
      </div>

      <IconButton
        icon={ChevronRightIcon}
        variant="ghost"
        size="sm"
        aria-label="Scroll games right"
        onClick={() => nudge(1)}
      />
    </div>
  );
}

export interface SpreadPickerProps {
  lines: number[];
  value: number;
  onChange: (line: number) => void;
  className?: string;
}

export function SpreadPicker({ lines, value, onChange, className }: SpreadPickerProps) {
  const idx = Math.max(0, lines.indexOf(value));
  return (
    <div
      className={cn('pk-spread-picker', className)}
      role="group"
      aria-label="Spread line selector"
    >
      <IconButton
        icon={ChevronLeftIcon}
        variant="ghost"
        size="sm"
        aria-label="Previous spread line"
        disabled={idx <= 0}
        onClick={() => onChange(lines[Math.max(0, idx - 1)])}
      />
      {lines.map((line) => (
        <button
          key={line}
          type="button"
          aria-pressed={line === value}
          onClick={() => onChange(line)}
          className="pk-spread-picker__item"
        >
          <Text variant={line === value ? 'body-3-strong' : 'body-4-regular'} tabular>
            {line}
          </Text>
        </button>
      ))}
      <IconButton
        icon={ChevronRightIcon}
        variant="ghost"
        size="sm"
        aria-label="Next spread line"
        disabled={idx >= lines.length - 1}
        onClick={() => onChange(lines[Math.min(lines.length - 1, idx + 1)])}
      />
    </div>
  );
}

export interface FooterColumn {
  heading: string;
  links: Array<{ label: string; href: string }>;
}

export interface FooterProps {
  columns: FooterColumn[];
  tagline?: string;
  copyright?: string;
  disclaimer?: string;
  className?: string;
}

export function Footer({
  columns,
  tagline = "The World's Largest Prediction Market™",
  copyright = 'PM US Tech © 2026',
  disclaimer = 'Event contracts involve risk of loss. Trade responsibly.',
  className,
}: FooterProps) {
  return (
    <footer className={cn('pk-footer', className)}>
      <div className="pk-footer__inner">
        <div className="pk-footer__grid">
          <div className="pk-footer__col">
            <BrandLogo />
            <Text variant="body-3-regular" color="secondary">
              {tagline}
            </Text>
            <Text variant="caption-1-condensed" color="tertiary">
              GET THE APP
            </Text>
            <div className="pk-footer__apps">
              <Button variant="primary" size="md" leadingIcon={DeviceMobileIcon}>
                App Store
              </Button>
              <Button variant="outline" size="md" leadingIcon={DeviceMobileIcon}>
                Google Play
              </Button>
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.heading} className="pk-footer__col">
              <Text variant="caption-1-condensed" color="tertiary">
                {col.heading}
              </Text>
              <ul className="pk-footer__links">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="pk-footer__link">
                      <Text variant="body-3-regular">{link.label}</Text>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pk-footer__legal">
          <div className="pk-footer__legal-row">
            <Text variant="caption-1-regular" color="tertiary">
              {copyright}
            </Text>
            <Text variant="caption-1-regular" color="tertiary">
              Terms · Privacy · Regulatory Disclosures
            </Text>
          </div>
          <Text variant="caption-2-regular" color="tertiary" wrap="pretty">
            {disclaimer}
          </Text>
        </div>
      </div>
    </footer>
  );
}

export interface MobileBottomNavItem {
  id: string;
  label: React.ReactNode;
  icon?: React.ComponentType<OcticonProps>;
  /** Optional custom Octicon or node shown only when active. */
  activeIcon?: VisualSlot;
  /** Custom leading visual slot replacing default icon. */
  leadingVisual?: VisualSlot;
  /** Custom trailing visual slot next to label. */
  trailingVisual?: VisualSlot;
  /** Numeric or text notification badge (numeric counts roll via NumberFlow). */
  badge?: number | string;
  badgeVariant?: 'brand' | 'critical' | 'primary' | 'secondary';
  /** Shows a pulsing red live dot beside the icon. */
  showLiveDot?: boolean;
  disabled?: boolean;
}

export interface MobileBottomNavProps {
  items: MobileBottomNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  /** Floating concentric pill dock or full-bleed docked mobile bar. @default 'floating' */
  variant?: 'floating' | 'docked';
  /** Toggles label visibility for icon-compact navigation. @default true */
  showLabels?: boolean;
  /** Custom visual or quick-action slot placed at the start of the dock. */
  leadingVisual?: React.ReactNode;
  /** Custom visual or quick-action slot placed at the end of the dock (e.g. Quick Trade CTA). */
  trailingVisual?: React.ReactNode;
  className?: string;
}

export function MobileBottomNav({
  items,
  activeId,
  onSelect,
  variant = 'floating',
  showLabels = true,
  leadingVisual,
  trailingVisual,
  className,
}: MobileBottomNavProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});
  const [indicator, setIndicator] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  }>({
    x: 0,
    y: 0,
    w: 0,
    h: 0,
  });

  const measureIndicator = useCallback(() => {
    const el = itemRefs.current[activeId];
    if (!el) return;
    setIndicator({
      x: el.offsetLeft,
      y: el.offsetTop,
      w: el.offsetWidth,
      h: el.offsetHeight,
    });
  }, [activeId]);

  useIsoLayoutEffect(() => {
    measureIndicator();
    if (typeof ResizeObserver === 'undefined' || !listRef.current) return;
    const ro = new ResizeObserver(measureIndicator);
    ro.observe(listRef.current);
    return () => ro.disconnect();
  }, [measureIndicator, items, variant, showLabels]);

  const isDocked = variant === 'docked';

  return (
    <SmoothSurface
      as="nav"
      aria-label="Mobile navigation"
      radius={isDocked ? 'no' : 'xl'}
      border={!isDocked}
      shadow={isDocked ? 'none' : 'middle'}
      background="var(--pk-color-elevated)"
      className={cn('pk-mobile-nav', isDocked && 'pk-mobile-nav--docked', className)}
    >
      <div className="pk-mobile-nav__frame">
        {leadingVisual && <div className="pk-mobile-nav__side-slot">{leadingVisual}</div>}
        <div ref={listRef} className="pk-mobile-nav__list">
          {indicator.w > 0 && (
            <SmoothSurface
              radius="lg"
              background="var(--pk-color-brand-subtle)"
              className="pk-mobile-nav__indicator"
              aria-hidden="true"
              style={{
                ['--pk-mnav-x' as string]: `${indicator.x}px`,
                ['--pk-mnav-y' as string]: `${indicator.y}px`,
                ['--pk-mnav-w' as string]: `${indicator.w}px`,
                ['--pk-mnav-h' as string]: `${indicator.h}px`,
              }}
            />
          )}
          {items.map((item) => {
            const active = item.id === activeId;
            const visualSlot =
              active && item.activeIcon !== undefined
                ? item.activeIcon
                : (item.leadingVisual ?? item.icon);

            return (
              <SmoothSurface
                key={item.id}
                ref={(el: HTMLElement | null) => {
                  itemRefs.current[item.id] = el;
                }}
                as="button"
                type="button"
                disabled={item.disabled}
                radius="lg"
                background="transparent"
                aria-current={active ? 'page' : undefined}
                onClick={() => !item.disabled && onSelect(item.id)}
                className={cn('pk-mobile-nav__item', active && 'pk-mobile-nav__item--active')}
                clipClassName="pk-mobile-nav__item-clip"
              >
                <span className="pk-mobile-nav__icon-frame">
                  <span className="pk-mobile-nav__icon-wrap">
                    {renderVisualSlot(visualSlot, 'md', 'pk-mobile-nav__icon')}
                  </span>
                  {item.badge !== undefined && (
                    <span className="pk-mobile-nav__badge">
                      <CounterLabel
                        count={item.badge}
                        variant={item.badgeVariant ?? 'brand'}
                        size="xs"
                      />
                    </span>
                  )}
                  {item.badge === undefined && item.showLiveDot && (
                    <span className="pk-mobile-nav__live-dot pk-live-dot" aria-hidden="true" />
                  )}
                </span>
                {showLabels && (
                  <span className="pk-mobile-nav__label-row">
                    <Text
                      variant={active ? 'body-4-strong' : 'caption-2-regular'}
                      className="pk-mobile-nav__label"
                    >
                      {item.label}
                    </Text>
                    {renderVisualSlot(item.trailingVisual, '2xs')}
                  </span>
                )}
              </SmoothSurface>
            );
          })}
        </div>
        {trailingVisual && <div className="pk-mobile-nav__side-slot">{trailingVisual}</div>}
      </div>
    </SmoothSurface>
  );
}

export interface CondensedEventHeaderProps {
  title: string;
  thumbnailSrc?: string;
  thumbnailFallback?: string;
  thumbnailBg?: string;
  categoryLabel?: string;
  volumeLabel?: string;
  condensed?: boolean;
  bookmarked?: boolean;
  onToggleBookmark?: () => void;
  onCopyLink?: () => void;
  onEmbedCode?: () => void;
  onShare?: () => void;
  extraActions?: React.ReactNode;
  className?: string;
}

export function CondensedEventHeader({
  title,
  thumbnailSrc,
  thumbnailFallback,
  thumbnailBg,
  categoryLabel,
  volumeLabel,
  condensed = false,
  bookmarked = false,
  onToggleBookmark,
  onCopyLink,
  onEmbedCode,
  onShare,
  extraActions,
  className,
}: CondensedEventHeaderProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    setCopied(true);
    onCopyLink?.();
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <header
      data-condensed={condensed ? 'true' : undefined}
      style={{ ['--pk-condense' as string]: condensed ? 1 : 0 }}
      className={cn('pk-event-header', className)}
    >
      <div className="pk-event-header__main">
        <Avatar
          src={thumbnailSrc}
          alt={title}
          fallback={thumbnailFallback}
          bgColor={thumbnailBg}
          size={condensed ? 'md' : 'xl'}
          shape="square"
          className="pk-event-header__thumb"
        />
        <div className="pk-event-header__meta">
          {(categoryLabel || volumeLabel) && !condensed && (
            <div className="pk-event-header__tags">
              {categoryLabel && (
                <Text variant="caption-1-condensed" color="secondary">
                  {categoryLabel}
                </Text>
              )}
              {volumeLabel && (
                <Text variant="caption-1-regular" color="tertiary" tabular>
                  {volumeLabel}
                </Text>
              )}
            </div>
          )}
          <Text
            variant={condensed ? 'heading-3-strong' : 'heading-2-strong'}
            color="primary"
            className="pk-event-header__title"
          >
            {title}
          </Text>
        </div>
      </div>

      <div className="pk-event-header__actions">
        {extraActions}
        {onToggleBookmark && (
          <IconButton
            icon={bookmarked ? BookmarkFillIcon : BookmarkIcon}
            variant="ghost"
            size="sm"
            aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark market'}
            aria-pressed={bookmarked}
            onClick={onToggleBookmark}
          />
        )}
        <IconButton
          icon={copied ? CheckIcon : CopyIcon}
          variant="ghost"
          size="sm"
          aria-label={copied ? 'Copied link' : 'Copy link'}
          onClick={handleCopy}
        />
        {onEmbedCode && (
          <IconButton
            icon={CodeIcon}
            variant="ghost"
            size="sm"
            aria-label="Embed market"
            onClick={onEmbedCode}
          />
        )}
        {onShare && (
          <IconButton
            icon={ShareIcon}
            variant="ghost"
            size="sm"
            aria-label="Share market"
            onClick={onShare}
          />
        )}
      </div>
    </header>
  );
}
