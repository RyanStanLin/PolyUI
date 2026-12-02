import { useState, type ComponentType } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  AlertIcon,
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  BellIcon,
  BookmarkIcon,
  CheckCircleFillIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  CodeIcon,
  CopyIcon,
  CreditCardIcon,
  DeviceMobileIcon,
  EyeIcon,
  FlameIcon,
  GearIcon,
  GraphIcon,
  HomeIcon,
  InfoIcon,
  LockIcon,
  MoonIcon,
  PersonIcon,
  PlusIcon,
  PulseIcon,
  QuestionIcon,
  SearchIcon,
  ShareIcon,
  ShieldCheckIcon,
  SlidersIcon,
  StackIcon,
  SunIcon,
  ThreeBarsIcon,
  XCircleFillIcon,
  XIcon,
} from '@primer/octicons-react';
import { PolyThemeProvider } from '../providers/PolyThemeProvider';
import { SmoothSurface } from '../components/SmoothSurface/SmoothSurface';
import { Text } from '../components/Typography/Typography';
import { Icon, type OcticonProps } from '../components/Icon/Icon';
import { Button } from '../components/Button/Button';
import { Badge } from '../components/Badge/Badge';
import { Slider } from '../components/FormControls/FormControls';
import { SPACE_VAR_MAP, type RadiusToken, type TypographyVariant } from '../tokens';
import './Foundations.css';
import { AutoLayoutFlow } from '../components/AutoLayout/Flow';

const meta: Meta = {
  title: 'Foundations/Overview',
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj;

const SURFACE_SWATCHES = [
  { name: 'Surface', varName: '--pk-color-surface', token: 'var(--pk-color-surface)' },
  { name: 'Grouped', varName: '--pk-color-grouped', token: 'var(--pk-color-grouped)' },
  { name: 'Elevated', varName: '--pk-color-elevated', token: 'var(--pk-color-elevated)' },
  {
    name: 'Grouped Elevated',
    varName: '--pk-color-grouped-elevated',
    token: 'var(--pk-color-grouped-elevated)',
  },
  { name: 'Inverted', varName: '--pk-color-inverted', token: 'var(--pk-color-inverted)' },
  { name: 'Border', varName: '--pk-color-border-solid', token: 'var(--pk-color-border-solid)' },
];

const ACCENT_SWATCHES = [
  {
    name: 'Brand 500',
    varName: '--pk-color-buttons-brand',
    token: 'var(--pk-color-buttons-brand)',
  },
  {
    name: 'Brand Subtle',
    varName: '--pk-color-brand-subtle',
    token: 'var(--pk-color-brand-subtle)',
  },
  {
    name: 'Yes (Green 600)',
    varName: '--pk-color-buttons-yes',
    token: 'var(--pk-color-buttons-yes)',
  },
  { name: 'Yes Subtle', varName: '--pk-color-green-subtle', token: 'var(--pk-color-green-subtle)' },
  { name: 'No (Red 600)', varName: '--pk-color-buttons-no', token: 'var(--pk-color-buttons-no)' },
  { name: 'No Subtle', varName: '--pk-color-red-subtle', token: 'var(--pk-color-red-subtle)' },
  {
    name: 'Critical / Live',
    varName: '--pk-color-buttons-critical',
    token: 'var(--pk-color-buttons-critical)',
  },
  { name: 'Warning Gold', varName: '--pk-color-yellow-500', token: 'var(--pk-color-yellow-500)' },
  { name: 'Crypto BTC', varName: '--pk-color-chart-crypto', token: 'var(--pk-color-chart-crypto)' },
  { name: 'Chart 2 Purple', varName: '--pk-color-chart-2', token: 'var(--pk-color-chart-2)' },
  { name: 'Chart 3 Teal', varName: '--pk-color-chart-3', token: 'var(--pk-color-chart-3)' },
  {
    name: 'Ask Depth Fill',
    varName: '--pk-color-orderbook-ask-fill',
    token: 'var(--pk-color-orderbook-ask-fill)',
  },
  {
    name: 'Bid Depth Fill',
    varName: '--pk-color-orderbook-bid-fill',
    token: 'var(--pk-color-orderbook-bid-fill)',
  },
];

function ColorMatrixPanel({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <PolyThemeProvider theme={theme} applyToDocument={false}>
      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-surface)"
        clipClassName="pk-fnd-card"
        style={{ color: 'var(--pk-color-content-primary)' }}
      >
        <AutoLayoutFlow className="pk-story-row">
          <Badge variant={theme === 'light' ? 'neutral' : 'inverted'} size="sm">
            {theme.toUpperCase()} THEME
          </Badge>
          <Text variant="caption-1-regular" color="secondary">
            [data-theme=&quot;{theme}&quot;]
          </Text>
        </AutoLayoutFlow>

        <Text variant="body-3-strong">Surfaces &amp; Borders</Text>
        <AutoLayoutFlow className="pk-fnd-swatch-grid">
          {SURFACE_SWATCHES.map((s) => (
            <AutoLayoutFlow key={s.name} className="pk-fnd-swatch">
              <SmoothSurface
                radius="md"
                border
                background={s.token}
                className="pk-fnd-swatch__tile"
              />
              <Text variant="body-4-strong">{s.name}</Text>
              <Text variant="caption-2-regular" color="tertiary">
                {s.varName}
              </Text>
            </AutoLayoutFlow>
          ))}
        </AutoLayoutFlow>

        <Text variant="body-3-strong">Brand, Trading &amp; Semantic</Text>
        <AutoLayoutFlow className="pk-fnd-swatch-grid">
          {ACCENT_SWATCHES.map((s) => (
            <AutoLayoutFlow key={s.name} className="pk-fnd-swatch">
              <SmoothSurface
                radius="md"
                border
                background={s.token}
                className="pk-fnd-swatch__tile"
              />
              <Text variant="body-4-strong">{s.name}</Text>
              <Text variant="caption-2-regular" color="tertiary">
                {s.varName}
              </Text>
            </AutoLayoutFlow>
          ))}
        </AutoLayoutFlow>

        <Text variant="body-3-strong">Ink Hierarchy</Text>
        <AutoLayoutFlow className="pk-story-row">
          <Text variant="body-3-strong" color="primary">
            Primary
          </Text>
          <Text variant="body-3-strong" color="secondary">
            Secondary
          </Text>
          <Text variant="body-3-strong" color="tertiary">
            Tertiary
          </Text>
          <Text variant="body-3-strong" color="quaternary">
            Quaternary
          </Text>
          <Text variant="body-3-strong" color="disabled">
            Disabled
          </Text>
          <Text variant="body-3-strong" color="brand">
            Brand
          </Text>
          <Text variant="body-3-strong" color="green">
            Yes
          </Text>
          <Text variant="body-3-strong" color="red">
            No
          </Text>
        </AutoLayoutFlow>
      </SmoothSurface>
    </PolyThemeProvider>
  );
}

