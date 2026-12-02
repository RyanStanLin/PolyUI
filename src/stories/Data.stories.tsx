import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { OrderBook } from '../components/OrderBook/OrderBook';
import { DataTable, Pagination, PopularLeagues } from '../components/DataTable/DataTable';
import { Badge } from '../components/Badge/Badge';
import { Button } from '../components/Button/Button';
import { SegmentedControl } from '../components/Tabs/Tabs';
import { Text } from '../components/Typography/Typography';
import { AutoLayoutFlow } from '../components/AutoLayout/Flow';

const meta: Meta = {
  title: 'Data/Tables & Order Book',
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj;

export const OrderBookExample: Story = {
  name: 'OrderBook',
  render: () => <OrderBookDemo />,
};

function OrderBookDemo() {
  const [selected, setSelected] = useState<{ price: number; side: string }>();
  return (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">OrderBook</Text>
        <Text variant="body-3-regular" color="secondary">
          A DataTable for asks, bids, and spread with Trade Yes / Trade No and About tabs.
        </Text>
      </AutoLayoutFlow>

      <OrderBook
        onSelectPrice={(price, side) => setSelected({ price, side })}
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
        aboutContent={
          <Text variant="body-3-regular" color="secondary">
            Market settles strictly based on official U.S. Treasury appropriation lapse filings.
          </Text>
        }
      />
      {selected && (
        <output>
          Selected {selected.side.toUpperCase()} at {selected.price}¢
        </output>
      )}
    </AutoLayoutFlow>
  );
}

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
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">DataTable, Pagination &amp; PopularLeagues</Text>
        <Text variant="body-3-regular" color="secondary">
          Aligned column headers, FLIP sort reorder animation, smooth dataset switching, and live
          NumberFlow cell updates inside 60% continuous-corners.
        </Text>
      </AutoLayoutFlow>

      <DataTable<LeaderboardRow>
        caption="Top Prediction Contracts"
        transitionKey={`${board}-${page}`}
        rows={rows}
        toolbar={
          <AutoLayoutFlow
            display="flex"
            wrap
            alignItems="center"
            justifyContent="space-between"
            gap="var(--pk-space-3)"
            style={{ inlineSize: '100%' }}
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
          </AutoLayoutFlow>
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

      <AutoLayoutFlow display="block" style={{ maxInlineSize: 'var(--pk-ticket-width)' }}>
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
      </AutoLayoutFlow>
    </AutoLayoutFlow>
  );
}

export const TablesAndLeagues: Story = {
  name: 'DataTable, Pagination & PopularLeagues',
  render: () => <TableAndLeaguesDemo />,
};
