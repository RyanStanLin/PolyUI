import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { DeviceMobileIcon, FlameIcon, GraphIcon, PulseIcon } from '@primer/octicons-react';
import {
  Breadcrumb,
  CondensedEventHeader,
  Footer,
  GamedayTicker,
  Navbar,
  SidebarNav,
  SpreadPicker,
} from '../components/Navigation/Navigation';
import {
  MarketCard,
  MatchupScorebug,
  OutcomeRow,
  PredictionHubCard,
} from '../components/MarketCard/MarketCard';
import { LivePriceChart, PriceChart } from '../components/Charts/Charts';
import { OrderBook } from '../components/OrderBook/OrderBook';
import { TradeTicket, ChatPanel } from '../components/TradeTicket/TradeTicket';
import { Accordion, ResolutionTimeline } from '../components/Accordion/Accordion';
import { CapsuleFilterBar } from '../components/CapsuleFilterBar/CapsuleFilterBar';
import { PopularLeagues } from '../components/DataTable/DataTable';
import { AuthModal, ComboModal } from '../components/Overlays/Overlays';
import { SmoothSurface } from '../components/SmoothSurface/SmoothSurface';
import { Text } from '../components/Typography/Typography';
import './Templates.css';

const meta: Meta = {
  title: 'Templates/Polymarket US Pages',
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj;

const NAV_CATEGORIES = [
  { id: 'for-you', label: 'For You' },
  { id: 'live', label: 'Live', live: true },
  { id: 'sports', label: 'Sports', badge: 'GAMEDAY' },
  { id: 'politics', label: 'Politics' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'economics', label: 'Economics' },
];

const FOOTER_COLUMNS = [
  {
    heading: 'MARKETS',
    links: [
      { label: 'Politics', href: '#politics' },
      { label: 'Crypto', href: '#crypto' },
      { label: 'Sports', href: '#sports' },
    ],
  },
  {
    heading: 'PLATFORM',
    links: [
      { label: 'API Docs', href: '#api' },
      { label: 'Trust & Safety', href: '#safety' },
      { label: 'Fees', href: '#fees' },
    ],
  },
  {
    heading: 'SUPPORT',
    links: [
      { label: 'FAQ', href: '#faq' },
      { label: 'Rules', href: '#rules' },
      { label: 'Contact', href: '#contact' },
    ],
  },
];

function HomeHubTemplate() {
  const [cat, setCat] = useState('for-you');
  const [sidebarId, setSidebarId] = useState('all');
  const [pill, setPill] = useState('trending');
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <div className="pk-tpl-page">
      <Navbar
        categories={NAV_CATEGORIES}
        activeCategory={cat}
        onSelectCategory={setCat}
        onLoginClick={() => setAuthOpen(true)}
        onSignUpClick={() => setAuthOpen(true)}
      />

      <main className="pk-tpl-main pk-tpl-main--three-col">
        <SidebarNav
          activeId={sidebarId}
          onSelect={setSidebarId}
          items={[
            {
              id: 'trending',
              label: 'Trending',
              icon: FlameIcon,
              children: [
                { id: 'fed', label: 'Fed Rates' },
                { id: 'shutdown', label: 'Shutdown' },
              ],
            },
            { id: 'crypto', label: 'Crypto 5m', icon: PulseIcon },
            { id: 'volume', label: 'Top Volume', icon: GraphIcon },
          ]}
        />

        <section className="pk-tpl-col" aria-label="Featured markets">
          <CapsuleFilterBar
            value={pill}
            onChange={setPill}
            options={[
              { id: 'trending', label: 'Trending' },
              { id: 'politics', label: 'Politics', count: 14 },
              { id: 'crypto', label: 'Crypto', count: 12 },
              { id: 'sports', label: 'Sports', count: 22 },
            ]}
          />

          <MarketCard
            variant="hero"
            title="US Government Shutdown Before October 2026?"
            categoryLabel="POLITICS"
            subtitle="$2.4M Vol."
            thumbnailFallback="US"
            thumbnailBg="var(--pk-color-brand-subtle)"
            outcomes={[
              { id: 'oct-1', label: 'Before Oct 1', priceCents: 35 },
              { id: 'nov-15', label: 'Before Nov 15', priceCents: 58 },
              { id: 'dec-31', label: 'Before Dec 31', priceCents: 67 },
            ]}
            heroSeries={[
              {
                id: 'oct-1',
                label: 'Before Oct 1',
                color: 'var(--pk-color-chart-1)',
                currentValue: 35,
                points: [24, 27, 29, 31, 30, 34, 35],
              },
              {
                id: 'nov-15',
                label: 'Before Nov 15',
                color: 'var(--pk-color-chart-2)',
                currentValue: 58,
                points: [44, 48, 51, 54, 52, 56, 58],
              },
            ]}
            heroComments={[
              { user: 'capitol_desk', text: 'Senate draft vote scheduled next Tuesday.' },
            ]}
          />

          <div className="pk-tpl-cards-grid">
            <MarketCard
              variant="crypto-live"
              title="Bitcoin Up or Down 5m"
              liveText="Live"
              subtitle="Ends 03:45"
              thumbnailFallback="BTC"
              thumbnailBg="var(--pk-color-chart-crypto)"
              outcomes={[
                { id: 'up', label: 'Up', priceCents: 54, tone: 'yes', directionIcon: 'up' },
                { id: 'down', label: 'Down', priceCents: 46, tone: 'no', directionIcon: 'down' },
              ]}
            />
            <MarketCard
              variant="sports"
              title="Seahawks at 49ers"
              liveText="Q3 · 08:42"
              categoryLabel="NFL"
              marketCountLabel="18 markets"
              outcomes={[
                {
                  id: 'sea',
                  label: 'SEA',
                  priceCents: 58,
                  tone: 'team',
                  teamColor: 'var(--pk-color-chart-3)',
                  alwaysColored: true,
                  avatarColor: 'var(--pk-color-chart-3)',
                },
                {
                  id: 'sf',
                  label: 'SF',
                  priceCents: 42,
                  tone: 'team',
                  teamColor: 'var(--pk-color-buttons-critical)',
                  alwaysColored: true,
                  avatarColor: 'var(--pk-color-buttons-critical)',
                },
              ]}
            />
          </div>
        </section>

        <aside className="pk-tpl-sticky-rail">
          <PredictionHubCard
            icon={DeviceMobileIcon}
            badgeLabel="IOS APP"
            title="Trade on Mobile"
            description="Instant odds tracking and fast contract execution."
            ctaLabel="Download"
          />
          <PopularLeagues
            items={[
              {
                id: 'nfl',
                sport: 'Football',
                league: 'NFL',
                eventsCount: 16,
                color: 'var(--pk-color-brand-500)',
              },
              {
                id: 'nba',
                sport: 'Basketball',
                league: 'NBA',
                eventsCount: 11,
                color: 'var(--pk-color-buttons-critical)',
              },
            ]}
          />
        </aside>
      </main>

      <Footer columns={FOOTER_COLUMNS} />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onContinueEmail={() => setAuthOpen(false)}
        onContinueProvider={() => setAuthOpen(false)}
      />
    </div>
  );
}

