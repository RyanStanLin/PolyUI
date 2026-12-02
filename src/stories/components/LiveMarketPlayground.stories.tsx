import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, CountdownCapsule, LivePriceMetrics, OutcomeButton } from '../../index';
import { AutoLayoutFlow } from '../../components/AutoLayout/Flow';

const meta = {
  title: 'Playgrounds & Docs/Live Market',
  component: CountdownCapsule,
  tags: ['autodocs'],
  args: { remainingSeconds: 191, totalSeconds: 300 },
} satisfies Meta<typeof CountdownCapsule>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Countdown: Story = {};

export const Metrics: Story = {
  render: () => (
    <LivePriceMetrics
      priceToBeat={60748.54}
      currentPrice={60738.51}
      deltaAmount={10.03}
      deltaPercent={0.02}
    />
  ),
};

const quotes = [
  { spot: 60738.51, odds: 48 },
  { spot: 60748.84, odds: 51 },
  { spot: 60758.72, odds: 64 },
  { spot: 60748.54, odds: 50 },
  { spot: 60707.21, odds: 36 },
];

function LiveMarketExample() {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [selected, setSelected] = useState<'yes' | 'no'>('yes');
  const [running, setRunning] = useState(false);
  const [timer, setTimer] = useState(191);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setQuoteIndex((index) => (index + 1) % quotes.length);
      setTimer((current) => Math.max(0, current - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [running]);
  const quote = quotes[quoteIndex];
  return (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-row">
        <LivePriceMetrics
          description="Bitcoin Up or Down · 5m"
          priceToBeat={60748.54}
          currentPrice={quote.spot}
        />
        <CountdownCapsule
          remainingSeconds={timer}
          totalSeconds={300}
          color="var(--pk-color-purple-500)"
          trackColor="var(--pk-color-purple-subtle)"
        />
      </AutoLayoutFlow>
      <AutoLayoutFlow className="pk-story-row">
        <OutcomeButton
          label="Yes"
          tone="yes"
          selected={selected === 'yes'}
          priceCents={quote.odds}
          colors={{ background: '#2468be', foreground: '#fff', depth: '#174b8e' }}
          onClick={() => setSelected('yes')}
        />
        <OutcomeButton
          label="No"
          tone="no"
          selected={selected === 'no'}
          priceCents={100 - quote.odds}
          colors={{ background: '#9b2861', foreground: '#fff', depth: '#6e1843' }}
          onClick={() => setSelected('no')}
        />
      </AutoLayoutFlow>
      <AutoLayoutFlow className="pk-story-row">
        <Button onClick={() => setQuoteIndex((index) => (index + 1) % quotes.length)}>
          Next quote
        </Button>
        <Button onClick={() => setRunning((value) => !value)}>
          {running ? 'Pause feed' : 'Start feed'}
        </Button>
      </AutoLayoutFlow>
    </AutoLayoutFlow>
  );
}

export const StreamingQuote: Story = { render: () => <LiveMarketExample /> };
