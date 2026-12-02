import { useState, type ReactNode } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import { cn } from '../../utils/cn';
import { formatCurrency } from '../../utils/odds';
import { DataTable, type DataColumn } from '../DataTable/DataTable';
import { DynamicText } from '../DynamicContent/DynamicText';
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
  aboutContent?: ReactNode;
  onSelectPrice?: (priceCents: number, side: 'yes' | 'no') => void;
  className?: string;
}

type TradeSide = 'yes' | 'no';
type BookRow =
  { id: string; level: OrderBookLevel; kind: 'ask' | 'bid' } | { id: string; content: ReactNode };

function bookRows(levels: OrderBookLevel[], kind: 'ask' | 'bid', side: TradeSide): BookRow[] {
  if (!levels.length) {
    return [
      { id: `empty-${kind}`, content: <span className="pk-orderbook__empty">No {kind}s</span> },
    ];
  }

  const occurrences = new Map<number, number>();
  return levels.map((level) => {
    const count = occurrences.get(level.priceCents) ?? 0;
    occurrences.set(level.priceCents, count + 1);
    return {
      id: `${kind}-${level.priceCents}-${count}`,
      level: side === 'yes' ? level : { ...level, priceCents: 100 - level.priceCents },
      kind,
    };
  });
}

export function OrderBook({
  yesLabel = 'Trade Yes',
  noLabel = 'Trade No',
  asks,
  bids,
  lastPriceCents = 35,
  spreadCents = 1,
  aboutContent,
  onSelectPrice,
  className,
}: OrderBookProps) {
  const [activeTab, setActiveTab] = useState<TradeSide | 'about'>('yes');

  function renderBook(side: TradeSide, caption: string) {
    const lastPrice = side === 'yes' ? lastPriceCents : 100 - lastPriceCents;
    const rows: BookRow[] = [
      ...bookRows(asks, 'ask', side),
      {
        id: 'spread',
        content: (
          <AutoLayoutFlow className="pk-orderbook__spread">
            <Text variant="caption-1-regular" color="tertiary" tabular>
              <DynamicText>Last: {lastPrice}¢</DynamicText>
            </Text>
            <Text variant="caption-1-regular" color="tertiary" tabular>
              <DynamicText>Spread: {spreadCents !== null ? `${spreadCents}¢` : '—'}</DynamicText>
            </Text>
          </AutoLayoutFlow>
        ),
      },
      ...bookRows(bids, 'bid', side),
    ];
    const columns: DataColumn<BookRow>[] = [
      {
        id: 'price',
        header: 'Price',
        align: 'end',
        render: (row) => {
          if (!('level' in row)) return null;
          const {
            kind,
            level: { priceCents },
          } = row;
          const price = (
            <Text variant="body-4-strong" color={kind === 'ask' ? 'red' : 'green'} tabular>
              <DynamicText>{priceCents}¢</DynamicText>
            </Text>
          );
          return onSelectPrice ? (
            <button
              type="button"
              aria-label={`${kind === 'ask' ? 'Ask' : 'Bid'} ${priceCents}¢`}
              className="pk-orderbook__price"
              onClick={(event) => {
                event.stopPropagation();
                onSelectPrice(priceCents, side);
              }}
            >
              {price}
            </button>
          ) : (
            <>
              <span className="pk-visually-hidden">{kind === 'ask' ? 'Ask: ' : 'Bid: '}</span>
              {price}
            </>
          );
        },
      },
      {
        id: 'shares',
        header: 'Shares',
        align: 'end',
        render: (row) => ('level' in row ? row.level.shares.toFixed(2) : null),
      },
      {
        id: 'total',
        header: 'Total',
        align: 'end',
        render: (row) => ('level' in row ? formatCurrency(row.level.totalUsd) : null),
      },
    ];
    return (
      <DataTable
        caption={`Order book · ${caption}`}
        density="condensed"
        rows={rows}
        columns={columns}
        transitionKey={side}
        renderFullWidthRow={(row) => ('content' in row ? row.content : null)}
        onRowClick={
          onSelectPrice
            ? (row) => {
                if ('level' in row) onSelectPrice(row.level.priceCents, side);
              }
            : undefined
        }
        className="pk-orderbook__table"
      />
    );
  }

  return (
    <div className={cn('pk-orderbook', className)}>
      <Tabs
        value={activeTab}
        onChange={(id) => setActiveTab(id as typeof activeTab)}
        size="sm"
        ariaLabel="Order book views"
        items={[
          { id: 'yes', label: yesLabel, content: renderBook('yes', yesLabel) },
          { id: 'no', label: noLabel, content: renderBook('no', noLabel) },
          {
            id: 'about',
            label: 'About',
            content: (
              <div className="pk-orderbook__about">
                {aboutContent ?? (
                  <Text variant="body-3-regular" color="secondary">
                    Contracts trade from 1¢ to 99¢ and settle at $1.00 if the outcome resolves Yes.
                  </Text>
                )}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
