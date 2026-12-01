import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  BellIcon,
  FlameIcon,
  GraphIcon,
  HomeIcon,
  PlusIcon,
  PulseIcon,
  SearchIcon,
} from '@primer/octicons-react';
import {
  Breadcrumb,
  CondensedEventHeader,
  Footer,
  GamedayTicker,
  MobileBottomNav,
  Navbar,
  SidebarNav,
  SpreadPicker,
} from '../components/Navigation/Navigation';
import { Button, IconButton } from '../components/Button/Button';
import { SearchPopover } from '../components/Overlays/Overlays';
import { SmoothSurface } from '../components/SmoothSurface/SmoothSurface';
import { Text } from '../components/Typography/Typography';

const meta: Meta = {
  title: 'Navigation/Shell & Navigation',
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj;

const CATEGORIES = [
  { id: 'for-you', label: 'For You' },
  { id: 'live', label: 'Live', live: true },
  { id: 'sports', label: 'Sports', badge: 'GAMEDAY' },
  { id: 'politics', label: 'Politics' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'economics', label: 'Economics' },
  { id: 'finance', label: 'Finance' },
];

function NavbarDemo() {
  const [cat, setCat] = useState('politics');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <div className="pk-story-stack">
      <div className="pk-story-section-head">
        <Text variant="heading-2-strong">Navbar &amp; CategoryNav</Text>
        <Text variant="body-3-regular" color="secondary">
          Gliding indicator tabs, live search popover, and nested Odds/Theme menu.
        </Text>
      </div>

      <Navbar
        categories={CATEGORIES}
        activeCategory={cat}
        onSelectCategory={setCat}
        searchValue={query}
        onSearchChange={(val) => {
          setQuery(val);
          setSearchOpen(true);
        }}
        onSearchFocus={() => setSearchOpen(true)}
        onSearchBlur={() => setSearchOpen(false)}
        searchPopover={
          <SearchPopover
            open={searchOpen}
            query={query}
            onSelectResult={() => setSearchOpen(false)}
            onSeeAll={() => setSearchOpen(false)}
            results={[
              {
                id: 'shutdown',
                title: 'Government Shutdown in 2026?',
                subtitle: 'Politics · $2.4M Vol',
                probabilityPercent: 35,
                avatarFallback: 'GS',
                avatarColor: 'var(--pk-color-brand-subtle)',
              },
              {
                id: 'btc-5m',
                title: 'Bitcoin Up or Down 5m',
                subtitle: 'Crypto · Live',
                probabilityPercent: 54,
                avatarFallback: 'BTC',
                avatarColor: 'var(--pk-color-chart-crypto)',
              },
            ]}
          />
        }
      />
    </div>
  );
}

export const HeaderNavbar: Story = {
  name: 'Navbar & CategoryNav',
  render: () => <NavbarDemo />,
};

function SidebarAndBreadcrumbDemo() {
  const [active, setActive] = useState('fed');

  return (
    <div className="pk-story-stack">
      <div className="pk-story-section-head">
        <Text variant="heading-2-strong">Breadcrumb &amp; SidebarNav</Text>
        <Text variant="body-3-regular" color="secondary">
          60% continuous-corner sidebar hierarchy with expand/collapse trees and event breadcrumbs.
        </Text>
      </div>

      <Breadcrumb
        items={[
          { label: 'Markets', onClick: () => setActive('all') },
          { label: 'Trending', onClick: () => setActive('trending') },
          { label: 'Federal Reserve' },
        ]}
      />

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <SidebarNav
          activeId={active}
          onSelect={setActive}
          items={[
            {
              id: 'trending',
              label: 'Trending',
              icon: FlameIcon,
              children: [
                { id: 'fed', label: 'Federal Reserve' },
                { id: 'shutdown', label: 'Shutdown Odds' },
              ],
            },
            {
              id: 'crypto',
              label: 'Crypto',
              icon: PulseIcon,
              children: [
                { id: 'btc', label: 'Bitcoin 5m' },
                { id: 'eth', label: 'Ethereum' },
              ],
            },
            { id: 'markets', label: 'All Volume', icon: GraphIcon },
          ]}
        />
      </SmoothSurface>
    </div>
  );
}

export const SidebarAndBreadcrumb: Story = {
  name: 'Breadcrumb & SidebarNav',
  render: () => <SidebarAndBreadcrumbDemo />,
};

