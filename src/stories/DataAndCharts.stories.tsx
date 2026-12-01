import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { CountdownRing, LivePriceChart, PriceChart, Sparkline } from '../components/Charts/Charts';
import { OrderBook } from '../components/OrderBook/OrderBook';
import { DataTable, Pagination, PopularLeagues } from '../components/DataTable/DataTable';
import { Badge } from '../components/Badge/Badge';
import { Button } from '../components/Button/Button';
import { SegmentedControl } from '../components/Tabs/Tabs';
import { SmoothSurface } from '../components/SmoothSurface/SmoothSurface';
import { Text } from '../components/Typography/Typography';

const meta: Meta = {
  title: 'Data & Charts/Visualizations & Book',
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj;

export const SparklinesAndCountdown: Story = {
  name: 'Sparkline & CountdownRing',
  render: () => (
    <div className="pk-story-stack">
      <div className="pk-story-section-head">
        <Text variant="heading-2-strong">Sparkline &amp; CountdownRing</Text>
        <Text variant="body-3-regular" color="secondary">
          Inline crypto trendlines and SVG market interval countdown rings.
        </Text>
      </div>

      <div className="pk-story-grid">
        <SmoothSurface
          radius="xl"
          border
          background="var(--pk-color-elevated)"
          clipClassName="pk-fnd-card"
        >
          <Text variant="body-3-strong">BTC 5m Uptrend</Text>
          <Sparkline
            data={[94120, 94180, 94150, 94230, 94310, 94290, 94420]}
            color="var(--pk-color-chart-yes)"
            height="sm"
          />
        </SmoothSurface>

        <SmoothSurface
          radius="xl"
          border
          background="var(--pk-color-elevated)"
          clipClassName="pk-fnd-card"
        >
          <Text variant="body-3-strong">ETH Volatility</Text>
          <Sparkline
            data={[3320, 3310, 3295, 3315, 3280, 3265, 3258]}
            color="var(--pk-color-chart-no)"
            height="sm"
          />
        </SmoothSurface>

        <SmoothSurface
          radius="xl"
          border
          background="var(--pk-color-elevated)"
          clipClassName="pk-fnd-card"
        >
          <Text variant="body-3-strong">Settlement Timers</Text>
          <div className="pk-story-row">
            <CountdownRing remainingSeconds={218} totalSeconds={300} />
            <CountdownRing remainingSeconds={74} totalSeconds={300} />
            <CountdownRing remainingSeconds={12} totalSeconds={300} />
          </div>
        </SmoothSurface>
      </div>
    </div>
  ),
};

function PriceChartDemo() {
  const [tf, setTf] = useState('ALL');

  return (
    <div className="pk-story-stack">
      <div className="pk-story-section-head">
        <Text variant="heading-2-strong">PriceChart</Text>
        <Text variant="body-3-regular" color="secondary">
          Multi-series probability trajectory chart with scrub tooltip and Polymarket watermark.
        </Text>
      </div>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <PriceChart
          size="md"
          closeDateLabel="Resolves Oct 1, 2026"
          activeTimeframe={tf}
          onTimeframeChange={setTf}
          xLabels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']}
          series={[
            {
              id: 'shutdown-yes',
              label: 'Before Oct 1',
              color: 'var(--pk-color-chart-1)',
              currentValue: 35,
              points: [22, 26, 29, 31, 28, 33, 35],
            },
            {
              id: 'shutdown-nov',
              label: 'Before Nov 15',
              color: 'var(--pk-color-chart-2)',
              currentValue: 58,
              points: [41, 44, 48, 52, 50, 56, 58],
            },
          ]}
        />
      </SmoothSurface>
    </div>
  );
}

export const MultiSeriesPriceChart: Story = {
  name: 'PriceChart',
  render: () => <PriceChartDemo />,
};

function LiveCryptoChartDemo() {
  const [tf, setTf] = useState('Live');

  return (
    <div className="pk-story-stack">
      <div className="pk-story-section-head">
        <Text variant="heading-2-strong">LivePriceChart (BTC 5m)</Text>
        <Text variant="body-3-regular" color="secondary">
          Price-to-Beat dashed baseline, delta badge, past streak history, and timer ring.
        </Text>
      </div>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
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
          points={[94190, 94210, 94205, 94235, 94228, 94262, 94290, 94275, 94312, 94348.2]}
        />
      </SmoothSurface>
    </div>
  );
}

export const LiveCryptoPriceChart: Story = {
  name: 'LivePriceChart',
  render: () => <LiveCryptoChartDemo />,
};

export const OrderBookDepth: Story = {
  name: 'OrderBook',
  render: () => (
    <div className="pk-story-stack">
      <div className="pk-story-section-head">
        <Text variant="heading-2-strong">OrderBook (Asks, Bids, Spread &amp; Graph)</Text>
        <Text variant="body-3-regular" color="secondary">
          Cumulative liquidity bars with interactive Trade Yes / Trade No, Graph, and About tabs.
        </Text>
      </div>

      <OrderBook
        lastPriceCents={35}
        spreadCents={1}
        asks={[
          { priceCents: 38, shares: 4200, totalUsd: 1596 },
          { priceCents: 37, shares: 3100, totalUsd: 1147 },
          { priceCents: 36, shares: 1850, totalUsd: 666 },
        ]}
        bids={[
          { priceCents: 35, shares: 2400, totalUsd: 840 },
          { priceCents: 34, shares: 5100, totalUsd: 1734 },
          { priceCents: 33, shares: 6800, totalUsd: 2244 },
        ]}
        graphSeries={[
          {
            id: 'yes',
            label: 'Yes',
            color: 'var(--pk-color-chart-yes)',
            currentValue: 35,
            points: [28, 30, 32, 31, 34, 35],
          },
        ]}
        aboutContent={
          <Text variant="body-3-regular" color="secondary">
            Market settles strictly based on official U.S. Treasury appropriation lapse filings.
          </Text>
        }
      />
    </div>
  ),
};

interface LeaderboardRow {
  id: string;
  contract: string;
  category: string;
  yesPct: number;
  volumeUsd: number;
}

function TableAndLeaguesDemo() {
  const [page, setPage] = useState(1);
  const [board, setBoard] = useState<'all' | 'crypto' | 'macro'>('all');
  const [tick, setTick] = useState(0);

  const datasets: Record<'all' | 'crypto' | 'macro', LeaderboardRow[]> = {
    all: [
      {
        id: '1',
        contract: 'US Government Shutdown 2026',
        category: 'Politics',
        yesPct: 35 + (tick % 4),
        volumeUsd: 2418920 + tick * 15200,
      },
      {
        id: '2',
        contract: 'Fed Rate Cut Q2',
        category: 'Economics',
        yesPct: 64 - (tick % 3),
        volumeUsd: 4892100 + tick * 21400,
      },
      {
        id: '3',
        contract: 'BTC Above $100k Friday',
        category: 'Crypto',
        yesPct: 54 + (tick % 5),
        volumeUsd: 3150400 + tick * 18900,
      },
      {
        id: '4',
        contract: 'Seahawks Spread -3.5',
        category: 'Sports',
        yesPct: 58 - (tick % 2),
        volumeUsd: 1290850 + tick * 9400,
      },
    ],
    crypto: [
      {
        id: 'c1',
        contract: 'BTC Above $100k Friday',
        category: 'Crypto',
        yesPct: 54 + (tick % 5),
        volumeUsd: 3150400 + tick * 18900,
      },
      {
        id: 'c2',
        contract: 'ETH Flippening 2026',
        category: 'Crypto',
        yesPct: 18 + (tick % 3),
        volumeUsd: 1940200 + tick * 12400,
      },
      {
        id: 'c3',
        contract: 'SOL All-Time High Q3',
        category: 'Crypto',
        yesPct: 49 + (tick % 4),
        volumeUsd: 1620800 + tick * 8800,
      },
    ],
    macro: [
      {
        id: 'm1',
        contract: 'Fed Rate Cut Q2',
        category: 'Economics',
        yesPct: 64 - (tick % 3),
        volumeUsd: 4892100 + tick * 21400,
      },
      {
        id: 'm2',
        contract: 'US CPI Under 2.5%',
        category: 'Economics',
        yesPct: 47 + (tick % 4),
        volumeUsd: 2110450 + tick * 11200,
      },
      {
        id: 'm3',
        contract: 'US Government Shutdown 2026',
        category: 'Politics',
        yesPct: 35 + (tick % 4),
        volumeUsd: 2418920 + tick * 15200,
      },
    ],
  };

  const rows = datasets[board];

  return (
    <div className="pk-story-stack">
      <div className="pk-story-section-head">
        <Text variant="heading-2-strong">DataTable, Pagination &amp; PopularLeagues</Text>
        <Text variant="body-3-regular" color="secondary">
          Aligned column headers, FLIP sort reorder animation, smooth dataset switching, and live
          NumberFlow cell updates inside 60% continuous-corners.
        </Text>
      </div>

      <DataTable<LeaderboardRow>
        caption="Top Prediction Contracts"
        transitionKey={`${board}-${page}`}
        rows={rows}
        toolbar={
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--pk-space-3)',
              inlineSize: '100%',
            }}
          >
            <SegmentedControl
              size="sm"
              value={board}
              onChange={(v) => setBoard(v as 'all' | 'crypto' | 'macro')}
              options={[
                { id: 'all', label: 'All Markets', count: 4 },
                { id: 'crypto', label: 'Crypto', count: 3 },
                { id: 'macro', label: 'Macro & Fed', count: 3 },
              ]}
            />
            <Button variant="outline" size="sm" onClick={() => setTick((n) => n + 1)}>
              Simulate Tick #{tick + 1}
            </Button>
          </div>
        }
        columns={[
          {
            id: 'contract',
            header: 'Contract',
            sortable: true,
            sortValue: (r) => r.contract,
            render: (r) => <Text variant="body-3-strong">{r.contract}</Text>,
          },
          {
            id: 'category',
            header: 'Category',
            render: (r) => <Badge variant="neutral">{r.category}</Badge>,
          },
          {
            id: 'yesPct',
            header: 'Yes Odds',
            align: 'end',
            sortable: true,
            sortValue: (r) => r.yesPct,
            render: (r) => (
              <Text variant="body-3-strong" color="green" tabular>
                {r.yesPct}%
              </Text>
            ),
          },
          {
            id: 'volumeUsd',
            header: 'Volume',
            align: 'end',
            sortable: true,
            sortValue: (r) => r.volumeUsd,
            render: (r) => (
              <Text variant="body-3-regular" color="secondary" tabular>
                ${r.volumeUsd.toLocaleString('en-US')}
              </Text>
            ),
          },
        ]}
        footer={
          <>
            <Text variant="caption-1-regular" color="tertiary">
              Showing {rows.length} contracts · Page {page}
            </Text>
            <Pagination page={page} totalPages={5} onChange={setPage} />
          </>
        }
      />

      <div style={{ maxInlineSize: 'var(--pk-ticket-width)' }}>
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
            {
              id: 'cfb',
              sport: 'College Football',
              league: 'NCAAF',
              eventsCount: 24,
              color: 'var(--pk-color-chart-3)',
            },
          ]}
        />
      </div>
    </div>
  );
}

export const TablesAndLeagues: Story = {
  name: 'DataTable, Pagination & PopularLeagues',
  render: () => <TableAndLeaguesDemo />,
};
