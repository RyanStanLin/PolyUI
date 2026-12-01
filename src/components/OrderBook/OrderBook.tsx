import { useState } from 'react';
import { cn } from '../../utils/cn';
import { formatCurrency } from '../../utils/odds';
import { PriceChart, type PriceSeries } from '../Charts/Charts';
import { Tabs } from '../Tabs/Tabs';
import { Text } from '../Typography/Typography';
import './OrderBook.css';

export interface OrderBookLevel {
  priceCents: number;
  shares: number;
  totalUsd: number;
}

export interface OrderBookProps {
  yesLabel?: string;
  noLabel?: string;
  asks: OrderBookLevel[];
  bids: OrderBookLevel[];
  lastPriceCents?: number;
  spreadCents?: number | null;
  graphSeries?: PriceSeries[];
  aboutContent?: React.ReactNode;
  onSelectPrice?: (priceCents: number, side: 'yes' | 'no') => void;
  className?: string;
}

export function OrderBook({
  yesLabel = 'Trade Yes',
  noLabel = 'Trade No',
  asks,
  bids,
  lastPriceCents = 35,
  spreadCents = 1,
  graphSeries,
  aboutContent,
  onSelectPrice,
  className,
}: OrderBookProps) {
  const [activeTab, setActiveTab] = useState<'yes' | 'no' | 'graph' | 'about'>('yes');
  const maxTotal = Math.max(1, ...asks.map((a) => a.totalUsd), ...bids.map((b) => b.totalUsd));

  const renderLadder = (side: 'yes' | 'no') => {
    const displayedAsks =
      side === 'yes' ? asks : asks.map((a) => ({ ...a, priceCents: 100 - a.priceCents }));
    const displayedBids =
      side === 'yes' ? bids : bids.map((b) => ({ ...b, priceCents: 100 - b.priceCents }));

    return (
      <div>
        <div className="pk-orderbook__grid-header">
          <span />
          <Text variant="caption-1-regular" color="tertiary" className="pk-orderbook__cell-end">
            Price
          </Text>
          <Text variant="caption-1-regular" color="tertiary" className="pk-orderbook__cell-end">
            Shares
          </Text>
          <Text variant="caption-1-regular" color="tertiary" className="pk-orderbook__cell-end">
            Total
          </Text>
        </div>

        {displayedAsks.length === 0 ? (
          <div className="pk-orderbook__empty">
            <Text variant="body-4-regular">No asks</Text>
          </div>
        ) : (
          displayedAsks.map((lvl) => (
            <button
              key={`ask-${lvl.priceCents}`}
              type="button"
              onClick={() => onSelectPrice?.(lvl.priceCents, side)}
              className="pk-orderbook__row"
            >
              <span
                className="pk-orderbook__depth pk-orderbook__depth--ask"
                style={{
                  ['--pk-depth-pct' as string]: `${Math.min(28, (lvl.totalUsd / maxTotal) * 28)}%`,
                }}
              />
              <span />
              <Text variant="body-4-strong" color="red" tabular className="pk-orderbook__cell-end">
                {lvl.priceCents}¢
              </Text>
              <Text
                variant="body-4-regular"
                color="primary"
                tabular
                className="pk-orderbook__cell-end"
              >
                {lvl.shares.toFixed(2)}
              </Text>
              <Text
                variant="body-4-regular"
                color="primary"
                tabular
                className="pk-orderbook__cell-end"
              >
                {formatCurrency(lvl.totalUsd)}
              </Text>
            </button>
          ))
        )}

        <div className="pk-orderbook__spread">
          <Text variant="caption-1-regular" color="tertiary" tabular>
            Last: {side === 'yes' ? lastPriceCents : 100 - lastPriceCents}¢
          </Text>
          <Text
            variant="caption-1-regular"
            color="tertiary"
            tabular
            className="pk-orderbook__cell-end"
          >
            Spread: {spreadCents !== null ? `${spreadCents}¢` : '—'}
          </Text>
          <span />
          <span />
        </div>

        {displayedBids.length === 0 ? (
          <div className="pk-orderbook__empty">
            <Text variant="body-4-regular">No bids</Text>
          </div>
        ) : (
          displayedBids.map((lvl) => (
            <button
              key={`bid-${lvl.priceCents}`}
              type="button"
              onClick={() => onSelectPrice?.(lvl.priceCents, side)}
              className="pk-orderbook__row"
            >
              <span
                className="pk-orderbook__depth pk-orderbook__depth--bid"
                style={{
                  ['--pk-depth-pct' as string]: `${Math.min(28, (lvl.totalUsd / maxTotal) * 28)}%`,
                }}
              />
              <span />
              <Text
                variant="body-4-strong"
                color="green"
                tabular
                className="pk-orderbook__cell-end"
              >
                {lvl.priceCents}¢
              </Text>
              <Text
                variant="body-4-regular"
                color="primary"
                tabular
                className="pk-orderbook__cell-end"
              >
                {lvl.shares.toFixed(2)}
              </Text>
              <Text
                variant="body-4-regular"
                color="primary"
                tabular
                className="pk-orderbook__cell-end"
              >
                {formatCurrency(lvl.totalUsd)}
              </Text>
            </button>
          ))
        )}
      </div>
    );
  };

  return (
    <div className={cn('pk-orderbook', className)}>
      <Tabs
        value={activeTab}
        onChange={(id) => setActiveTab(id as typeof activeTab)}
        size="sm"
        ariaLabel="Order book views"
        items={[
          { id: 'yes', label: yesLabel, content: renderLadder('yes') },
          { id: 'no', label: noLabel, content: renderLadder('no') },
          {
            id: 'graph',
            label: 'Graph',
            content: graphSeries ? (
              <PriceChart
                series={graphSeries}
                timeframes={['1D', '1W', '1M', 'All']}
                showWatermark={false}
                size="sm"
              />
            ) : (
              <div className="pk-orderbook__empty">
                <Text variant="body-4-regular">No chart history available</Text>
              </div>
            ),
          },
          {
            id: 'about',
            label: 'About',
            content: aboutContent ?? (
              <div className="pk-orderbook__empty">
                <Text variant="body-3-regular" color="secondary">
                  Contracts trade from 1¢ to 99¢ and settle at $1.00 if the outcome resolves Yes.
                </Text>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