export const Colors: Story = {
  name: 'Colors (Light & Dark)',
  render: () => (
    <AutoLayoutFlow className="pk-fnd-section">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">Color Tokens (Light &amp; Dark)</Text>
        <Text variant="body-3-regular" color="secondary">
          Dual light-dark semantic tokens switched via [data-theme] or CSS color-scheme.
        </Text>
      </AutoLayoutFlow>
      <AutoLayoutFlow className="pk-story-dual-themes">
        <ColorMatrixPanel theme="light" />
        <ColorMatrixPanel theme="dark" />
      </AutoLayoutFlow>
    </AutoLayoutFlow>
  ),
};

const TYPOGRAPHY_ROWS: Array<{
  variant: TypographyVariant;
  sample: string;
  spec: string;
}> = [
  {
    variant: 'display-4-condensed',
    sample: 'US ELECTION 2026 · 64%',
    spec: '40px / 1.0 / Condensed 700',
  },
  {
    variant: 'heading-1-condensed',
    sample: 'GOVERNMENT SHUTDOWN?',
    spec: '32px / 1.0 / Condensed 700',
  },
  {
    variant: 'heading-2-condensed',
    sample: 'LIVE SEA VS SF',
    spec: '24px / 1.0 / Condensed 700',
  },
  {
    variant: 'heading-3-condensed',
    sample: 'BTC UP OR DOWN 5M',
    spec: '20px / 1.0 / Condensed 700',
  },
  {
    variant: 'heading-2-strong',
    sample: 'Federal Reserve Rate Decision',
    spec: '24px / 1.17 / Inter 580',
  },
  {
    variant: 'heading-3-strong',
    sample: 'Multi-Outcome Order Book',
    spec: '20px / 1.20 / Inter 580',
  },
  { variant: 'body-1-strong', sample: 'Primary Contract Title', spec: '16px / 1.38 / Inter 580' },
  { variant: 'body-2-strong', sample: 'Trade Ticket Summary', spec: '15px / 1.33 / Inter 580' },
  {
    variant: 'body-3-regular',
    sample: 'Market rules and contract settlement terms.',
    spec: '14px / 1.43 / Inter 480',
  },
  { variant: 'body-3-strong', sample: 'Buy Yes 64¢ · $100.00', spec: '14px / 1.43 / Inter 580' },
  {
    variant: 'body-4-regular',
    sample: 'Secondary supporting metadata line.',
    spec: '13px / 1.23 / Inter 480',
  },
  {
    variant: 'body-4-strong',
    sample: 'Limit Order · Good Til Cancelled',
    spec: '13px / 1.23 / Inter 580',
  },
  {
    variant: 'caption-1-condensed',
    sample: 'ORDER BOOK · TRENDING',
    spec: '12px / 1.0 / Condensed 700',
  },
  {
    variant: 'caption-1-regular',
    sample: '2.4M contracts traded today',
    spec: '12px / 1.50 / Inter 480',
  },
  { variant: 'caption-2-regular', sample: 'UPDATED JUST NOW', spec: '11px / 1.43 / Inter 480' },
];