export const HomeHub: Story = {
  name: '1. Home Hub (Desktop)',
  render: () => <HomeHubTemplate />,
};

function PoliticsDetailTemplate() {
  const [selectedSide, setSelectedSide] = useState<'yes' | 'no'>('yes');
  const [bookmarked, setBookmarked] = useState(false);
  const [comboOpen, setComboOpen] = useState(false);

  const steps = [
    { id: 'listed', title: 'Market Opened', subtitle: 'Jan 12', status: 'completed' as const },
    { id: 'vote', title: 'Appropriations Deadline', subtitle: 'Oct 1', status: 'active' as const },
    {
      id: 'payout',
      title: 'Final Resolution',
      subtitle: 'Upon official filing',
      status: 'upcoming' as const,
    },
  ];

  return (
    <div className="pk-tpl-page">
      <Navbar categories={NAV_CATEGORIES} activeCategory="politics" onSelectCategory={() => {}} />

      <main className="pk-tpl-main pk-tpl-main--event">
        <div className="pk-tpl-col">
          <Breadcrumb
            items={[
              { label: 'Markets', href: '#markets' },
              { label: 'Politics', href: '#politics' },
              { label: 'Government Shutdown' },
            ]}
          />

          <CondensedEventHeader
            title="US Government Shutdown Before Oct 2026?"
            categoryLabel="POLITICS"
            volumeLabel="$2,418,920 Vol."
            thumbnailFallback="US"
            thumbnailBg="var(--pk-color-brand-subtle)"
            bookmarked={bookmarked}
            onToggleBookmark={() => setBookmarked((b) => !b)}
            onCopyLink={() => {}}
            onEmbedCode={() => {}}
            onShare={() => {}}
          />

          <SmoothSurface
            radius="xl"
            border
            background="var(--pk-color-elevated)"
            clipClassName="pk-tpl-panel"
          >
            <PriceChart
              size="lg"
              closeDateLabel="Resolves Oct 1, 2026"
              xLabels={['Feb', 'Mar', 'Apr', 'May', 'Jun']}
              series={[
                {
                  id: 'oct',
                  label: 'Before Oct 1',
                  color: 'var(--pk-color-chart-1)',
                  currentValue: 35,
                  points: [22, 26, 29, 31, 35],
                },
                {
                  id: 'nov',
                  label: 'Before Nov 15',
                  color: 'var(--pk-color-chart-2)',
                  currentValue: 58,
                  points: [41, 45, 49, 53, 58],
                },
              ]}
            />
          </SmoothSurface>

          <SmoothSurface
            radius="xl"
            border
            background="var(--pk-color-elevated)"
            clipClassName="pk-tpl-panel"
          >
            <OutcomeRow
              title="Shutdown occurs by October 1, 2026"
              probabilityPercent={35}
              deltaPercent="+4%"
              deltaDirection="up"
              yesPriceCents={35}
              noPriceCents={65}
              selectedSide={selectedSide}
              onSelectSide={setSelectedSide}
              defaultExpanded
              orderBookAsks={[
                { priceCents: 37, shares: 3100, totalUsd: 1147 },
                { priceCents: 36, shares: 1850, totalUsd: 666 },
              ]}
              orderBookBids={[
                { priceCents: 35, shares: 2400, totalUsd: 840 },
                { priceCents: 34, shares: 5100, totalUsd: 1734 },
              ]}
            />
          </SmoothSurface>

          <Accordion
            items={[
              {
                id: 'rules',
                title: 'Market Rules',
                defaultOpen: true,
                content: (
                  <Text variant="body-3-regular" color="secondary">
                    Resolves Yes if official Office of Management and Budget guidance orders a
                    federal funding lapse.
                  </Text>
                ),
              },
              {
                id: 'timeline',
                title: 'Timeline & Payout',
                trailingAdornment: <ResolutionTimeline steps={steps} mode="inline" />,
                content: <ResolutionTimeline steps={steps} mode="vertical" />,
              },
            ]}
          />
        </div>

        <aside className="pk-tpl-sticky-rail">
          <TradeTicket
            variant="multi-outcome"
            eventTitle="US Government Shutdown 2026?"
            outcomeLabel="Before October 1"
            thumbnailFallback="US"
            thumbnailBg="var(--pk-color-brand-subtle)"
            side={selectedSide}
            onSideChange={setSelectedSide}
            yesPriceCents={35}
            noPriceCents={65}
            bidCents={34}
            askCents={35}
            showComboButton
            onBuildCombo={() => setComboOpen(true)}
            showTradeChatToggle
            chatCount={64}
          />
        </aside>
      </main>

      <ComboModal
        open={comboOpen}
        onClose={() => setComboOpen(false)}
        markets={[
          {
            id: 'shutdown',
            title: 'Shutdown by Oct 1',
            subtitle: 'Politics',
            category: 'live',
            options: [
              { id: 'yes', label: 'Yes', priceCents: 35 },
              { id: 'no', label: 'No', priceCents: 65 },
            ],
          },
        ]}
      />
    </div>
  );
}

