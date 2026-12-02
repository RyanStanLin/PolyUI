import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  CheckIcon,
  ChevronRightIcon,
  FlameIcon,
  PlusIcon,
  RocketIcon,
  SlidersIcon,
  StackIcon,
} from '@primer/octicons-react';
import { Button, IconButton } from '../../components/Button/Button';
import { Badge, CounterLabel } from '../../components/Badge/Badge';
import { SmoothSurface } from '../../components/SmoothSurface/SmoothSurface';
import { Text } from '../../components/Typography/Typography';
import { AutoLayoutFlow } from '../../components/AutoLayout/Flow';

const VISUAL_PRESETS = {
  none: undefined,
  RocketIcon,
  FlameIcon,
  PlusIcon,
  CheckIcon,
  ChevronRightIcon,
  SlidersIcon,
  StackIcon,
  BadgeNew: (
    <Badge variant="brand" size="xs">
      NEW
    </Badge>
  ),
};

const meta: Meta<typeof Button> = {
  title: 'Playgrounds & Docs/Button & IconButton',
  component: Button,
  subcomponents: { IconButton } as Record<string, React.ComponentType<unknown>>,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PolyUI `Button` with 100% Apple continuous corners, optional 3D bottom lip (`depth`), Primer-style composable slots (`leadingVisual`, `trailingVisual`, `trailingAction`, `count`), and automatic dynamic text / NumberFlow animations.',
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: [
        'brand',
        'primary',
        'secondary',
        'outline',
        'ghost',
        'grouped',
        'yes',
        'no',
        'critical',
        'combo',
        'team',
      ],
    },
    size: {
      control: 'inline-radio',
      options: ['xs', 'sm', 'md', 'lg', 'xl', '2xl'],
    },
    alignContent: {
      control: 'inline-radio',
      options: ['center', 'start', 'between'],
    },
    depth: { control: 'boolean' },
    pill: { control: 'boolean' },
    fullWidth: { control: 'boolean' },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
    inactive: { control: 'boolean' },
    smoothing: { control: { type: 'range', min: 0, max: 1, step: 0.1 } },
    count: { control: 'number' },
    leadingVisual: {
      options: Object.keys(VISUAL_PRESETS),
      mapping: VISUAL_PRESETS,
      control: 'select',
    },
    trailingVisual: {
      options: Object.keys(VISUAL_PRESETS),
      mapping: VISUAL_PRESETS,
      control: 'select',
    },
    trailingAction: {
      options: Object.keys(VISUAL_PRESETS),
      mapping: VISUAL_PRESETS,
      control: 'select',
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Playground: Story = {
  args: {
    variant: 'brand',
    size: 'xl',
    depth: true,
    pill: false,
    fullWidth: false,
    loading: false,
    disabled: false,
    inactive: false,
    alignContent: 'center',
    smoothing: 0.6,
    count: 12,
    leadingVisual: RocketIcon,
    trailingAction: ChevronRightIcon,
    children: 'Place Trade',
  },
  render: (args) => (
    <SmoothSurface
      radius="xl"
      border
      background="var(--pk-color-elevated)"
      clipClassName="pk-fnd-card"
    >
      <AutoLayoutFlow className="pk-story-row">
        <Button {...args} />
      </AutoLayoutFlow>
    </SmoothSurface>
  ),
};

export const PrimerSlotComposition: Story = {
  render: function Example() {
    const [phase, setPhase] = useState<'a' | 'b'>('a');
    const [votes, setVotes] = useState(24);

    return (
      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <Text variant="body-2-strong">
          Leading Visual, Trailing Visual, Trailing Action &amp; Live Label Morph
        </Text>
        <AutoLayoutFlow className="pk-story-row">
          <Button
            variant="brand"
            depth
            leadingVisual={RocketIcon}
            count={votes}
            onClick={() => {
              setPhase((p) => (p === 'a' ? 'b' : 'a'));
              setVotes((v) => v + 1);
            }}
          >
            {phase === 'a' ? 'TitleA' : 'TitleB'}
          </Button>

          <Button
            variant="outline"
            fullWidth
            alignContent="between"
            leadingVisual={
              <Badge variant="yes" size="xs">
                LIVE
              </Badge>
            }
            trailingVisual={<CounterLabel count={votes} size="xs" variant="secondary" />}
            trailingAction={ChevronRightIcon}
            onClick={() => setVotes((v) => v + 5)}
          >
            {phase === 'a' ? 'View Open Markets' : 'Explore Featured Pools'}
          </Button>

          <IconButton
            icon={SlidersIcon}
            variant="secondary"
            size="lg"
            aria-label="Filter preferences"
          />
        </AutoLayoutFlow>
      </SmoothSurface>
    );
  },
};
