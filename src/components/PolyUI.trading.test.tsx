import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { HomeIcon, SearchIcon } from '@primer/octicons-react';
import { PolyThemeProvider } from '../providers/PolyThemeProvider';
import { OrderBook } from './OrderBook/OrderBook';
import { TradeTicket } from './TradeTicket/TradeTicket';
import { DataTable } from './DataTable/DataTable';
import { AuthModal, ComboModal, Modal } from './Overlays/Overlays';
import { CondensedEventHeader, MobileBottomNav } from './Navigation/Navigation';
import { PredictionHubCard } from './MarketCard/MarketCard';
import { SmoothSurface } from './SmoothSurface/SmoothSurface';

describe('OrderBook & TradeTicket trading interactions', () => {
  it('switches Trade Yes/No/About tabs and propagates price clicks in OrderBook', () => {
    const onSelectPrice = vi.fn();
    render(
      <PolyThemeProvider>
        <OrderBook
          asks={[{ priceCents: 38, shares: 1000, totalUsd: 380 }]}
          bids={[{ priceCents: 35, shares: 1500, totalUsd: 525 }]}
          aboutContent={<p>Official Treasury resolution rule</p>}
          onSelectPrice={onSelectPrice}
        />
      </PolyThemeProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /35¢/i }));
    expect(onSelectPrice).toHaveBeenCalledWith(35, 'yes');

    fireEvent.click(screen.getByRole('tab', { name: 'About' }));
    expect(screen.getByText('Official Treasury resolution rule')).toBeVisible();
  });

  it('handles Market presets, estimate popover, Limit -100 guard, and submit', () => {
    const onSubmitOrder = vi.fn();
    render(
      <PolyThemeProvider>
        <TradeTicket
          variant="multi-outcome"
          eventTitle="Shutdown 2026"
          outcomeLabel="Before Oct 1"
          yesPriceCents={50}
          noPriceCents={50}
          ctaLabel="Submit Trade"
          onSubmitOrder={onSubmitOrder}
        />
      </PolyThemeProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: '+$25' }));
    const oddsBtn = screen.getByRole('button', { name: /Odds 50%/i });
    fireEvent.click(oddsBtn);
    expect(screen.getByText('Est. fees')).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'Order type' }));
    fireEvent.click(screen.getByRole('option', { name: 'Limit' }));

    const dec100 = screen.getByRole('button', { name: '-100' });
    const inc100 = screen.getByRole('button', { name: '+100' });
    expect(dec100).toBeDisabled();

    fireEvent.click(inc100);
    expect(dec100).not.toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Submit Trade' }));
    expect(onSubmitOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: 'limit',
        side: 'yes',
        shares: 100,
      }),
    );
  });
});