export const PoliticsEventDetail: Story = {
  name: '2. Politics Event Detail (Government Shutdown)',
  render: () => <PoliticsDetailTemplate />,
};

function Crypto5mTemplate() {
  const [side, setSide] = useState<'yes' | 'no'>('yes');
  const [tf, setTf] = useState('Live');

  return (
    <div className="pk-tpl-page">
      <Navbar categories={NAV_CATEGORIES} activeCategory="crypto" onSelectCategory={() => {}} />

      <main className="pk-tpl-main pk-tpl-main--event">
        <div className="pk-tpl-col">
          <CondensedEventHeader
            title="Bitcoin Up or Down — 5m Live Interval"
            categoryLabel="CRYPTO · 5M"
            volumeLabel="$914,200 Vol."
            thumbnailFallback="BTC"
            thumbnailBg="var(--pk-color-chart-crypto)"
          />

          <SmoothSurface
            radius="xl"
            border
            background="var(--pk-color-elevated)"
            clipClassName="pk-tpl-panel"
          >
            <LivePriceChart
              priceToBeat={94215.5}
              currentPrice={94348.2}
              deltaAmount="+$132.70"
              deltaPercent="+0.14%"
              remainingSeconds={142}
              totalSeconds={300}
              activeTimeframe={tf}
              onTimeframeChange={setTf}
              pastOutcomes={['down', 'up', 'up', 'down', 'up']}
              points={[94190, 94210, 94235, 94228, 94262, 94290, 94312, 94348.2]}
            />
          </SmoothSurface>

          <OrderBook
            yesLabel="Trade Up"
            noLabel="Trade Down"
            lastPriceCents={54}
            spreadCents={1}
            asks={[
              { priceCents: 56, shares: 2200, totalUsd: 1232 },
              { priceCents: 55, shares: 1700, totalUsd: 935 },
            ]}
            bids={[
              { priceCents: 54, shares: 2500, totalUsd: 1350 },
              { priceCents: 53, shares: 3800, totalUsd: 2014 },
            ]}
          />
        </div>

        <aside className="pk-tpl-sticky-rail">
          <TradeTicket
            variant="binary-split"
            eventTitle="Bitcoin Up or Down 5m"
            outcomeLabel="Price to beat $94,215.50"
            thumbnailFallback="BTC"
            thumbnailBg="var(--pk-color-chart-crypto)"
            yesLabel="Up"
            noLabel="Down"
            side={side}
            onSideChange={setSide}
            yesPriceCents={54}
            noPriceCents={46}
            bidCents={53}
            askCents={54}
          />
          <ChatPanel
            activeCountLabel="214 active"
            messages={[
              {
                id: 'c1',
                user: 'satoshi_desk',
                avatarFallback: 'SD',
                avatarColor: 'var(--pk-color-buttons-yes)',
                avatarTextColor: 'var(--pk-color-fixed-white)',
                badgeText: 'Up $500',
                badgeTone: 'yes',
                text: 'Spot bid climbing cleanly above baseline.',
              },
            ]}
          />
        </aside>
      </main>
    </div>
  );
}

