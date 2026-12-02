import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { DeviceMobileIcon } from '@primer/octicons-react';
import {
  MarketCard,
  MatchupScorebug,
  OutcomeRow,
  PredictionHubCard,
} from '../components/MarketCard/MarketCard';
import { ChatPanel, TradeTicket } from '../components/TradeTicket/TradeTicket';
import { SmoothSurface } from '../components/SmoothSurface/SmoothSurface';
import { Text } from '../components/Typography/Typography';

const meta: Meta = {
  title: 'Trading/Cards, Tickets & Chat',
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj;

function MarketCardVariantsDemo() {
  const [selected, setSelected] = useState<string>('cut-25');

  return (
    <div className="pk-story-stack">
      <div className="pk-story-section-head">
        <Text variant="heading-2-strong">MarketCard Variants</Text>
        <Text variant="body-3-regular" color="secondary">
          Event, Sports matchup, Crypto live 5m, Crypto sparkline, and featured Hero cards.
        </Text>
      </div>

      <MarketCard
        variant="hero"
        title="2026 Federal Reserve Policy Trajectory"
        categoryLabel="ECONOMICS"
        subtitle="$4.8M Vol."
        thumbnailFallback="FED"
        thumbnailBg="var(--pk-color-brand-subtle)"
        selectedOutcomeId={selected}
        onSelectOutcome={setSelected}
        outcomes={[
          { id: 'cut-25', label: '25 bps cut', priceCents: 64 },
          { id: 'hold', label: 'No change', priceCents: 29 },
          { id: 'cut-50', label: '50+ bps cut', priceCents: 7 },
        ]}
        heroSeries={[
          {
            id: 'cut-25',
            label: '25 bps cut',
            color: 'var(--pk-color-chart-1)',
            currentValue: 64,
            points: [48, 52, 56, 61, 59, 63, 64],
          },
          {
            id: 'hold',
            label: 'No change',
            color: 'var(--pk-color-chart-2)',
            currentValue: 29,
            points: [41, 38, 35, 31, 33, 30, 29],
          },
        ]}
        heroComments={[
          { user: 'macrodesk', text: 'CPI print keeps June cut odds anchored near 64%.' },
          { user: 'rates_arb', text: 'Watching treasury yields ahead of FOMC.' },
        ]}
      />

      <div className="pk-story-grid">
        <MarketCard
          variant="event"
          title="US Government Shutdown Before Oct 2026?"
          subtitle="Politics · $2.4M Vol."
          thumbnailFallback="GOV"
          thumbnailBg="var(--pk-color-brand-subtle)"
          outcomes={[
            { id: 'yes', label: 'Yes', priceCents: 35, tone: 'yes' },
            { id: 'no', label: 'No', priceCents: 65, tone: 'no' },
          ]}
        />

        <MarketCard
          variant="sports"
          title="Seattle Seahawks at San Francisco 49ers"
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

        <MarketCard
          variant="crypto-live"
          title="Bitcoin Up or Down 5m"
          subtitle="Ends 03:45"
          liveText="Live"
          thumbnailFallback="BTC"
          thumbnailBg="var(--pk-color-chart-crypto)"
          outcomes={[
            { id: 'up', label: 'Up', priceCents: 54, tone: 'yes', directionIcon: 'up' },
            { id: 'down', label: 'Down', priceCents: 46, tone: 'no', directionIcon: 'down' },
          ]}
        />

        <MarketCard
          variant="crypto-sparkline"
          title="BTC above $95,000 today?"
          subtitle="$94,348 · +0.6%"
          thumbnailFallback="BTC"
          thumbnailBg="var(--pk-color-chart-crypto)"
          sparklineData={[93900, 94050, 94180, 94120, 94280, 94348]}
          outcomes={[
            { id: 'yes', label: 'Yes', priceCents: 61, tone: 'yes' },
            { id: 'no', label: 'No', priceCents: 39, tone: 'no' },
          ]}
        />
      </div>
    </div>
  );
}

export const MarketCards: Story = {
  name: 'MarketCard Variants',
  render: () => <MarketCardVariantsDemo />,
};

export const RowScorebugAndHub: Story = {
  name: 'OutcomeRow, Scorebug & PredictionHubCard',
  render: () => (
    <div className="pk-story-stack">
      <div className="pk-story-section-head">
        <Text variant="heading-2-strong">OutcomeRow, MatchupScorebug &amp; PredictionHubCard</Text>
        <Text variant="body-3-regular" color="secondary">
          Expandable outcome drawer, sports scorebug header, and elevated promo hub card.
        </Text>
      </div>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <MatchupScorebug
          awayAbbr="SEA"
          awayRecord="11-4"
          awayColor="var(--pk-color-chart-3)"
          homeAbbr="SF"
          homeRecord="10-5"
          homeColor="var(--pk-color-buttons-critical)"
          dateLabel="Sun, Oct 18"
          timeLabel="4:25 PM ET"
        />

        <OutcomeRow
          title="Government shutdown by Oct 1, 2026"
          probabilityPercent={35}
          deltaPercent="+4%"
          deltaDirection="up"
          yesPriceCents={35}
          noPriceCents={65}
          selectedSide="yes"
          defaultExpanded
          orderBookAsks={[
            { priceCents: 37, shares: 2100, totalUsd: 777 },
            { priceCents: 36, shares: 1450, totalUsd: 522 },
          ]}
          orderBookBids={[
            { priceCents: 35, shares: 1900, totalUsd: 665 },
            { priceCents: 34, shares: 3100, totalUsd: 1054 },
          ]}
        />
      </SmoothSurface>

      <div style={{ maxInlineSize: 'var(--pk-ticket-width)' }}>
        <PredictionHubCard
          icon={DeviceMobileIcon}
          badgeLabel="MOBILE APP"
          title="Trade on the Polymarket US App"
          description="Monitor live odds, execute limit orders, and settle contracts on iOS."
          ctaLabel="Download"
          secondaryLabel="Learn more"
        />
      </div>
    </div>
  ),
};

export const TradeTicketsAndChat: Story = {
  name: 'TradeTicket & ChatPanel',
  render: () => (
    <div className="pk-story-stack">
      <div className="pk-story-section-head">
        <Text variant="heading-2-strong">TradeTicket &amp; ChatPanel</Text>
        <Text variant="body-3-regular" color="secondary">
          Multi-outcome Market/Limit modes, binary-split crypto/sports tickets, and live chat feed.
        </Text>
      </div>

      <div className="pk-story-row" style={{ alignItems: 'flex-start' }}>
        <TradeTicket
          variant="multi-outcome"
          eventTitle="US Government Shutdown 2026?"
          outcomeLabel="Before October 1"
          thumbnailFallback="US"
          thumbnailBg="var(--pk-color-brand-subtle)"
          yesPriceCents={35}
          noPriceCents={65}
          bidCents={34}
          askCents={35}
          showComboButton
          showTradeChatToggle
          chatCount={42}
        />

        <TradeTicket
          variant="binary-split"
          eventTitle="Bitcoin Up or Down 5m"
          outcomeLabel="Ends in 03:45"
          thumbnailFallback="BTC"
          thumbnailBg="var(--pk-color-chart-crypto)"
          yesLabel="Up"
          noLabel="Down"
          yesPriceCents={54}
          noPriceCents={46}
          orderMode="limit"
          ctaLabel="Place Order"
        />

        <ChatPanel
          activeCountLabel="128 active"
          typingLabel="macrodesk is typing..."
          messages={[
            {
              id: 'm1',
              user: 'macrodesk',
              avatarFallback: 'MD',
              avatarColor: 'var(--pk-color-brand-subtle)',
              badgeText: 'Yes $2.1k',
              badgeTone: 'yes',
              text: 'Adding bids at 35c on news of stalled negotiations.',
            },
            {
              id: 'm2',
              user: 'arb_quant',
              avatarFallback: 'AQ',
              avatarColor: 'var(--pk-color-red-subtle)',
              badgeText: 'No $900',
              badgeTone: 'no',
              text: 'Watching short-term continuing resolution drafts.',
            },
          ]}
        />
      </div>
    </div>
  ),
};

export const OddsEstimatePopover: Story = {
  name: 'Trade estimate Popover',
  render: () => (
    <div className="pk-story-stack">
      <div className="pk-story-section-head">
        <Text as="h2" variant="heading-2-strong">
          Trade estimate
        </Text>
        <Text variant="body-3-regular" color="secondary">
          Open Odds 35% to see the estimate. Click outside the panel or press Escape to close it.
        </Text>
      </div>
      <TradeTicket
        eventTitle="Government shutdown before October 1"
        outcomeLabel="Before October 1"
        yesPriceCents={35}
        noPriceCents={65}
        defaultAmountUsd={25}
      />
    </div>
  ),
};
