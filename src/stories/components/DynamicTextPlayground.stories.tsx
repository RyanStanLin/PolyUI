import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { FlameIcon, PulseIcon, RocketIcon, TagIcon, ZapIcon } from '@primer/octicons-react';
import {
  AnimatedNumber,
  DynamicText,
  MorphText,
  NumberFlowGroup,
} from '../../components/DynamicContent/DynamicText';
import { Badge, CounterLabel, DeltaIndicator, Token } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { OutcomeButton } from '../../components/OutcomeButton/OutcomeButton';
import { SmoothSurface } from '../../components/SmoothSurface/SmoothSurface';
import { Heading, Text } from '../../components/Typography/Typography';
import { AutoLayoutFlow } from '../../components/AutoLayout/Flow';

const meta: Meta<typeof DynamicText> = {
  title: 'Playgrounds & Docs/DynamicText & NumberFlow',
  component: DynamicText,
  subcomponents: { AnimatedNumber, MorphText, Text, Heading } as Record<
    string,
    React.ComponentType<unknown>
  >,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Universal dynamic text transition engine powered by `@number-flow/react` for numbers/prices/counters and spring blur-morphing for unrelated text strings (`TitleA` -> `TitleB`).',
      },
    },
  },
  argTypes: {
    animate: { control: 'boolean' },
    continuous: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof DynamicText>;

const TITLES = ['TitleA', 'TitleB', 'Fed Rate Cut Q2 Outlook', 'BTC Above $100k Friday'];

const LABELS = ['Buy Contract', 'Confirm Order', 'Processing...', 'Position Filled'];

function DynamicPlaygroundView({
  animate = true,
  continuous = true,
}: {
  animate?: boolean;
  continuous?: boolean;
}) {
  const [idx, setIdx] = useState(0);
  const [priceCents, setPriceCents] = useState(35);
  const [volume, setVolume] = useState(2418920);
  const [count, setCount] = useState(12);

  const cycleAll = () => {
    setIdx((i) => (i + 1) % TITLES.length);
    setPriceCents((p) => (p === 35 ? 68 : p === 68 ? 49 : 35));
    setVolume((v) => v + 148250);
    setCount((c) => c + 3);
  };

  return (
    <AutoLayoutFlow className="pk-story-stack">
      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <AutoLayoutFlow className="pk-story-row">
          <Button variant="brand" depth leadingVisual={ZapIcon} onClick={cycleAll}>
            Cycle All Texts &amp; Numbers
          </Button>
          <Button variant="outline" onClick={() => setIdx((i) => (i === 0 ? 1 : 0))}>
            Toggle TitleA / TitleB
          </Button>
          <Button variant="secondary" count={count} onClick={() => setCount((c) => c + 1)}>
            {LABELS[idx % LABELS.length]}
          </Button>
        </AutoLayoutFlow>

        <Heading level={2} variant="heading-2-strong" animate={animate}>
          {TITLES[idx]}
        </Heading>

        <NumberFlowGroup>
          <AutoLayoutFlow className="pk-story-row">
            <Badge
              variant="brand"
              leadingVisual={PulseIcon}
              animate={animate}
              continuous={continuous}
            >
              {`${priceCents}%`}
            </Badge>
            <CounterLabel
              count={count}
              variant="primary"
              continuous={continuous}
              animate={animate}
            />
            <Token
              text={TITLES[idx]}
              variant="brand"
              leadingVisual={TagIcon}
              trailingVisual={<CounterLabel count={count} size="xs" variant="brand" />}
              animate={animate}
            />
            <DeltaIndicator
              value={`${priceCents - 30}%`}
              direction={priceCents >= 50 ? 'up' : 'down'}
            />
            <OutcomeButton
              label={idx % 2 === 0 ? 'Yes' : 'Buy Yes'}
              priceCents={priceCents}
              tone="yes"
              selected
              animate={animate}
            />
            <Text
              variant="heading-3-strong"
              color="primary"
              tabular
              animate={animate}
              continuous={continuous}
            >
              {`$${volume.toLocaleString('en-US')}`}
            </Text>
          </AutoLayoutFlow>
        </NumberFlowGroup>
      </SmoothSurface>
    </AutoLayoutFlow>
  );
}

export const Playground: Story = {
  args: {
    animate: true,
    continuous: true,
  },
  render: (args) => <DynamicPlaygroundView animate={args.animate} continuous={args.continuous} />,
};

export const PlainTextAndNumberTokens: Story = {
  render: function Example() {
    const [mode, setMode] = useState<'a' | 'b'>('a');
    return (
      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <AutoLayoutFlow className="pk-story-row">
          <Button
            variant="primary"
            leadingVisual={RocketIcon}
            trailingVisual={FlameIcon}
            onClick={() => setMode((m) => (m === 'a' ? 'b' : 'a'))}
          >
            {mode === 'a' ? 'Switch State A -> B' : 'Revert State B -> A'}
          </Button>
        </AutoLayoutFlow>
        <AutoLayoutFlow className="pk-story-row">
          <Token text={mode === 'a' ? 'TitleA' : 'TitleB'} variant="outline" size="lg" />
          <Badge variant={mode === 'a' ? 'yes' : 'no'}>
            {mode === 'a' ? 'Active Market' : 'Settled'}
          </Badge>
          <CounterLabel count={mode === 'a' ? 14 : 92} continuous />
        </AutoLayoutFlow>
      </SmoothSurface>
    );
  },
};
