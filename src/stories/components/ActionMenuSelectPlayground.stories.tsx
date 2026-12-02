import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  CheckCircleIcon,
  ClockIcon,
  CopyIcon,
  GlobeIcon,
  SlidersIcon,
  TrashIcon,
  ZapIcon,
} from '@primer/octicons-react';
import { ActionList, ActionMenu, DropdownMenu, Select } from '../../components/Select/Select';
import { Badge, CounterLabel } from '../../components/Badge/Badge';
import { SmoothSurface } from '../../components/SmoothSurface/SmoothSurface';
import { Text } from '../../components/Typography/Typography';
import { AutoLayoutFlow } from '../../components/AutoLayout/Flow';

const meta: Meta<typeof Select> = {
  title: 'Playgrounds & Docs/ActionMenu & Select',
  component: Select,
  subcomponents: { ActionMenu, ActionList, DropdownMenu } as Record<
    string,
    React.ComponentType<unknown>
  >,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Unified viewport-aware `Select`, `ActionMenu`, `ActionList`, and `DropdownMenu` sharing consistent 100% smooth floating overlays, trigger width matching, aligned leading/trailing visuals, keyboard navigation, and NumberFlow/MorphText label updates.',
      },
    },
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['inline', 'field', 'outline', 'ghost'],
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
    },
    align: {
      control: 'inline-radio',
      options: ['start', 'end', 'center'],
    },
    disabled: { control: 'boolean' },
    matchTriggerWidth: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Select>;

export const Playground: Story = {
  args: {
    variant: 'field',
    size: 'md',
    align: 'start',
    disabled: false,
    matchTriggerWidth: true,
    ariaLabel: 'Time in force',
    value: 'gtc',
    options: [
      {
        value: 'gtc',
        label: 'Good Til Cancelled',
        description: 'Stays active until filled or cancelled',
        leadingVisual: ClockIcon,
        trailingVisual: (
          <Badge variant="brand" size="xs">
            DEFAULT
          </Badge>
        ),
      },
      {
        value: 'day',
        label: 'End of Day',
        description: 'Expires at midnight ET',
        leadingVisual: GlobeIcon,
      },
      {
        value: 'ioc',
        label: 'Immediate or Cancel',
        description: 'Executes partial/full fill right away',
        leadingVisual: ZapIcon,
      },
    ],
  },
  render: function Playground(args) {
    const [val, setVal] = useState(args.value || 'gtc');
    return (
      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <AutoLayoutFlow className="pk-story-row">
          <Select {...args} value={val} onChange={setVal} />
        </AutoLayoutFlow>
      </SmoothSurface>
    );
  },
};

export const PrimerActionMenuAndUnifiedMenus: Story = {
  render: function Example() {
    const [mode, setMode] = useState('market');
    const [expiry, setExpiry] = useState('gtc');
    const [sortBy, setSortBy] = useState('newest');
    const [filters, setFilters] = useState<string[]>([]);

    const toggleFilter = (filter: string) => {
      setFilters((current) =>
        current.includes(filter)
          ? current.filter((option) => option !== filter)
          : [...current, filter],
      );
    };

    return (
      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <Text variant="body-2-strong">
          All Menus Share Unified Overlay Chrome &amp; Item Geometry
        </Text>
        <AutoLayoutFlow className="pk-story-row">
          <Select
            variant="inline"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'market', label: 'Market' },
              { value: 'limit', label: 'Limit' },
            ]}
          />

          <Select
            variant="field"
            value={expiry}
            onChange={setExpiry}
            options={[
              { value: 'gtc', label: 'Good Til Cancelled', leadingVisual: ClockIcon },
              { value: 'day', label: 'End of Day' },
              { value: 'ioc', label: 'Immediate or Cancel' },
            ]}
          />

          <ActionMenu>
            <ActionMenu.Button variant="outline" leadingVisual={SlidersIcon}>
              {`Sort: ${sortBy === 'volume' ? 'Volume' : sortBy === 'liquidity' ? 'Liquidity' : 'Newest'}`}
            </ActionMenu.Button>
            <ActionMenu.Overlay align="start" width="medium">
              <ActionList selectionVariant="single">
                <ActionList.Group title="Market Ranking">
                  <ActionList.Item
                    selected={sortBy === 'volume'}
                    leadingVisual={CheckCircleIcon}
                    trailingVisual={<CounterLabel count={24} size="xs" />}
                    onSelect={() => setSortBy('volume')}
                  >
                    Volume
                  </ActionList.Item>
                  <ActionList.Item
                    selected={sortBy === 'liquidity'}
                    leadingVisual={ZapIcon}
                    onSelect={() => setSortBy('liquidity')}
                  >
                    Liquidity
                  </ActionList.Item>
                  <ActionList.Item
                    selected={sortBy === 'newest'}
                    leadingVisual={ClockIcon}
                    onSelect={() => setSortBy('newest')}
                  >
                    Newest
                  </ActionList.Item>
                </ActionList.Group>
                <ActionList.Divider />
                <ActionList.Group title="Market filters" selectionVariant="multiple">
                  {['Live markets', 'Closing soon'].map((filter) => (
                    <ActionList.Item
                      key={filter}
                      selected={filters.includes(filter)}
                      onSelect={() => toggleFilter(filter)}
                    >
                      {filter}
                    </ActionList.Item>
                  ))}
                </ActionList.Group>
                <ActionList.Divider />
                <ActionList.Item leadingVisual={CopyIcon} trailingVisual="⌘C" onSelect={() => {}}>
                  Copy View URL
                </ActionList.Item>
                <ActionList.Item
                  variant="danger"
                  leadingVisual={TrashIcon}
                  trailingVisual="⌘⌫"
                  onSelect={() => setFilters([])}
                >
                  Reset Filters
                </ActionList.Item>
              </ActionList>
            </ActionMenu.Overlay>
          </ActionMenu>
        </AutoLayoutFlow>
      </SmoothSurface>
    );
  },
};
