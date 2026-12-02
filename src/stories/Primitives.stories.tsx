import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  BookmarkIcon,
  CheckIcon,
  ChevronRightIcon,
  FlameIcon,
  GearIcon,
  PlusIcon,
  SearchIcon,
  ShareIcon,
  StackIcon,
} from '@primer/octicons-react';
import { Button, IconButton } from '../components/Button/Button';
import { OutcomeButton, QuickPresetChip } from '../components/OutcomeButton/OutcomeButton';
import { Badge, DeltaIndicator, LiveBadge, StreakPills } from '../components/Badge/Badge';
import { Avatar, AvatarStack } from '../components/Avatar/Avatar';
import { CapsuleFilterBar, CapsulePill } from '../components/CapsulePill/CapsulePill';
import { ProgressBar } from '../components/ProgressBar/ProgressBar';
import { SmoothSurface } from '../components/SmoothSurface/SmoothSurface';
import { Text } from '../components/Typography/Typography';
import { AutoLayoutFlow } from '../components/AutoLayout/Flow';

const meta: Meta = {
  title: 'Primitives/All Primitives',
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj;

export const ButtonsAndIconButtons: Story = {
  name: 'Button & IconButton',
  render: () => {
    const variants = [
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
    ] as const;

    const sizes = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

    return (
      <AutoLayoutFlow className="pk-story-stack">
        <AutoLayoutFlow className="pk-story-section-head">
          <Text variant="heading-2-strong">Button &amp; IconButton</Text>
          <Text variant="body-3-regular" color="secondary">
            All 11 semantic variants, 6 sizes, 60% continuous-corner geometry, Primer visual slots,
            and optional 3D bottom lip.
          </Text>
        </AutoLayoutFlow>

        <SmoothSurface
          radius="xl"
          border
          background="var(--pk-color-elevated)"
          clipClassName="pk-fnd-card"
        >
          <Text variant="body-2-strong">Variants (Standard &amp; 3D Depth)</Text>
          <AutoLayoutFlow className="pk-story-row">
            {variants.map((variant) => (
              <Button
                key={variant}
                variant={variant}
                size="md"
                teamColor={variant === 'team' ? 'var(--pk-color-chart-3)' : undefined}
                leadingIcon={variant === 'combo' ? StackIcon : undefined}
              >
                {variant}
              </Button>
            ))}
          </AutoLayoutFlow>
          <AutoLayoutFlow className="pk-story-row">
            {variants.map((variant) => (
              <Button
                key={`${variant}-depth`}
                variant={variant}
                size="md"
                depth
                teamColor={variant === 'team' ? 'var(--pk-color-chart-2)' : undefined}
                trailingIcon={ChevronRightIcon}
              >
                {variant}
              </Button>
            ))}
          </AutoLayoutFlow>
        </SmoothSurface>

        <SmoothSurface
          radius="xl"
          border
          background="var(--pk-color-elevated)"
          clipClassName="pk-fnd-card"
        >
          <Text variant="body-2-strong">Sizes, Pill, Loading &amp; Disabled</Text>
          <AutoLayoutFlow className="pk-story-row">
            {sizes.map((size) => (
              <Button key={size} variant="brand" size={size} depth>
                Size {size}
              </Button>
            ))}
          </AutoLayoutFlow>
          <AutoLayoutFlow className="pk-story-row">
            <Button variant="primary" size="md" pill>
              Pill Primary
            </Button>
            <Button variant="secondary" size="md" loading>
              Submitting
            </Button>
            <Button variant="brand" size="md" disabled>
              Disabled
            </Button>
            <IconButton icon={SearchIcon} aria-label="Search" variant="secondary" size="md" />
            <IconButton icon={BookmarkIcon} aria-label="Bookmark" variant="outline" size="md" />
            <IconButton icon={ShareIcon} aria-label="Share" variant="ghost" size="md" />
            <IconButton icon={GearIcon} aria-label="Settings" variant="grouped" size="md" />
            <IconButton icon={PlusIcon} aria-label="Add leg" variant="brand" size="md" pill />
          </AutoLayoutFlow>
        </SmoothSurface>
      </AutoLayoutFlow>
    );
  },
};

function OutcomePlayground() {
  const [selected, setSelected] = useState<'yes' | 'no' | 'sea' | 'sf'>('yes');
  const [preset, setPreset] = useState<string>('$50');

  return (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">OutcomeButton &amp; QuickPresetChip</Text>
        <Text variant="body-3-regular" color="secondary">
          Supports Percentage (64%), Cents (64¢), and Decimal (1.56) via global Odds toolbar.
        </Text>
      </AutoLayoutFlow>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <Text variant="body-2-strong">Binary &amp; Neutral Card Actions</Text>
        <AutoLayoutFlow className="pk-story-row">
          <OutcomeButton
            label="Yes"
            priceCents={64}
            tone="yes"
            squishOnSelection={false}
            selected={selected === 'yes'}
            onClick={() => setSelected('yes')}
          />
          <OutcomeButton
            label="No"
            priceCents={36}
            tone="no"
            squishOnSelection={false}
            selected={selected === 'no'}
            onClick={() => setSelected('no')}
          />
          <OutcomeButton
            label="SEA"
            priceCents={58}
            tone="team"
            teamColor="var(--pk-color-chart-3)"
            alwaysColored
            squishOnSelection={false}
            selected={selected === 'sea'}
            onClick={() => setSelected('sea')}
          />
          <OutcomeButton
            label="SF"
            priceCents={42}
            tone="team"
            teamColor="var(--pk-color-buttons-critical)"
            alwaysColored
            squishOnSelection={false}
            selected={selected === 'sf'}
            onClick={() => setSelected('sf')}
          />
        </AutoLayoutFlow>

        <Text variant="body-2-strong">Format Override Comparison</Text>
        <AutoLayoutFlow className="pk-story-row">
          <OutcomeButton
            label="Yes"
            priceCents={64}
            tone="yes"
            alwaysColored
            oddsFormat="percentage"
          />
          <OutcomeButton label="Yes" priceCents={64} tone="yes" alwaysColored oddsFormat="price" />
          <OutcomeButton
            label="Yes"
            priceCents={64}
            tone="yes"
            alwaysColored
            oddsFormat="decimal"
          />
          <OutcomeButton label="Settled" priceCents={null} tone="neutral" disabled />
        </AutoLayoutFlow>

        <Text variant="body-2-strong">QuickPresetChip (Trade Ticket)</Text>
        <AutoLayoutFlow className="pk-story-row">
          {['+$1', '+$10', '$50', '$100', 'Max'].map((chip) => (
            <QuickPresetChip
              key={chip}
              label={chip}
              active={preset === chip}
              onClick={() => setPreset(chip)}
            />
          ))}
        </AutoLayoutFlow>
      </SmoothSurface>
    </AutoLayoutFlow>
  );
}

export const OutcomesAndChips: Story = {
  name: 'OutcomeButton & QuickPresetChip',
  render: () => <OutcomePlayground />,
};

export const BadgesAndIndicators: Story = {
  name: 'Badge, LiveBadge, Delta & Streak',
  render: () => (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">Badges, Deltas &amp; Streaks</Text>
        <Text variant="body-3-regular" color="secondary">
          Semantic pills, Octicon-prefixed status badges, and BTC 5m streak pills.
        </Text>
      </AutoLayoutFlow>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <AutoLayoutFlow className="pk-story-row">
          <Badge variant="brand">Trending</Badge>
          <Badge variant="neutral">Economics</Badge>
          <Badge variant="inverted">Pro</Badge>
          <Badge variant="yes" icon={CheckIcon}>
            Resolved Yes
          </Badge>
          <Badge variant="no">No 36%</Badge>
          <Badge variant="critical" icon={FlameIcon}>
            Breaking
          </Badge>
          <Badge variant="warning">Paused</Badge>
          <Badge variant="media" pill>
            FEATURED
          </Badge>
        </AutoLayoutFlow>

        <AutoLayoutFlow className="pk-story-row">
          <LiveBadge />
          <DeltaIndicator value="+8%" direction="up" />
          <DeltaIndicator value="-4%" direction="down" />
          <DeltaIndicator value="0%" direction="flat" />
          <StreakPills outcomes={['up', 'up', 'down', 'up', 'up']} />
        </AutoLayoutFlow>
      </SmoothSurface>
    </AutoLayoutFlow>
  ),
};

export const AvatarsAndStacks: Story = {
  name: 'Avatar & AvatarStack',
  render: () => (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">Avatar &amp; AvatarStack</Text>
        <Text variant="body-3-regular" color="secondary">
          60% continuous-corner event thumbnails and circular overlapping trader/participant stacks.
        </Text>
      </AutoLayoutFlow>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <AutoLayoutFlow className="pk-story-row">
          {(['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const).map((size) => (
            <Avatar
              key={size}
              alt="Bitcoin"
              fallback="BTC"
              size={size}
              shape="square"
              bgColor="var(--pk-color-chart-crypto)"
              textColor="var(--pk-color-fixed-white)"
            />
          ))}
        </AutoLayoutFlow>

        <AutoLayoutFlow className="pk-story-row">
          <Avatar
            alt="Seattle"
            fallback="SEA"
            size="xl"
            shape="circle"
            bgColor="var(--pk-color-chart-3)"
            textColor="var(--pk-color-fixed-white)"
          />
          <Avatar
            alt="San Francisco"
            fallback="SF"
            size="xl"
            shape="circle"
            bgColor="var(--pk-color-buttons-critical)"
            textColor="var(--pk-color-fixed-white)"
          />
          <AvatarStack
            size="sm"
            items={[
              { alt: 'Alice', fallback: 'AL', bgColor: 'var(--pk-color-brand-subtle)' },
              { alt: 'Ben', fallback: 'BN', bgColor: 'var(--pk-color-green-subtle)' },
              { alt: 'Clara', fallback: 'CL', bgColor: 'var(--pk-color-red-subtle)' },
            ]}
          />
        </AutoLayoutFlow>
      </SmoothSurface>
    </AutoLayoutFlow>
  ),
};

function CapsuleAndProgressPlayground() {
  const [filter, setFilter] = useState('all');

  return (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">CapsulePill, FilterBar &amp; ProgressBar</Text>
        <Text variant="body-3-regular" color="secondary">
          Polymarket US category filter pills and probability depth bars.
        </Text>
      </AutoLayoutFlow>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <CapsuleFilterBar
          value={filter}
          onChange={setFilter}
          options={[
            { id: 'all', label: 'All Markets', count: 48 },
            { id: 'politics', label: 'Politics', count: 14 },
            { id: 'crypto', label: 'Crypto', count: 12 },
            { id: 'sports', label: 'NFL', count: 22 },
            { id: 'ended', label: 'Settled', disabled: true },
          ]}
        />

        <AutoLayoutFlow className="pk-story-row">
          <CapsulePill selected>Active Standalone</CapsulePill>
          <CapsulePill>Unselected Standalone</CapsulePill>
        </AutoLayoutFlow>

        <AutoLayoutFlow className="pk-story-stack">
          <ProgressBar value={68} tone="yes" size="md" label="Yes probability" />
          <ProgressBar value={54} tone="brand" size="md" label="Brand probability" />
          <ProgressBar value={32} tone="no" size="thin" label="No probability" />
          <ProgressBar value={80} tone="purple" size="thin" label="Purple probability" />
        </AutoLayoutFlow>
      </SmoothSurface>
    </AutoLayoutFlow>
  );
}

export const CapsulesAndProgress: Story = {
  name: 'CapsuleFilterBar & ProgressBar',
  render: () => <CapsuleAndProgressPlayground />,
};
