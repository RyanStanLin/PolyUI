import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { FlameIcon, PulseIcon, TagIcon } from '@primer/octicons-react';
import { Avatar } from '../../components/Avatar/Avatar';
import { Badge, CounterLabel, DeltaIndicator, Token } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { SmoothSurface } from '../../components/SmoothSurface/SmoothSurface';
import { Text } from '../../components/Typography/Typography';
import { AutoLayoutFlow } from '../../components/AutoLayout/Flow';

const meta: Meta<typeof Token> = {
  title: 'Playgrounds & Docs/Badge, CounterLabel & Token',
  component: Token,
  subcomponents: { Badge, CounterLabel, DeltaIndicator } as Record<
    string,
    React.ComponentType<unknown>
  >,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Composable continuous-corner `Token`, `Badge`, `CounterLabel`, and `DeltaIndicator` primitives with `leadingVisual`/`trailingVisual` slots, removable keyboard tags, and live `NumberFlow` + `MorphText` transitions.',
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'brand', 'subtle', 'outline', 'yes', 'no', 'critical'],
    },
    size: {
      control: 'inline-radio',
      options: ['xs', 'sm', 'md', 'lg'],
    },
    selected: { control: 'boolean' },
    disabled: { control: 'boolean' },
    hideRemoveButton: { control: 'boolean' },
    animate: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Token>;

export const Playground: Story = {
  args: {
    text: 'Macro Politics',
    variant: 'brand',
    size: 'md',
    selected: false,
    disabled: false,
    hideRemoveButton: false,
    animate: true,
  },
  render: (args) => (
    <SmoothSurface
      radius="xl"
      border
      background="var(--pk-color-elevated)"
      clipClassName="pk-fnd-card"
    >
      <AutoLayoutFlow className="pk-story-row">
        <Token
          {...args}
          leadingVisual={TagIcon}
          trailingVisual={<CounterLabel count={18} size="xs" variant="brand" />}
        />
      </AutoLayoutFlow>
    </SmoothSurface>
  ),
};

export const DynamicTokensAndCounters: Story = {
  render: function Example() {
    const [tags, setTags] = useState([
      { id: 'fed', label: 'Federal Reserve', count: 14 },
      { id: 'btc', label: 'Bitcoin ETF', count: 32 },
      { id: 'nfl', label: 'Playoffs', count: 8 },
    ]);
    const [selectedId, setSelectedId] = useState('fed');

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
            onClick={() =>
              setTags((prev) =>
                prev.map((t, idx) =>
                  idx === 0
                    ? {
                        ...t,
                        label: t.label === 'Federal Reserve' ? 'FOMC May Cut' : 'Federal Reserve',
                        count: t.count + 3,
                      }
                    : { ...t, count: t.count + 1 },
                ),
              )
            }
          >
            Update Token Text &amp; Counts
          </Button>
          {tags.length < 3 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setTags([
                  { id: 'fed', label: 'Federal Reserve', count: 14 },
                  { id: 'btc', label: 'Bitcoin ETF', count: 32 },
                  { id: 'nfl', label: 'Playoffs', count: 8 },
                ])
              }
            >
              Restore Tags
            </Button>
          )}
        </AutoLayoutFlow>

        <AutoLayoutFlow className="pk-story-row">
          {tags.map((tag) => (
            <Token
              key={tag.id}
              as="button"
              text={tag.label}
              selected={selectedId === tag.id}
              leadingVisual={
                <Avatar alt={tag.label} fallback={tag.label.slice(0, 1)} size="xs" shape="circle" />
              }
              trailingVisual={
                <CounterLabel
                  count={tag.count}
                  size="xs"
                  variant={selectedId === tag.id ? 'primary' : 'secondary'}
                  continuous
                />
              }
              onClick={() => setSelectedId(tag.id)}
              onRemove={() => setTags((prev) => prev.filter((item) => item.id !== tag.id))}
            />
          ))}
        </AutoLayoutFlow>

        <AutoLayoutFlow className="pk-story-row">
          <Badge variant="yes" leadingVisual={PulseIcon}>
            Live {tags[0]?.count ?? 0}%
          </Badge>
          <CounterLabel
            count={(tags[0]?.count ?? 0) * 10}
            variant="brand"
            size="md"
            leadingVisual={FlameIcon}
            continuous
          />
          <Text variant="caption-1-regular" color="tertiary">
            Press Delete or Backspace while a Token is focused to remove it cleanly.
          </Text>
        </AutoLayoutFlow>
      </SmoothSurface>
    );
  },
};
