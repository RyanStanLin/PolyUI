import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  ClockIcon,
  GraphIcon,
  MailIcon,
  MoonIcon,
  SlidersIcon,
  SunIcon,
} from '@primer/octicons-react';
import {
  CurrencyInput,
  FormField,
  SearchInput,
  StepperInput,
  TextInput,
  Textarea,
} from '../components/Input/Input';
import { Checkbox, RadioGroup, Slider, Switch } from '../components/FormControls/FormControls';
import { DropdownMenu, Select } from '../components/Select/Select';
import { SegmentedControl, Tabs } from '../components/Tabs/Tabs';
import { Accordion, ResolutionTimeline } from '../components/Accordion/Accordion';
import { Button } from '../components/Button/Button';
import { SmoothSurface } from '../components/SmoothSurface/SmoothSurface';
import { Text } from '../components/Typography/Typography';
import { AutoLayoutFlow } from '../components/AutoLayout/Flow';

const meta: Meta = {
  title: 'Controls/All Controls',
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj;

function InputsPlayground() {
  const [email, setEmail] = useState('trader@polymarket.us');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [amount, setAmount] = useState(100);
  const [limitCents, setLimitCents] = useState(64);
  const [shares, setShares] = useState(150);

  return (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">Inputs, Search, Currency &amp; Stepper</Text>
        <Text variant="body-3-regular" color="secondary">
          60% continuous-corner fields, slash-hint search, condensed currency input, and stepper
          controls.
        </Text>
      </AutoLayoutFlow>

      <AutoLayoutFlow className="pk-story-grid">
        <SmoothSurface
          radius="xl"
          border
          background="var(--pk-color-elevated)"
          clipClassName="pk-fnd-card"
        >
          <FormField label="Email Address" hint="Used for settlement alerts" required>
            {(props) => (
              <TextInput
                {...props}
                leadingIcon={MailIcon}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            )}
          </FormField>

          <FormField label="Order Size Limit" error="Maximum single order is $5,000">
            {(props) => <TextInput {...props} defaultValue="10,000" invalid />}
          </FormField>

          <FormField label="Strategy Note">
            {(props) => (
              <Textarea
                {...props}
                rows={3}
                placeholder="Write optional note..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            )}
          </FormField>
        </SmoothSurface>

        <SmoothSurface
          radius="xl"
          border
          background="var(--pk-color-elevated)"
          clipClassName="pk-fnd-card"
        >
          <SearchInput value={search} onChange={setSearch} placeholder="Search markets" />

          <Text variant="body-3-strong">Currency Input</Text>
          <CurrencyInput value={amount} onChange={setAmount} />

          <Text variant="body-3-strong">Limit Price &amp; Share Stepper</Text>
          <StepperInput
            value={limitCents}
            onChange={setLimitCents}
            min={1}
            max={99}
            suffix="¢"
            ariaLabel="Limit price"
          />
          <StepperInput
            value={shares}
            onChange={setShares}
            min={0}
            step={10}
            suffix="shares"
            ariaLabel="Share quantity"
          />
        </SmoothSurface>
      </AutoLayoutFlow>
    </AutoLayoutFlow>
  );
}

export const TextAndNumericInputs: Story = {
  name: 'Text, Search, Currency & Stepper',
  render: () => <InputsPlayground />,
};

function SelectionControlsPlayground() {
  const [checked, setChecked] = useState(true);
  const [indeterminate, setIndeterminate] = useState(true);
  const [orderType, setOrderType] = useState('gtc');
  const [quickTrade, setQuickTrade] = useState(true);
  const [prob, setProb] = useState(64);

  return (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">Checkbox, RadioGroup, Switch &amp; Slider</Text>
        <Text variant="body-3-regular" color="secondary">
          Interactive selection controls powered by accessible native inputs and 60%
          continuous-corners.
        </Text>
      </AutoLayoutFlow>

      <AutoLayoutFlow className="pk-story-grid">
        <SmoothSurface
          radius="xl"
          border
          background="var(--pk-color-elevated)"
          clipClassName="pk-fnd-card"
        >
          <Checkbox
            label="Receive trade confirmation"
            description="Instant fill notice in session log"
            checked={checked}
            onChange={setChecked}
          />
          <Checkbox
            label="Select all watchlist categories"
            checked={false}
            indeterminate={indeterminate}
            onChange={(next) => {
              setIndeterminate(false);
              setChecked(next);
            }}
          />
          <Switch
            label="One-click order submit"
            description="Skip review confirmation step"
            checked={quickTrade}
            onChange={setQuickTrade}
          />
        </SmoothSurface>

        <SmoothSurface
          radius="xl"
          border
          background="var(--pk-color-elevated)"
          clipClassName="pk-fnd-card"
        >
          <RadioGroup
            name="expiry"
            legend="Order Expiry"
            value={orderType}
            onChange={setOrderType}
            options={[
              {
                value: 'gtc',
                label: 'Good Til Cancelled',
                description: 'Remains open until filled',
              },
              { value: 'day', label: 'End of Day', description: 'Expires at 11:59 PM ET' },
              { value: 'ioc', label: 'Immediate or Cancel' },
            ]}
          />

          <Slider
            label="Target Probability"
            value={prob}
            min={1}
            max={99}
            ticks={[1, 25, 50, 75, 99]}
            onChange={setProb}
            formatValue={(v) => `${v}%`}
          />
        </SmoothSurface>
      </AutoLayoutFlow>
    </AutoLayoutFlow>
  );
}

export const SelectionControls: Story = {
  name: 'Checkbox, Radio, Switch & Slider',
  render: () => <SelectionControlsPlayground />,
};

function MenusAndTabsPlayground() {
  const [orderMode, setOrderMode] = useState('market');
  const [expiry, setExpiry] = useState('gtc');
  const [side, setSide] = useState('buy');
  const [tab, setTab] = useState('book');
  const [themePick, setThemePick] = useState('light');

  return (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">Select, DropdownMenu, Tabs &amp; SegmentedControl</Text>
        <Text variant="body-3-regular" color="secondary">
          Nested preference menus, gliding tab underline, and pill segmented controls.
        </Text>
      </AutoLayoutFlow>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <AutoLayoutFlow className="pk-story-row">
          <Select
            variant="inline"
            value={orderMode}
            onChange={setOrderMode}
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
              { value: 'gtc', label: 'Good Til Cancelled', icon: ClockIcon },
              { value: 'day', label: 'End of Day' },
              { value: 'ioc', label: 'Immediate or Cancel' },
            ]}
          />

          <DropdownMenu
            align="start"
            trigger={({ onClick, ...aria }) => (
              <Button
                variant="outline"
                size="md"
                leadingIcon={SlidersIcon}
                onClick={onClick}
                {...aria}
              >
                Preferences
              </Button>
            )}
            items={[
              {
                id: 'theme',
                label: 'Theme',
                icon: themePick === 'dark' ? MoonIcon : SunIcon,
                children: [
                  {
                    id: 'light',
                    label: 'Light',
                    checked: themePick === 'light',
                    onSelect: () => setThemePick('light'),
                  },
                  {
                    id: 'dark',
                    label: 'Dark',
                    checked: themePick === 'dark',
                    onSelect: () => setThemePick('dark'),
                  },
                ],
              },
              { id: 'sep-1', label: '', type: 'separator' },
              { id: 'fees', label: 'Fee Schedule', onSelect: () => {} },
            ]}
          />
        </AutoLayoutFlow>

        <SegmentedControl
          value={side}
          onChange={setSide}
          size="md"
          options={[
            { id: 'buy', label: 'Buy', tone: 'yes' },
            { id: 'sell', label: 'Sell', tone: 'no', count: 3 },
          ]}
        />

        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            {
              id: 'book',
              label: 'Order Book',
              icon: GraphIcon,
              content: (
                <Text variant="body-3-regular" color="secondary">
                  Live bid/ask liquidity ladder panel content.
                </Text>
              ),
            },
            {
              id: 'graph',
              label: 'Graph',
              count: 24,
              content: (
                <Text variant="body-3-regular" color="secondary">
                  Historical probability trajectory panel content.
                </Text>
              ),
            },
            {
              id: 'about',
              label: 'About',
              content: (
                <Text variant="body-3-regular" color="secondary">
                  Contract resolution source details.
                </Text>
              ),
            },
          ]}
        />
      </SmoothSurface>
    </AutoLayoutFlow>
  );
}

