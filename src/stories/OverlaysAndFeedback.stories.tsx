import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { GraphIcon, InfoIcon, StackIcon } from '@primer/octicons-react';
import {
  AuthModal,
  ComboModal,
  Drawer,
  Modal,
  Popover,
  SearchPopover,
  Tooltip,
} from '../components/Overlays/Overlays';
import {
  Banner,
  EmptyState,
  Skeleton,
  Spinner,
  ToastStack,
  type ToastItem,
} from '../components/Feedback/Feedback';
import { Button, IconButton } from '../components/Button/Button';
import { SmoothSurface } from '../components/SmoothSurface/SmoothSurface';
import { Text } from '../components/Typography/Typography';
import { AutoLayoutFlow } from '../components/AutoLayout/Flow';

const meta: Meta = {
  title: 'Overlays & Feedback/Modals, Popovers & Status',
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj;

function ModalsAndDrawersDemo() {
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">Modal &amp; Drawer</Text>
        <Text variant="body-3-regular" color="secondary">
          Native HTML &lt;dialog&gt; overlays with top-layer transitions and 60% continuous-corner
          shells.
        </Text>
      </AutoLayoutFlow>

      <AutoLayoutFlow className="pk-story-row">
        <Button variant="brand" size="md" onClick={() => setModalOpen(true)}>
          Open Modal
        </Button>
        <Button variant="outline" size="md" onClick={() => setDrawerOpen(true)}>
          Open Drawer
        </Button>
      </AutoLayoutFlow>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Contract Specification"
        size="md"
      >
        <AutoLayoutFlow className="pk-story-stack">
          <Text variant="body-3-regular" color="secondary">
            Contracts settle at $1.00 USD when verified official criteria occur prior to expiry.
          </Text>
          <Button variant="primary" size="lg" fullWidth onClick={() => setModalOpen(false)}>
            Acknowledge
          </Button>
        </AutoLayoutFlow>
      </Modal>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Position Details">
        <AutoLayoutFlow className="pk-story-stack">
          <Text variant="body-3-regular" color="secondary">
            Current open interest: 250 Yes contracts @ 35¢ average fill price.
          </Text>
          <Button variant="yes" size="lg" depth fullWidth onClick={() => setDrawerOpen(false)}>
            Done
          </Button>
        </AutoLayoutFlow>
      </Drawer>
    </AutoLayoutFlow>
  );
}

export const ModalsAndDrawers: Story = {
  name: 'Modal & Drawer',
  render: () => <ModalsAndDrawersDemo />,
};

function PopoversAndSearchDemo() {
  const [searchOpen, setSearchOpen] = useState(true);
  const [loading, setLoading] = useState(false);

  return (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">Popover, Tooltip &amp; SearchPopover</Text>
        <Text variant="body-3-regular" color="secondary">
          Anchored popovers, accessible keyboard/hover tooltips, and live search results.
        </Text>
      </AutoLayoutFlow>

      <AutoLayoutFlow className="pk-story-row">
        <Popover
          trigger={({ onClick, open, ...aria }) => (
            <Button variant="outline" size="md" onClick={onClick} {...aria}>
              {open ? 'Hide Fee Details' : 'Fee Details'}
            </Button>
          )}
          content={
            <AutoLayoutFlow className="pk-story-stack">
              <Text variant="body-3-strong">Estimated Trading Fee</Text>
              <Text variant="body-4-regular" color="secondary">
                Maker orders incur 0% fee. Taker fee scales linearly around 50% odds.
              </Text>
            </AutoLayoutFlow>
          }
        />

        <Tooltip content="Contract implied probability">
          <IconButton icon={InfoIcon} aria-label="Probability help" variant="ghost" size="md" />
        </Tooltip>

        <Button variant="grouped" size="md" onClick={() => setSearchOpen((o) => !o)}>
          {searchOpen ? 'Hide Search Popover' : 'Show Search Popover'}
        </Button>

        <Button variant="outline" size="md" onClick={() => setLoading((l) => !l)}>
          {loading ? 'Show Results' : 'Toggle Skeleton'}
        </Button>
      </AutoLayoutFlow>

      <AutoLayoutFlow
        display="block"
        style={{ position: 'relative', minBlockSize: 'var(--pk-card-hero-height)' }}
      >
        <SearchPopover
          open={searchOpen}
          query=""
          loading={loading}
          results={[
            {
              id: 'gov',
              title: 'Government Shutdown in 2026?',
              subtitle: 'Politics · $2.4M',
              probabilityPercent: 35,
              avatarFallback: 'US',
              avatarColor: 'var(--pk-color-brand-subtle)',
            },
            {
              id: 'btc',
              title: 'Bitcoin Above $95k?',
              subtitle: 'Crypto · $3.1M',
              probabilityPercent: 61,
              avatarFallback: 'BTC',
              avatarColor: 'var(--pk-color-chart-crypto)',
            },
          ]}
        />
      </AutoLayoutFlow>
    </AutoLayoutFlow>
  );
}