export const Typography: Story = {
  render: () => (
    <AutoLayoutFlow className="pk-fnd-section">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">Typography Scale</Text>
        <Text variant="body-3-regular" color="secondary">
          Inter Variable (480/580), Barlow Condensed (700 uppercase headers), and tabular figures.
        </Text>
      </AutoLayoutFlow>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <AutoLayoutFlow className="pk-fnd-type-table">
          {TYPOGRAPHY_ROWS.map((row) => (
            <AutoLayoutFlow key={row.variant} className="pk-fnd-type-row">
              <AutoLayoutFlow display="block">
                <Text variant="body-4-strong">{row.variant}</Text>
                <AutoLayoutFlow display="block">
                  <Text variant="caption-2-regular" color="tertiary">
                    {row.spec}
                  </Text>
                </AutoLayoutFlow>
              </AutoLayoutFlow>
              <Text variant={row.variant} tabular>
                {row.sample}
              </Text>
              <Badge variant="neutral" size="xs">
                --pk-text-*
              </Badge>
            </AutoLayoutFlow>
          ))}
        </AutoLayoutFlow>
      </SmoothSurface>
    </AutoLayoutFlow>
  ),
};

const SPACE_SAMPLES: Array<{ name: string; varName: string; pxLabel: string }> = [
  { name: 'space-1', varName: SPACE_VAR_MAP['1'], pxLabel: '4px (0.25rem)' },
  { name: 'space-2', varName: SPACE_VAR_MAP['2'], pxLabel: '8px (0.5rem)' },
  { name: 'space-3', varName: SPACE_VAR_MAP['3'], pxLabel: '12px (0.75rem)' },
  { name: 'space-4', varName: SPACE_VAR_MAP['4'], pxLabel: '16px (1rem)' },
  { name: 'space-6', varName: SPACE_VAR_MAP['6'], pxLabel: '24px (1.5rem)' },
  { name: 'space-8', varName: SPACE_VAR_MAP['8'], pxLabel: '32px (2rem)' },
  { name: 'space-10', varName: SPACE_VAR_MAP['10'], pxLabel: '40px (2.5rem)' },
  { name: 'space-12', varName: SPACE_VAR_MAP['12'], pxLabel: '48px (3rem)' },
  { name: 'space-16', varName: SPACE_VAR_MAP['16'], pxLabel: '64px (4rem)' },
  { name: 'space-24', varName: SPACE_VAR_MAP['24'], pxLabel: '96px (6rem)' },
];

const CONTROL_HEIGHTS = [
  { name: '--pk-control-2xs', token: 'var(--pk-control-2xs)', px: '20px' },
  { name: '--pk-control-xs', token: 'var(--pk-control-xs)', px: '24px' },
  { name: '--pk-control-sm', token: 'var(--pk-control-sm)', px: '28px' },
  { name: '--pk-control-md', token: 'var(--pk-control-md)', px: '32px' },
  { name: '--pk-control-lg', token: 'var(--pk-control-lg)', px: '36px' },
  { name: '--pk-control-xl', token: 'var(--pk-control-xl)', px: '40px' },
  { name: '--pk-control-2xl', token: 'var(--pk-control-2xl)', px: '48px' },
];