function GamedayAndSpreadDemo() {
  const [gameId, setGameId] = useState('sea-sf');
  const [spread, setSpread] = useState(-3.5);

  return (
    <div className="pk-story-stack">
      <div className="pk-story-section-head">
        <Text variant="heading-2-strong">GamedayTicker &amp; SpreadPicker</Text>
        <Text variant="body-3-regular" color="secondary">
          Horizontal matchup strip and NFL point-spread line stepper.
        </Text>
      </div>

      <GamedayTicker
        activeId={gameId}
        onSelect={setGameId}
        games={[
          {
            id: 'sea-sf',
            timeLabel: 'Q3 · 08:42',
            awayAbbr: 'SEA',
            awayPct: 58,
            awayColor: 'var(--pk-color-chart-3)',
            homeAbbr: 'SF',
            homePct: 42,
            homeColor: 'var(--pk-color-buttons-critical)',
          },
          {
            id: 'kc-buf',
            timeLabel: 'Tonight · 8:20 PM',
            awayAbbr: 'KC',
            awayPct: 51,
            awayColor: 'var(--pk-color-buttons-critical)',
            homeAbbr: 'BUF',
            homePct: 49,
            homeColor: 'var(--pk-color-brand-500)',
          },
          {
            id: 'bos-lal',
            timeLabel: 'Q2 · 04:15',
            awayAbbr: 'BOS',
            awayPct: 62,
            awayColor: 'var(--pk-color-green-600)',
            homeAbbr: 'LAL',
            homePct: 38,
            homeColor: 'var(--pk-color-chart-2)',
          },
        ]}
      />

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <Text variant="body-3-strong">Point Spread Line</Text>
        <SpreadPicker
          lines={[-6.5, -5.5, -4.5, -3.5, -2.5, -1.5]}
          value={spread}
          onChange={setSpread}
        />
      </SmoothSurface>
    </div>
  );
}

export const GamedayAndSpread: Story = {
  name: 'GamedayTicker & SpreadPicker',
  render: () => <GamedayAndSpreadDemo />,
};

function HeaderMobileAndFooterDemo() {
  const [condensed, setCondensed] = useState(false);
  const [bookmarked, setBookmarked] = useState(true);
  const [mobileTab, setMobileTab] = useState('home');
  const [liveCount, setLiveCount] = useState(12);
  const [navVariant, setNavVariant] = useState<'floating' | 'docked'>('floating');

  return (
    <div className="pk-story-stack">
      <div className="pk-story-section-head">
        <Text variant="heading-2-strong">CondensedEventHeader, MobileBottomNav &amp; Footer</Text>
        <Text variant="body-3-regular" color="secondary">
          Scroll-condensing market header with Octicon actions, Apple-style mobile dock with
          NumberFlow badges, and footer shell.
        </Text>
      </div>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-surface)"
        clipClassName="pk-fnd-card"
      >
        <div className="pk-story-row">
          <Button variant="outline" size="sm" onClick={() => setCondensed((c) => !c)}>
            {condensed ? 'Expand Header' : 'Condense Header'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setLiveCount((n) => n + 1)}>
            Increment Badge ({liveCount})
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setNavVariant((v) => (v === 'floating' ? 'docked' : 'floating'))}
          >
            Dock Mode: {navVariant}
          </Button>
        </div>

        <CondensedEventHeader
          title={
            condensed ? 'Shutdown 2026 — Condensed' : 'US Government Shutdown Before Oct 2026?'
          }
          categoryLabel="POLITICS"
          volumeLabel="$2,418,920 Vol."
          thumbnailFallback="US"
          thumbnailBg="var(--pk-color-brand-subtle)"
          condensed={condensed}
          bookmarked={bookmarked}
          onToggleBookmark={() => setBookmarked((b) => !b)}
          onCopyLink={() => {}}
          onEmbedCode={() => {}}
          onShare={() => {}}
        />
      </SmoothSurface>

      <div style={{ maxInlineSize: 'var(--pk-drawer-width)' }}>
        <MobileBottomNav
          variant={navVariant}
          activeId={mobileTab}
          onSelect={setMobileTab}
          trailingVisual={
            <IconButton
              icon={PlusIcon}
              variant="brand"
              size="md"
              pill
              aria-label="Quick trade"
              onClick={() => setLiveCount((n) => n + 1)}
            />
          }
          items={[
            { id: 'home', label: 'Home', icon: HomeIcon },
            { id: 'search', label: 'Search', icon: SearchIcon },
            { id: 'live', label: 'Live', icon: PulseIcon, badge: liveCount },
            { id: 'alerts', label: 'Alerts', icon: BellIcon, showLiveDot: true },
          ]}
        />
      </div>

      <Footer
        columns={[
          {
            heading: 'MARKETS',
            links: [
              { label: 'Politics', href: '#politics' },
              { label: 'Crypto', href: '#crypto' },
              { label: 'Sports', href: '#sports' },
              { label: 'Economics', href: '#econ' },
            ],
          },
          {
            heading: 'PLATFORM',
            links: [
              { label: 'API Docs', href: '#api' },
              { label: 'Market Integrity', href: '#integrity' },
              { label: 'Fee Schedule', href: '#fees' },
            ],
          },
          {
            heading: 'RESOURCES',
            links: [
              { label: 'FAQ', href: '#faq' },
              { label: 'Rules', href: '#rules' },
              { label: 'Support', href: '#support' },
            ],
          },
        ]}
      />
    </div>
  );
}

export const EventHeaderMobileFooter: Story = {
  name: 'CondensedHeader, MobileNav & Footer',
  render: () => <HeaderMobileAndFooterDemo />,
};