export const PopoversAndSearch: Story = {
  name: 'Popover, Tooltip & SearchPopover',
  render: () => <PopoversAndSearchDemo />,
};

function AuthAndComboDemo() {
  const [authOpen, setAuthOpen] = useState(false);
  const [comboOpen, setComboOpen] = useState(false);

  return (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">AuthModal &amp; ComboModal</Text>
        <Text variant="body-3-regular" color="secondary">
          Polymarket US sign-in modal and multi-leg combo builder dialog.
        </Text>
      </AutoLayoutFlow>

      <AutoLayoutFlow className="pk-story-row">
        <Button variant="primary" size="lg" onClick={() => setAuthOpen(true)}>
          Open Auth Modal
        </Button>
        <Button
          variant="combo"
          size="lg"
          leadingIcon={StackIcon}
          onClick={() => setComboOpen(true)}
        >
          Build a Combo
        </Button>
      </AutoLayoutFlow>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onContinueEmail={() => setAuthOpen(false)}
        onContinueProvider={() => setAuthOpen(false)}
      />

      <ComboModal
        open={comboOpen}
        onClose={() => setComboOpen(false)}
        onSubmitCombo={() => setComboOpen(false)}
        markets={[
          {
            id: 'sea-sf',
            title: 'Seahawks at 49ers',
            subtitle: 'NFL · Live Q3',
            category: 'live',
            options: [
              { id: 'sea', label: 'SEA', priceCents: 58 },
              { id: 'sf', label: 'SF', priceCents: 42 },
            ],
          },
          {
            id: 'btc-5m',
            title: 'BTC Above $94.5k',
            subtitle: 'Crypto · 5m',
            category: 'live',
            options: [
              { id: 'up', label: 'Up', priceCents: 54 },
              { id: 'down', label: 'Down', priceCents: 46 },
            ],
          },
        ]}
      />
    </AutoLayoutFlow>
  );
}

export const AuthAndComboModals: Story = {
  name: 'AuthModal & ComboModal',
  render: () => <AuthAndComboDemo />,
};

function FeedbackDemo() {
  const [toasts, setToasts] = useState<ToastItem[]>([
    {
      id: 't1',
      tone: 'success',
      title: 'Order Filled',
      description: 'Bought 100 Yes shares @ 35¢',
    },
    {
      id: 't2',
      tone: 'info',
      title: 'Odds Updated',
      description: 'Market shifted +2% over the past minute',
    },
  ]);

  return (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-section-head">
        <Text variant="heading-2-strong">
          Banners, Toasts, Skeletons, Spinners &amp; EmptyState
        </Text>
        <Text variant="body-3-regular" color="secondary">
          Inline status banners, live notification cards, loading skeletons, and empty views.
        </Text>
      </AutoLayoutFlow>

      <AutoLayoutFlow className="pk-story-stack">
        <Banner
          tone="info"
          title="Market Settlement Schedule"
          description="Settlement occurs automatically after official data verification."
          actionLabel="Rules"
          onAction={() => {}}
        />
        <Banner tone="success" title="Order Confirmed" description="250 Yes shares added." />
        <Banner tone="warning" title="Thin Liquidity" description="Spread wider than 4¢." />
        <Banner
          tone="critical"
          title="Trading Paused"
          description="Temporary circuit breaker active."
        />
      </AutoLayoutFlow>

      <SmoothSurface
        radius="xl"
        border
        background="var(--pk-color-elevated)"
        clipClassName="pk-fnd-card"
      >
        <Text variant="body-2-strong">Spinners &amp; Skeletons</Text>
        <AutoLayoutFlow className="pk-story-row">
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
        </AutoLayoutFlow>
        <AutoLayoutFlow className="pk-story-stack">
          <Skeleton height="var(--pk-control-md)" width="60%" />
          <Skeleton height="var(--pk-control-2xl)" />
        </AutoLayoutFlow>
      </SmoothSurface>

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((item) => item.id !== id))}
      />

      <EmptyState
        icon={GraphIcon}
        title="No Active Positions"
        description="Select any contract outcome on the market page to open a position."
        actionLabel="Explore Markets"
        onAction={() => {}}
      />
    </AutoLayoutFlow>
  );
}

export const StatusAndFeedback: Story = {
  name: 'Banner, Toast, Skeleton, Spinner & Empty',
  render: () => <FeedbackDemo />,
};