export const Crypto5mLive: Story = {
  name: '3. Crypto 5m Live (BTC Up or Down)',
  render: () => <Crypto5mTemplate />,
};

function SportsMatchupTemplate() {
  const [game, setGame] = useState('sea-sf');
  const [filter, setFilter] = useState('moneyline');
  const [spread, setSpread] = useState(-3.5);
  const [side, setSide] = useState<'yes' | 'no'>('yes');

  return (
    <div className="pk-tpl-page">
      <Navbar categories={NAV_CATEGORIES} activeCategory="sports" onSelectCategory={() => {}} />

      <main className="pk-tpl-main pk-tpl-main--event">
        <div className="pk-tpl-col">
          <GamedayTicker
            activeId={game}
            onSelect={setGame}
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
                timeLabel: '8:20 PM ET',
                awayAbbr: 'KC',
                awayPct: 51,
                awayColor: 'var(--pk-color-buttons-critical)',
                homeAbbr: 'BUF',
                homePct: 49,
                homeColor: 'var(--pk-color-brand-500)',
              },
            ]}
          />

          <SmoothSurface
            radius="xl"
            border
            background="var(--pk-color-elevated)"
            clipClassName="pk-tpl-panel"
          >
            <MatchupScorebug
              awayAbbr="SEA"
              awayRecord="11-4"
              awayColor="var(--pk-color-chart-3)"
              homeAbbr="SF"
              homeRecord="10-5"
              homeColor="var(--pk-color-buttons-critical)"
              dateLabel="Sun · Q3 08:42"
              timeLabel="Lumen Field"
            />
          </SmoothSurface>

          <CapsuleFilterBar
            value={filter}
            onChange={setFilter}
            options={[
              { id: 'moneyline', label: 'Moneyline' },
              { id: 'spread', label: 'Spread' },
              { id: 'totals', label: 'Totals' },
              { id: 'props', label: 'Player Props' },
            ]}
          />

          <SmoothSurface
            radius="xl"
            border
            background="var(--pk-color-elevated)"
            clipClassName="pk-tpl-panel"
          >
            <SpreadPicker
              lines={[-5.5, -4.5, -3.5, -2.5, -1.5]}
              value={spread}
              onChange={setSpread}
            />
          </SmoothSurface>
        </div>

        <aside className="pk-tpl-sticky-rail">
          <TradeTicket
            variant="binary-split"
            eventTitle="Seahawks at 49ers"
            outcomeLabel="Winner"
            yesLabel="SEA"
            noLabel="SF"
            side={side}
            onSideChange={setSide}
            yesPriceCents={58}
            noPriceCents={42}
            yesTeamColor="var(--pk-color-chart-3)"
            noTeamColor="var(--pk-color-buttons-critical)"
            bidCents={57}
            askCents={58}
          />
        </aside>
      </main>
    </div>
  );
}

export const SportsMatchup: Story = {
  name: '4. Sports Matchup (SEA vs SF)',
  render: () => <SportsMatchupTemplate />,
};