describe('DataTable & Overlays (Modal / ComboModal)', () => {
  it('sorts rows and updates aria-sort on DataTable headers', () => {
    const rows = [
      { id: '1', name: 'Alpha', volume: 100 },
      { id: '2', name: 'Beta', volume: 500 },
    ];
    render(
      <DataTable
        caption="Markets"
        rows={rows}
        columns={[
          { id: 'name', header: 'Name', render: (r) => r.name },
          {
            id: 'volume',
            header: 'Volume',
            sortable: true,
            sortValue: (r) => r.volume,
            render: (r) => String(r.volume),
          },
        ]}
      />,
    );

    const sortBtn = screen.getByRole('button', { name: /Volume/i });
    fireEvent.click(sortBtn);
    const th = sortBtn.closest('th');
    expect(th).toHaveAttribute('aria-sort', 'descending');

    const bodyRows = screen.getAllByRole('row').slice(1);
    expect(within(bodyRows[0]).getByText('Beta')).toBeInTheDocument();
  });

  it('opens native dialog Modal and builds a 2+ leg Combo slip in ComboModal', () => {
    const onCloseModal = vi.fn();
    const { rerender } = render(
      <Modal open onClose={onCloseModal} title="Test Modal">
        <p>Modal content</p>
      </Modal>,
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('open');
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(onCloseModal).toHaveBeenCalledTimes(1);

    const onSubmitCombo = vi.fn();
    rerender(
      <PolyThemeProvider>
        <ComboModal
          open
          onClose={() => { }}
          onSubmitCombo={onSubmitCombo}
          markets={[
            {
              id: 'm1',
              title: 'Game 1',
              subtitle: 'NFL',
              category: 'live',
              options: [
                { id: 'g1-a', label: 'SEA', priceCents: 50 },
                { id: 'g1-b', label: 'SF', priceCents: 50 },
              ],
            },
            {
              id: 'm2',
              title: 'Game 2',
              subtitle: 'Crypto',
              category: 'live',
              options: [
                { id: 'g2-a', label: 'BTC Up', priceCents: 50 },
                { id: 'g2-b', label: 'BTC Down', priceCents: 50 },
              ],
            },
          ]}
        />
      </PolyThemeProvider>,
    );

    expect(screen.getByText(/Add 2\+ markets/i)).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: /SEA/i }));
    expect(screen.getByText('1/2 legs selected')).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: /BTC Up/i }));
    expect(screen.getByText('2 Leg Combo')).toBeVisible();
    expect(screen.getByText('4x')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Place Combo' }));
    expect(onSubmitCombo).toHaveBeenCalledWith(expect.any(Array), 10);
  });

  it('plays closing lifecycle on AuthModal and ComboModal before calling dialog.close()', () => {
    vi.useFakeTimers();
    try {
      const { rerender } = render(
        <PolyThemeProvider>
          <AuthModal open onClose={() => { }} />
        </PolyThemeProvider>,
      );

      const authDialog = document.querySelector('dialog')!;
      expect(authDialog).toHaveAttribute('open');
      expect(authDialog).not.toHaveAttribute('data-closing');

      rerender(
        <PolyThemeProvider>
          <AuthModal open={false} onClose={() => { }} />
        </PolyThemeProvider>,
      );
      expect(authDialog).toHaveAttribute('open');
      expect(authDialog).toHaveAttribute('data-closing', 'true');

      act(() => {
        vi.advanceTimersByTime(220);
      });
      expect(authDialog).not.toHaveAttribute('open');
      expect(authDialog).not.toHaveAttribute('data-closing');

      rerender(
        <PolyThemeProvider>
          <ComboModal open onClose={() => { }} markets={[]} />
        </PolyThemeProvider>,
      );
      const comboDialog = document.querySelector('dialog')!;
      expect(comboDialog).toHaveAttribute('open');

      rerender(
        <PolyThemeProvider>
          <ComboModal open={false} onClose={() => { }} markets={[]} />
        </PolyThemeProvider>,
      );
      expect(comboDialog).toHaveAttribute('open');
      expect(comboDialog).toHaveAttribute('data-closing', 'true');

      act(() => {
        vi.advanceTimersByTime(220);
      });
      expect(comboDialog).not.toHaveAttribute('open');
      expect(comboDialog).not.toHaveAttribute('data-closing');
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('Navigation additions, PredictionHubCard & SmoothSurface 100%', () => {
  it('renders MobileBottomNav, CondensedEventHeader, PredictionHubCard, and 100% squircles', () => {
    const onSelect = vi.fn();
    const onToggleBookmark = vi.fn();
    const onCtaClick = vi.fn();

    const { container } = render(
      <PolyThemeProvider>
        <SmoothSurface radius="lg" border>
          <span>Squircle Box</span>
        </SmoothSurface>
        <CondensedEventHeader
          title="US Election 2026"
          categoryLabel="POLITICS"
          condensed
          bookmarked={false}
          onToggleBookmark={onToggleBookmark}
        />
        <PredictionHubCard
          title="Trade Mobile"
          description="Fast markets on iOS."
          ctaLabel="Download"
          onCtaClick={onCtaClick}
        />
        <MobileBottomNav
          variant="floating"
          activeId="home"
          onSelect={onSelect}
          trailingVisual={<span>CTA</span>}
          items={[
            { id: 'home', label: 'Home', icon: HomeIcon },
            { id: 'search', label: 'Search', icon: SearchIcon, badge: 12 },
          ]}
        />
      </PolyThemeProvider>,
    );

    expect(container.querySelector('[data-pk-squircle="100"]')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('CTA')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Bookmark market' }));
    expect(onToggleBookmark).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Download' }));
    expect(onCtaClick).toHaveBeenCalledTimes(1);

    const searchNavBtn = screen.getByRole('button', { name: /Search/i });
    fireEvent.click(searchNavBtn);
    expect(onSelect).toHaveBeenCalledWith('search');
  });
});
