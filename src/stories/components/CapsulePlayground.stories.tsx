import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { CapsulePill } from '../../components/CapsulePill';
import { CapsuleFilterBar } from '../../components/CapsuleFilterBar';
import { Button } from '../../components/Button';
import { AutoLayoutFlow } from '../../components/AutoLayout/Flow';

const meta = {
  title: 'Playgrounds & Docs/CapsulePill & CapsuleFilterBar',
  component: CapsulePill,
  tags: ['autodocs'],
  args: { children: 'Markets', selected: true, count: 12, disabled: false, animate: true },
  parameters: {
    docs: {
      description: {
        component:
          'Round capsule buttons. CapsulePill accepts native button props and forwards its HTMLButtonElement ref. CapsuleFilterBar is controlled by value/onChange and measures changing labels automatically.',
      },
    },
  },
} satisfies Meta<typeof CapsulePill>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const ControlledFilter: Story = {
  render: function ControlledFilterExample() {
    const [value, setValue] = useState('all');
    const [expanded, setExpanded] = useState(false);
    const [watchlist, setWatchlist] = useState(false);
    return (
      <AutoLayoutFlow className="pk-story-stack">
        <CapsuleFilterBar
          value={value}
          onChange={setValue}
          ariaLabel="Market categories"
          options={[
            {
              id: 'all',
              label: expanded ? 'All available markets' : 'All',
              count: expanded ? 1234 : 12,
            },
            { id: 'politics', label: 'Politics', count: 14 },
            { id: 'sports', label: 'Sports', count: 22 },
            { id: 'settled', label: 'Settled', disabled: true },
          ]}
        />
        <CapsulePill selected={watchlist} onClick={() => setWatchlist((selected) => !selected)}>
          Watchlist
        </CapsulePill>
        <Button onClick={() => setExpanded((current) => !current)}>Change category labels</Button>
      </AutoLayoutFlow>
    );
  },
};