export const SizeAndSpacing: Story = {
  name: 'Size & Spacing',
  render: () => (
    <AutoLayoutFlow className="pk-fnd-section">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">Size &amp; Spacing System</Text>
        <Text variant="body-3-regular" color="secondary">
          All spacing, control heights, and shell dimensions resolve through --pk-* variables.
        </Text>
      </AutoLayoutFlow>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <Text variant="body-2-strong">Spacing Scale</Text>
        <AutoLayoutFlow className="pk-fnd-space-list">
          {SPACE_SAMPLES.map((item) => (
            <AutoLayoutFlow key={item.name} className="pk-fnd-space-row">
              <Text variant="body-4-strong">--pk-{item.name}</Text>
              <Text variant="caption-1-regular" color="tertiary" tabular>
                {item.pxLabel}
              </Text>
              <SmoothSurface
                radius="4xs"
                background="var(--pk-color-buttons-brand)"
                className="pk-fnd-space-bar"
                style={{ inlineSize: item.varName }}
              />
            </AutoLayoutFlow>
          ))}
        </AutoLayoutFlow>
      </SmoothSurface>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <Text variant="body-2-strong">Control Heights (--pk-control-*)</Text>
        <AutoLayoutFlow className="pk-story-row">
          {CONTROL_HEIGHTS.map((ctrl) => (
            <SmoothSurface
              key={ctrl.name}
              radius="sm"
              border
              padding="3"
              background="var(--pk-color-grouped)"
              style={{
                blockSize: ctrl.token,
              }}
              inline
            >
              <Text variant="caption-1-regular" tabular>
                {ctrl.name} ({ctrl.px})
              </Text>
            </SmoothSurface>
          ))}
        </AutoLayoutFlow>
      </SmoothSurface>
    </AutoLayoutFlow>
  ),
};

const RADIUS_SCALE: RadiusToken[] = [
  '5xs',
  '4xs',
  '3xs',
  '2xs',
  'xs',
  'sm',
  'sm-h',
  'md',
  'lg',
  'xl',
  '2xl',
  'max',
];

function SmoothCurvePlayground() {
  const [smoothing, setSmoothing] = useState(60);
  const ratio = smoothing / 100;

  return (
    <AutoLayoutFlow className="pk-fnd-section">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">Continuous Corners</Text>
        <Text variant="body-3-regular" color="secondary">
          Continuous G2 superellipse SVG clip-path and inset crisp stroke with 60% smoothing as the
          theme default.
        </Text>
      </AutoLayoutFlow>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <AutoLayoutFlow display="block" style={{ maxInlineSize: 'var(--pk-popover-search-width)' }}>
          <Slider
            label="Corner Smoothing"
            value={smoothing}
            min={0}
            max={100}
            step={5}
            onChange={setSmoothing}
            formatValue={(v) => `${v}%`}
          />
        </AutoLayoutFlow>

        <AutoLayoutFlow className="pk-fnd-curve-compare">
          <SmoothSurface
            radius="2xl"
            border
            smoothing={0}
            background="var(--pk-color-grouped-elevated)"
            clipClassName="pk-fnd-curve-demo"
          >
            <Text variant="body-3-strong">0% Circular</Text>
            <Text variant="caption-1-regular" color="tertiary">
              Standard border-radius
            </Text>
          </SmoothSurface>

          <SmoothSurface
            radius="2xl"
            border
            smoothing={ratio}
            background="var(--pk-color-brand-subtle)"
            borderColor="var(--pk-color-buttons-brand)"
            clipClassName="pk-fnd-curve-demo"
          >
            <Text variant="body-3-strong" color="brand">
              {smoothing}% Live Smoothing
            </Text>
            <Text variant="caption-1-regular" color="secondary">
              PolyUI defaults to 60%
            </Text>
          </SmoothSurface>

          <SmoothSurface
            radius="2xl"
            border
            smoothing={0.6}
            background="var(--pk-color-grouped-elevated)"
            clipClassName="pk-fnd-curve-demo"
          >
            <Text variant="body-3-strong">60% Default</Text>
            <Text variant="caption-1-regular" color="tertiary">
              PolyUI theme default
            </Text>
          </SmoothSurface>
        </AutoLayoutFlow>
      </SmoothSurface>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <Text variant="body-2-strong">Default Radius Scale</Text>
        <AutoLayoutFlow className="pk-fnd-radius-grid">
          {RADIUS_SCALE.map((r) => (
            <SmoothSurface
              key={r}
              radius={r}
              border
              borderColor="var(--pk-color-border-strong)"
              background="var(--pk-color-grouped-elevated)"
              clipClassName="pk-fnd-radius-tile"
            >
              <Text variant="body-4-strong">--pk-radius-{r}</Text>
            </SmoothSurface>
          ))}
        </AutoLayoutFlow>
      </SmoothSurface>
    </AutoLayoutFlow>
  );
}

