import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { BellIcon, HomeIcon, PlusIcon, PulseIcon, SearchIcon } from '@primer/octicons-react';
import { DataTable, Pagination } from '../../components/DataTable/DataTable';
import { MobileBottomNav } from '../../components/Navigation/Navigation';
import { Badge } from '../../components/Badge/Badge';
import { Button, IconButton } from '../../components/Button/Button';
import { SegmentedControl } from '../../components/Tabs/Tabs';
import { SmoothSurface } from '../../components/SmoothSurface/SmoothSurface';
import { Text } from '../../components/Typography/Typography';
import { AutoLayoutFlow } from '../../components/AutoLayout/Flow';

interface MarketRow {
  id: string;
  name: string;
  tag: string;
  odds: number;
  volume: number;
}

const META_ROWS: Record<'trending' | 'closing', MarketRow[]> = {
  trending: [
    { id: 'fed', name: 'Fed Rate Cut Q2', tag: 'Econ', odds: 64, volume: 4892100 },
    { id: 'btc', name: 'BTC Above $100k Friday', tag: 'Crypto', odds: 54, volume: 3150400 },
    { id: 'shutdown', name: 'US Shutdown 2026', tag: 'Politics', odds: 35, volume: 2418920 },
  ],
  closing: [
    { id: 'cpi', name: 'CPI Below 2.5%', tag: 'Econ', odds: 47, volume: 2110450 },
    { id: 'eth', name: 'ETH Flippening 2026', tag: 'Crypto', odds: 18, volume: 1940200 },
    { id: 'sea', name: 'Seahawks Spread -3.5', tag: 'Sports', odds: 58, volume: 1290850 },
  ],
};

const meta: Meta<typeof DataTable> = {
  title: 'Playgrounds & Docs/DataTable & MobileBottomNav',
  component: DataTable,
  subcomponents: { MobileBottomNav, Pagination } as Record<string, React.ComponentType<unknown>>,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Playground for aligned, FLIP-animated `DataTable` switching + NumberFlow cells, paired with the redesigned concentric 100% smooth `MobileBottomNav`.',
      },
    },
  },
  argTypes: {
    density: {
      control: 'inline-radio',
      options: ['condensed', 'normal', 'spacious'],
    },
    loading: { control: 'boolean' },
    animateRows: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof DataTable>;

export const DataTablePlayground: Story = {
  args: {
    density: 'normal',
    loading: false,
    animateRows: true,
  },
  render: function Playground(args) {
    const [tab, setTab] = useState<'trending' | 'closing'>('trending');
    const [selectedRow, setSelectedRow] = useState<string>('fed');
    const [bump, setBump] = useState(0);

    const rows = META_ROWS[tab].map((r, i) => ({
      ...r,
      odds: r.odds + ((bump + i) % 5),
      volume: r.volume + bump * 24500,
    }));

    return (
      <DataTable<MarketRow>
        caption="Interactive Playground Table"
        density={args.density}
        loading={args.loading}
        animateRows={args.animateRows}
        transitionKey={tab}
        selectedRowId={selectedRow}
        onRowClick={(r) => setSelectedRow(r.id)}
        rows={rows}
        toolbar={
          <AutoLayoutFlow
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            gap="var(--pk-space-3)"
            wrap
            style={{ inlineSize: '100%' }}
          >
            <SegmentedControl
              value={tab}
              onChange={(v) => setTab(v as 'trending' | 'closing')}
              options={[
                { id: 'trending', label: 'Trending', count: 3 },
                { id: 'closing', label: 'Closing Soon', count: 3 },
              ]}
            />
            <Button variant="outline" size="sm" onClick={() => setBump((b) => b + 1)}>
              Live Price Update (+{bump})
            </Button>
          </AutoLayoutFlow>
        }
        columns={[
          {
            id: 'name',
            header: 'Contract',
            sortable: true,
            sortValue: (r) => r.name,
            render: (r) => <Text variant="body-3-strong">{r.name}</Text>,
          },
          {
            id: 'tag',
            header: 'Category',
            render: (r) => <Badge variant="neutral">{r.tag}</Badge>,
          },
          {
            id: 'odds',
            header: 'Yes Odds',
            align: 'end',
            sortable: true,
            sortValue: (r) => r.odds,
            render: (r) => (
              <Text variant="body-3-strong" color="green" tabular>
                {r.odds}%
              </Text>
            ),
          },
          {
            id: 'volume',
            header: 'Volume',
            align: 'end',
            sortable: true,
            sortValue: (r) => r.volume,
            render: (r) => (
              <Text variant="body-3-regular" color="secondary" tabular>
                ${r.volume.toLocaleString('en-US')}
              </Text>
            ),
          },
        ]}
      />
    );
  },
};

export const MobileBottomNavPlayground: Story = {
  render: function Example() {
    const [active, setActive] = useState('live');
    const [variant, setVariant] = useState<'floating' | 'docked'>('floating');
    const [badgeCount, setBadgeCount] = useState(12);

    return (
      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <AutoLayoutFlow className="pk-story-row">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setVariant((v) => (v === 'floating' ? 'docked' : 'floating'))}
          >
            Variant: {variant}
          </Button>
          <Button variant="brand" size="sm" onClick={() => setBadgeCount((c) => c + 1)}>
            Increment Live Badge ({badgeCount})
          </Button>
        </AutoLayoutFlow>

        <AutoLayoutFlow display="block" style={{ maxInlineSize: 'var(--pk-drawer-width)' }}>
          <MobileBottomNav
            variant={variant}
            activeId={active}
            onSelect={setActive}
            trailingVisual={
              <IconButton
                icon={PlusIcon}
                variant="brand"
                size="md"
                pill
                aria-label="New prediction"
                onClick={() => setBadgeCount((c) => c + 1)}
              />
            }
            items={[
              { id: 'home', label: 'Home', icon: HomeIcon },
              { id: 'search', label: 'Search', icon: SearchIcon },
              { id: 'live', label: 'Live', icon: PulseIcon, badge: badgeCount },
              { id: 'alerts', label: 'Alerts', icon: BellIcon, showLiveDot: true },
            ]}
          />
        </AutoLayoutFlow>
      </SmoothSurface>
    );
  },
};
