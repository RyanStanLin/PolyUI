import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ChevronRightIcon, RocketIcon, TagIcon } from '@primer/octicons-react';
import { PolyThemeProvider, usePolyTheme } from '../providers/PolyThemeProvider';
import { Button } from './Button/Button';
import { Badge, CounterLabel, LiveBadge, StreakPills, Token } from './Badge/Badge';
import { OutcomeButton } from './OutcomeButton/OutcomeButton';
import { Accordion } from './Accordion/Accordion';
import { CapsuleFilterBar } from './CapsulePill/CapsulePill';
import { DynamicText } from './DynamicContent/DynamicText';
import { CurrencyInput, FormField, StepperInput, TextInput } from './Input/Input';
import { Checkbox, RadioGroup, Slider, Switch } from './FormControls/FormControls';
import { ActionList, ActionMenu, DropdownMenu, Select } from './Select/Select';
import { SegmentedControl, Tabs } from './Tabs/Tabs';

function ThemeProbe() {
  const { theme, setTheme, oddsFormat, setOddsFormat } = usePolyTheme();
  return (
    <div>
      <button type="button" onClick={() => setTheme('dark')}>
        Switch Dark
      </button>
      <button type="button" onClick={() => setOddsFormat('price')}>
        Switch Price
      </button>
      <span data-testid="state">
        {theme}:{oddsFormat}
      </span>
      <OutcomeButton label="Yes" priceCents={64} tone="yes" />
    </div>
  );
}

describe('PolyThemeProvider & Primitives', () => {
  it('switches light/dark theme and oddsFormat across context and DOM attributes', () => {
    render(
      <PolyThemeProvider defaultTheme="light" defaultOddsFormat="percentage" applyToDocument>
        <ThemeProbe />
      </PolyThemeProvider>,
    );

    expect(screen.getByTestId('state')).toHaveTextContent('light:percentage');
    expect(screen.getByRole('button', { name: /Yes.*64%/i })).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('light');

    fireEvent.click(screen.getByRole('button', { name: 'Switch Dark' }));
    fireEvent.click(screen.getByRole('button', { name: 'Switch Price' }));

    expect(screen.getByTestId('state')).toHaveTextContent('dark:price');
    expect(screen.getByRole('button', { name: /Yes.*64¢/i })).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.documentElement.dataset.oddsFormat).toBe('price');
  });

  it('sets disabled and aria-busy on loading Button', () => {
    const onClick = vi.fn();
    render(
      <Button variant="brand" loading onClick={onClick}>
        Submit
      </Button>,
    );
    const btn = screen.getByRole('button', { name: /Submit/i });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
  });

  it('renders 3D depth buttons as two-layer squircles with 100% smooth borders across colored and secondary variants and renders padded StreakPills', () => {
    const { container } = render(
      <div>
        <Button variant="brand" depth>
          Brand Depth
        </Button>
        <Button variant="secondary" depth>
          Secondary Depth
        </Button>
        <Button variant="ghost">Ghost Action</Button>
        <StreakPills outcomes={['up', 'down']} />
      </div>,
    );

    const brandBtn = screen.getByRole('button', { name: 'Brand Depth' });
    const secBtn = screen.getByRole('button', { name: 'Secondary Depth' });
    const ghostBtn = screen.getByRole('button', { name: 'Ghost Action' });

    expect(brandBtn).toHaveAttribute('data-depth', 'true');
    expect(brandBtn).toHaveAttribute('data-border', 'true');
    expect(brandBtn.querySelector('.pk-squircle__face-cap')).toBeInTheDocument();

    expect(secBtn).toHaveAttribute('data-depth', 'true');
    expect(secBtn).toHaveAttribute('data-border', 'true');
    expect(secBtn.querySelector('.pk-squircle__face-cap')).toBeInTheDocument();

    expect(ghostBtn).not.toHaveAttribute('data-border');

    expect(container.querySelector('.pk-streak__inner')).toBeInTheDocument();
    expect(container.querySelectorAll('.pk-streak__item-clip')).toHaveLength(2);
  });
});