export const SmoothCurve100: Story = {
  name: 'Smooth Curve',
  render: () => <SmoothCurvePlayground />,
};

const OCTICON_CATALOG: Array<{ name: string; icon: ComponentType<OcticonProps> }> = [
  { name: 'Search', icon: SearchIcon },
  { name: 'Home', icon: HomeIcon },
  { name: 'Graph', icon: GraphIcon },
  { name: 'Pulse', icon: PulseIcon },
  { name: 'Flame', icon: FlameIcon },
  { name: 'Bookmark', icon: BookmarkIcon },
  { name: 'Bell', icon: BellIcon },
  { name: 'Sliders', icon: SlidersIcon },
  { name: 'Stack', icon: StackIcon },
  { name: 'Clock', icon: ClockIcon },
  { name: 'ArrowUp', icon: ArrowUpIcon },
  { name: 'ArrowDown', icon: ArrowDownIcon },
  { name: 'ArrowLeft', icon: ArrowLeftIcon },
  { name: 'ArrowRight', icon: ArrowRightIcon },
  { name: 'ChevronDown', icon: ChevronDownIcon },
  { name: 'ChevronLeft', icon: ChevronLeftIcon },
  { name: 'ChevronRight', icon: ChevronRightIcon },
  { name: 'Check', icon: CheckIcon },
  { name: 'CheckCircleFill', icon: CheckCircleFillIcon },
  { name: 'X', icon: XIcon },
  { name: 'XCircleFill', icon: XCircleFillIcon },
  { name: 'Plus', icon: PlusIcon },
  { name: 'Copy', icon: CopyIcon },
  { name: 'Code', icon: CodeIcon },
  { name: 'Share', icon: ShareIcon },
  { name: 'Info', icon: InfoIcon },
  { name: 'Alert', icon: AlertIcon },
  { name: 'Question', icon: QuestionIcon },
  { name: 'Lock', icon: LockIcon },
  { name: 'ShieldCheck', icon: ShieldCheckIcon },
  { name: 'Eye', icon: EyeIcon },
  { name: 'Person', icon: PersonIcon },
  { name: 'CreditCard', icon: CreditCardIcon },
  { name: 'DeviceMobile', icon: DeviceMobileIcon },
  { name: 'Sun', icon: SunIcon },
  { name: 'Moon', icon: MoonIcon },
  { name: 'Gear', icon: GearIcon },
  { name: 'ThreeBars', icon: ThreeBarsIcon },
];

function MotionAndIconsDemo() {
  const [sprung, setSprung] = useState(false);

  return (
    <AutoLayoutFlow className="pk-fnd-section">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">Physics Motion &amp; Octicons</Text>
        <Text variant="body-3-regular" color="secondary">
          CSS linear() spring curves with 60% squircle active states and GitHub Octicons.
        </Text>
      </AutoLayoutFlow>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <Text variant="body-2-strong">Interactive Spring State</Text>
        <SmoothSurface
          radius="lg"
          border
          background="var(--pk-color-grouped)"
          clipClassName="pk-fnd-motion-track"
        >
          <Button variant="primary" size="md" onClick={() => setSprung((s) => !s)}>
            {sprung ? 'Reset Spring' : 'Trigger Spring'}
          </Button>
          <AutoLayoutFlow display="block" style={{ flex: '1 1 auto' }}>
            <SmoothSurface
              radius="sm"
              background="var(--pk-color-buttons-brand)"
              className="pk-fnd-motion-thumb"
              data-active={sprung ? 'true' : undefined}
            />
          </AutoLayoutFlow>
          <Text variant="caption-1-regular" color="tertiary">
            --pk-ease-spring (0.3s)
          </Text>
        </SmoothSurface>
      </SmoothSurface>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <Text variant="body-2-strong">GitHub Octicons (@primer/octicons-react)</Text>
        <AutoLayoutFlow className="pk-fnd-icon-grid">
          {OCTICON_CATALOG.map((item) => (
            <SmoothSurface
              key={item.name}
              radius="md"
              border
              background="var(--pk-color-grouped-elevated)"
              clipClassName="pk-fnd-icon-cell"
            >
              <Icon icon={item.icon} size="lg" />
              <Text variant="caption-2-regular" color="secondary">
                {item.name}
              </Text>
            </SmoothSurface>
          ))}
        </AutoLayoutFlow>
      </SmoothSurface>
    </AutoLayoutFlow>
  );
}

export const MotionAndOcticons: Story = {
  name: 'Motion & Octicons',
  render: () => <MotionAndIconsDemo />,
};
