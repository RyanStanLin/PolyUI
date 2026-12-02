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
  MobileBottomNav,
  Navbar,
  SidebarNav,
  SpreadPicker,
} from '../components/Navigation/Navigation';
import { Button, IconButton } from '../components/Button/Button';
import { TextInput } from '../components/Input/Input';
import { UnderlineNav } from '../components/Navigation/UnderlineNav';
import { SearchPopover } from '../components/Overlays/Overlays';
import { SmoothSurface } from '../components/SmoothSurface/SmoothSurface';
import { Text } from '../components/Typography/Typography';
import { AutoLayoutFlow } from '../components/AutoLayout/Flow';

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
  { id: 'sports', label: 'Sports' },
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
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">Navbar &amp; CategoryNav</Text>
        <Text variant="body-3-regular" color="secondary">
          The underline follows the active category, and its panel enters from the direction of
          travel.
        </Text>
      </AutoLayoutFlow>

      <Navbar
        categories={CATEGORIES}
        activeCategory={cat}
        onSelectCategory={setCat}
        renderCategoryPanel={(id) => (
          <SmoothSurface
            radius="xl"
            border
            background="var(--pk-color-elevated)"
            clipClassName="pk-fnd-card"
          >
            <Text as="h3" variant="heading-3-strong">
              {CATEGORIES.find((category) => category.id === id)?.label} markets
            </Text>
          </SmoothSurface>
        )}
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
    </AutoLayoutFlow>
  );
}

export const HeaderNavbar: Story = {
  name: 'Navbar & CategoryNav',
  render: () => <NavbarDemo />,
};

function UnderlineNavigationDemo() {
  const [activeId, setActiveId] = useState('profile');
  const items = [
    { id: 'profile', label: 'Profile' },
    { id: 'display', label: 'Display' },
    { id: 'privacy', label: 'Privacy' },
  ];
  return (
    <UnderlineNav
      items={items}
      activeId={activeId}
      onSelect={setActiveId}
      ariaLabel="Account sections"
      renderPanel={(id) => (
        <SmoothSurface
          radius="xl"
          border
          background="var(--pk-color-elevated)"
          clipClassName="pk-fnd-card"
        >
          {id === 'profile' ? (
            <TextInput aria-label="Display name" placeholder="Display name" />
          ) : (
            <Text as="h3" variant="heading-3-strong">
              {items.find((item) => item.id === id)?.label} preferences
            </Text>
          )}
        </SmoothSurface>
      )}
    />
  );
}

export const UnderlineNavigation: Story = {
  name: 'UnderlineNav',
  render: () => <UnderlineNavigationDemo />,
};

function SidebarAndBreadcrumbDemo() {
  const [active, setActive] = useState('fed');

  return (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">Breadcrumb &amp; SidebarNav</Text>
        <Text variant="body-3-regular" color="secondary">
          60% continuous-corner sidebar hierarchy with expand/collapse trees and event breadcrumbs.
        </Text>
      </AutoLayoutFlow>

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
    </AutoLayoutFlow>
  );
}

export const SidebarAndBreadcrumb: Story = {
  name: 'Breadcrumb & SidebarNav',
  render: () => <SidebarAndBreadcrumbDemo />,
};

function SpreadPickerDemo() {
  const [spread, setSpread] = useState(-3.5);

  return (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">SpreadPicker</Text>
        <Text variant="body-3-regular" color="secondary">
          Point-spread line stepper.
        </Text>
      </AutoLayoutFlow>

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
    </AutoLayoutFlow>
  );
}

export const SpreadPickerExample: Story = {
  name: 'SpreadPicker',
  render: () => <SpreadPickerDemo />,
};

function HeaderMobileAndFooterDemo() {
  const [condensed, setCondensed] = useState(false);
  const [bookmarked, setBookmarked] = useState(true);
  const [mobileTab, setMobileTab] = useState('home');
  const [liveCount, setLiveCount] = useState(12);
  const [navVariant, setNavVariant] = useState<'floating' | 'docked'>('floating');

  return (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">CondensedEventHeader, MobileBottomNav &amp; Footer</Text>
        <Text variant="body-3-regular" color="secondary">
          Scroll-condensing market header with Octicon actions, Apple-style mobile dock with
          NumberFlow badges, and footer shell.
        </Text>
      </AutoLayoutFlow>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-surface)"
        clipClassName="pk-fnd-card"
      >
        <AutoLayoutFlow className="pk-story-row">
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
        </AutoLayoutFlow>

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

      <AutoLayoutFlow display="block" style={{ maxInlineSize: 'var(--pk-drawer-width)' }}>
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
      </AutoLayoutFlow>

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
    </AutoLayoutFlow>
  );
}

export const EventHeaderMobileFooter: Story = {
  name: 'CondensedHeader, MobileNav & Footer',
  render: () => <HeaderMobileAndFooterDemo />,
};