describe('Inputs & FormControls Accessibility', () => {
  it('wires FormField hint/error to input aria-describedby and aria-invalid', () => {
    render(
      <FormField label="Email" hint="Work email" error="Required field" required>
        {(props) => <TextInput {...props} />}
      </FormField>,
    );
    const input = screen.getByLabelText(/Email/);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.getAttribute('aria-describedby')).toMatch(/hint/);
    expect(screen.getByRole('alert')).toHaveTextContent('Required field');
  });

  it('supports StepperInput arrow keys and CurrencyInput parsing', () => {
    function NumericHarness() {
      const [price, setPrice] = useState(50);
      const [usd, setUsd] = useState(0);
      return (
        <div>
          <StepperInput
            value={price}
            onChange={setPrice}
            min={1}
            max={99}
            ariaLabel="Limit"
          />
          <CurrencyInput value={usd} onChange={setUsd} ariaLabel="USD Amount" />
          <span data-testid="num-out">
            {price}:{usd}
          </span>
        </div>
      );
    }

    render(<NumericHarness />);
    const stepper = screen.getByLabelText('Limit');
    fireEvent.keyDown(stepper, { key: 'ArrowUp' });
    fireEvent.click(screen.getByRole('button', { name: 'Increase' }));
    fireEvent.change(screen.getByLabelText('USD Amount'), { target: { value: '25' } });
    expect(screen.getByTestId('num-out')).toHaveTextContent('52:25');
  });

  it('handles Checkbox indeterminate state, Switch role, RadioGroup, and Slider', () => {
    function SelectionHarness() {
      const [indet, setIndet] = useState(true);
      const [checked, setChecked] = useState(false);
      const [sw, setSw] = useState(false);
      const [rad, setRad] = useState('gtc');
      const [slider, setSlider] = useState(60);
      return (
        <div>
          <Checkbox
            label="Select all"
            checked={checked}
            indeterminate={indet}
            onChange={(next) => {
              setIndet(false);
              setChecked(next);
            }}
          />
          <Switch label="Instant" checked={sw} onChange={setSw} />
          <RadioGroup
            name="exp"
            value={rad}
            onChange={setRad}
            options={[
              { value: 'gtc', label: 'GTC' },
              { value: 'day', label: 'Day' },
            ]}
          />
          <Slider label="Slippage" value={slider} onChange={setSlider} />
        </div>
      );
    }

    render(<SelectionHarness />);
    const cb = screen.getByRole('checkbox', { name: 'Select all' }) as HTMLInputElement;
    expect(cb.indeterminate).toBe(true);
    fireEvent.click(cb);
    expect(cb.checked).toBe(true);

    const switchEl = screen.getByRole('switch', { name: 'Instant' });
    fireEvent.click(switchEl);
    expect(switchEl).toBeChecked();

    fireEvent.click(screen.getByRole('radio', { name: 'Day' }));
    expect(screen.getByRole('radio', { name: 'Day' })).toBeChecked();

    expect(screen.getByRole('slider', { name: 'Slippage' })).toHaveAttribute(
      'aria-valuetext',
      '60%',
    );
  });
});