export const MenusAndTabs: Story = {
  name: 'Select, DropdownMenu, Tabs & SegmentedControl',
  render: () => <MenusAndTabsPlayground />,
};

export const AccordionsAndTimelines: Story = {
  name: 'Accordion & ResolutionTimeline',
  render: () => {
    const timelineSteps = [
      {
        id: 'open',
        title: 'Market Listed',
        subtitle: 'Jan 12 · 9:00 AM ET',
        status: 'completed' as const,
      },
      {
        id: 'trading',
        title: 'Active Trading',
        subtitle: 'Continuous limit & market orders',
        status: 'completed' as const,
      },
      {
        id: 'resolve',
        title: 'Official Determination',
        subtitle: 'Verified government source',
        status: 'upcoming' as const,
      },
    ];

    return (
      <AutoLayoutFlow className="pk-story-stack">
        <AutoLayoutFlow className="pk-story-section-head">
          <Text variant="heading-2-strong">Accordion &amp; ResolutionTimeline</Text>
          <Text variant="body-3-regular" color="secondary">
            Market rules disclosure rows and inline/vertical payout timelines.
          </Text>
        </AutoLayoutFlow>

        <SmoothSurface
          radius="xl"
          border
          background="var(--pk-color-elevated)"
          clipClassName="pk-fnd-card"
        >
          <Accordion
            items={[
              {
                id: 'rules',
                title: 'Market Rules',
                defaultOpen: true,
                content: (
                  <Text variant="body-3-regular" color="secondary">
                    Resolves Yes if the U.S. federal government experiences a funding lapse before
                    the deadline.
                  </Text>
                ),
              },
              {
                id: 'timeline',
                title: 'Timeline & Payout',
                trailingAdornment: <ResolutionTimeline steps={timelineSteps} mode="inline" />,
                content: <ResolutionTimeline steps={timelineSteps} mode="vertical" />,
              },
              {
                id: 'faq',
                title: 'FAQ',
                content: (
                  <Text variant="body-3-regular" color="secondary">
                    Winning shares settle automatically at $1.00 USD upon resolution.
                  </Text>
                ),
              },
            ]}
          />
        </SmoothSurface>
      </AutoLayoutFlow>
    );
  },
};