describe('Select, DropdownMenu, Tabs & SegmentedControl', () => {
  it('navigates nested DropdownMenu submenus and closes with Escape', () => {
    const onSelectDark = vi.fn();
    render(
      <DropdownMenu
        trigger={({ onClick, ...aria }) => (
          <button type="button" onClick={onClick} {...aria}>
            Open Menu
          </button>
        )}
        items={[
          {
            id: 'theme',
            label: 'Theme',
            children: [
              { id: 'light', label: 'Light' },
              { id: 'dark', label: 'Dark', onSelect: onSelectDark },
            ],
          },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open Menu' }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Theme/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Dark/i }));
    expect(onSelectDark).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('supports Select option picking and keyboard Tabs navigation', () => {
    const onChangeSelect = vi.fn();
    render(
      <div>
        <Select
          variant="field"
          value="a"
          onChange={onChangeSelect}
          ariaLabel="Mode"
          options={[
            { value: 'a', label: 'Market' },
            { value: 'b', label: 'Limit' },
          ]}
        />
        <Tabs
          items={[
            { id: 't1', label: 'Order Book', content: <span>Book Panel</span> },
            { id: 't2', label: 'Graph', content: <span>Graph Panel</span> },
          ]}
        />
        <SegmentedControl
          value="buy"
          onChange={() => { }}
          options={[
            { id: 'buy', label: 'Buy' },
            { id: 'sell', label: 'Sell' },
          ]}
        />
      </div>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Mode' }));
    fireEvent.click(screen.getByRole('option', { name: 'Limit' }));
    expect(onChangeSelect).toHaveBeenCalledWith('b');

    const tab1 = screen.getByRole('tab', { name: 'Order Book' });
    tab1.focus();
    fireEvent.keyDown(tab1, { key: 'ArrowRight' });
    expect(screen.getByText('Graph Panel')).toBeVisible();
  });

  it('keeps borders on both selected colored and unselected OutcomeButtons and separates 3D depth plate', () => {
    function BinaryToggleHarness() {
      const [side, setSide] = useState<'yes' | 'no'>('yes');
      return (
        <div>
          <OutcomeButton
            label="Yes"
            priceCents={64}
            tone="yes"
            selected={side === 'yes'}
            onClick={() => setSide('yes')}
          />
          <OutcomeButton
            label="No"
            priceCents={36}
            tone="no"
            selected={side === 'no'}
            onClick={() => setSide('no')}
          />
          <Button variant="primary" depth>
            Depth Action
          </Button>
        </div>
      );
    }

    const { container } = render(<BinaryToggleHarness />);
    const yesBtn = screen.getByRole('button', { name: /Yes/i });
    const noBtn = screen.getByRole('button', { name: /No/i });

    expect(yesBtn).toHaveAttribute('data-border', 'true');
    expect(noBtn).toHaveAttribute('data-border', 'true');

    fireEvent.click(noBtn);
    expect(yesBtn).toHaveAttribute('data-border', 'true');
    expect(noBtn).toHaveAttribute('data-border', 'true');
    expect(container.querySelector('.pk-squircle__depth-plate')).toBeInTheDocument();
  });

  it('renders single CurrencyInput value, Switch/Checkbox motion hooks, CapsuleFilterBar travel chrome, Accordion toggle, Badge & LiveBadge', () => {
    function MiscHarness() {
      const [usd, setUsd] = useState(0);
      const [cap, setCap] = useState('all');
      return (
        <div>
          <CurrencyInput value={usd} onChange={setUsd} ariaLabel="Ticket Amount" />
          <CapsuleFilterBar
            value={cap}
            onChange={setCap}
            options={[
              { id: 'all', label: 'All', count: 12 },
              { id: 'live', label: 'Live', count: 3 },
            ]}
          />
          <Accordion
            exclusiveGroupName="faq"
            items={[
              { id: 'a1', title: 'Rules', defaultOpen: true, content: <span>Rule details</span> },
              { id: 'a2', title: 'Payout', content: <span>Payout details</span> },
            ]}
          />
          <Badge variant="brand">PRO</Badge>
          <LiveBadge label="Live" />
        </div>
      );
    }

    const { container } = render(<MiscHarness />);
    const currencyInput = screen.getByLabelText('Ticket Amount') as HTMLInputElement;
    expect(currencyInput.value).toBe('0');
    expect(container.querySelector('.pk-currency--zero')).toBeInTheDocument();

    expect(container.querySelector('[data-capsule-travel]')).toBeInTheDocument();
    expect(container.querySelector('.pk-badge__inner')).toBeInTheDocument();
    expect(container.querySelector('.pk-live-dot')).toBeInTheDocument();

    const rulesBtn = screen.getByRole('button', { name: 'Rules' });
    const payoutBtn = screen.getByRole('button', { name: 'Payout' });
    expect(rulesBtn).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(payoutBtn);
    expect(payoutBtn).toHaveAttribute('aria-expanded', 'true');
    expect(rulesBtn).toHaveAttribute('aria-expanded', 'false');
  });

  it('supports Primer-style Token, CounterLabel, ActionMenu, leading/trailing visuals, and DynamicText transitions', () => {
    function ComposableHarness() {
      const [title, setTitle] = useState('TitleA');
      const [count, setCount] = useState(5);
      const [sort, setSort] = useState('vol');
      const [removed, setRemoved] = useState(false);

      return (
        <div>
          <Button
            variant="brand"
            leadingVisual={RocketIcon}
            trailingAction={ChevronRightIcon}
            count={count}
            data-testid="cycle-btn"
            onClick={() => {
              setTitle((t) => (t === 'TitleA' ? 'TitleB' : 'TitleA'));
              setCount((c) => c + 1);
            }}
          >
            {title}
          </Button>
          {!removed && (
            <Token
              text={title}
              leadingVisual={TagIcon}
              trailingVisual={<CounterLabel count={count} size="xs" />}
              onRemove={() => setRemoved(true)}
            />
          )}
          <DynamicText>{title}</DynamicText>
          <ActionMenu>
            <ActionMenu.Button variant="outline">Sort: {sort}</ActionMenu.Button>
            <ActionMenu.Overlay>
              <ActionList selectionVariant="single">
                <ActionList.Item selected={sort === 'vol'} onSelect={() => setSort('vol')}>
                  Volume
                </ActionList.Item>
                <ActionList.Item selected={sort === 'liq'} onSelect={() => setSort('liq')}>
                  Liquidity
                </ActionList.Item>
              </ActionList>
            </ActionMenu.Overlay>
          </ActionMenu>
        </div>
      );
    }

    render(<ComposableHarness />);
    const cycleBtn = screen.getByTestId('cycle-btn');
    expect(cycleBtn).toHaveTextContent(/TitleA/);
    expect(screen.getAllByText('5').length).toBeGreaterThanOrEqual(2);

    fireEvent.click(cycleBtn);
    expect(cycleBtn).toHaveTextContent(/TitleB/);
    expect(screen.getAllByText('6').length).toBeGreaterThanOrEqual(2);

    fireEvent.click(screen.getByRole('button', { name: /Sort: vol/i }));
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Liquidity' }));
    expect(screen.getByRole('button', { name: /Sort: liq/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove TitleB' }));
    expect(screen.queryByRole('button', { name: 'Remove TitleB' })).not.toBeInTheDocument();
  });
});
