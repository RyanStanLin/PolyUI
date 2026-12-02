import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import { cn } from '../../utils/cn';
import { AnimatedNumber, DynamicText, MorphText } from '../DynamicContent/DynamicText';
import './LiveMarket.css';

export type LivePriceDirection = 'up' | 'down' | 'flat';

export interface LivePriceMetricsProps {
  priceToBeat: number | null;
  currentPrice: number | null;
  priceToBeatLabel?: string;
  currentPriceLabel?: string;
  /** Optional context or description. Strings crossfade when updated. */
  description?: ReactNode;
  /** Override the calculated relative movement. Numbers represent percentage points. */
  deltaPercent?: number | string;
  deltaAmount?: number | string;
  direction?: LivePriceDirection;
  currency?: string;
  locale?: string;
  decimals?: number;
  animate?: boolean;
  upColor?: string;
  downColor?: string;
  className?: string;
}

const PERCENT_FORMAT = { minimumFractionDigits: 2, maximumFractionDigits: 2 };

export function LivePriceMetrics({
  priceToBeat,
  currentPrice,
  priceToBeatLabel = 'Price to beat',
  currentPriceLabel = 'Current price',
  description,
  deltaAmount,
  deltaPercent,
  direction,
  currency = 'USD',
  locale = 'en-US',
  decimals = 2,
  animate = true,
  upColor,
  downColor,
  className,
}: LivePriceMetricsProps) {
  const difference =
    priceToBeat != null && currentPrice != null ? currentPrice - priceToBeat : null;
  const tone =
    direction ?? (difference == null || difference === 0 ? 'flat' : difference > 0 ? 'up' : 'down');
  const amount = deltaAmount ?? (difference == null ? null : Math.abs(difference));
  const percent =
    deltaPercent ??
    (difference == null || !priceToBeat ? null : Math.abs(difference / priceToBeat) * 100);
  const format = useMemo(
    () => ({
      style: 'currency' as const,
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }),
    [currency, decimals],
  );
  const amountDisplay = (value: number | string | null) =>
    typeof value === 'number' && Number.isFinite(value) ? (
      <AnimatedNumber value={value} format={format} locales={locale} animated={animate} />
    ) : (
      <DynamicText animate={animate}>{typeof value === 'string' ? value : '—'}</DynamicText>
    );

  return (
    <div
      className={cn('pk-live-metrics', className)}
      style={
        {
          '--pk-live-up': upColor,
          '--pk-live-down': downColor,
        } as CSSProperties
      }
    >
      {/* A description is separate from the price values so feed ticks retain the label DOM. */}
      {description != null && (
        <div className="pk-live-metrics__description">
          {typeof description === 'string' ? (
            <MorphText text={description} animate={animate} />
          ) : (
            description
          )}
        </div>
      )}
      <AutoLayoutFlow className="pk-live-metrics__row">
        <AutoLayoutFlow className="pk-live-metrics__metric">
          <span className="pk-live-metrics__label">
            <MorphText text={priceToBeatLabel} animate={animate} />
          </span>
          <AutoLayoutFlow as="span" className="pk-live-metrics__value pk-live-metrics__target">
            {amountDisplay(priceToBeat)}
          </AutoLayoutFlow>
        </AutoLayoutFlow>
        <span className="pk-live-metrics__divider" aria-hidden="true" />
        <AutoLayoutFlow
          className="pk-live-metrics__metric pk-live-metrics__current"
          data-direction={tone}
        >
          <AutoLayoutFlow as="span" className="pk-live-metrics__caption">
            <span className="pk-live-metrics__label">
              <MorphText text={currentPriceLabel} animate={animate} />
            </span>
            {amount !== null && (
              <AutoLayoutFlow as="span" className="pk-live-metrics__delta">
                {tone !== 'flat' && (
                  <svg className="pk-live-metrics__caret" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M2 3.5h8a1 1 0 0 1 .82 1.57L6.82 10.8a1 1 0 0 1-1.64 0L1.18 5.07A1 1 0 0 1 2 3.5Z" />
                  </svg>
                )}
                {tone !== 'flat' && (
                  <span className="pk-visually-hidden">{tone === 'up' ? 'Up ' : 'Down '}</span>
                )}
                {amountDisplay(amount)}
                {percent != null && (
                  <span className="pk-live-metrics__percent">
                    {typeof percent === 'number' && Number.isFinite(percent) ? (
                      <AnimatedNumber
                        value={percent}
                        format={PERCENT_FORMAT}
                        locales={locale}
                        suffix="%"
                        animated={animate}
                      />
                    ) : (
                      <DynamicText animate={animate}>{percent}</DynamicText>
                    )}
                  </span>
                )}
              </AutoLayoutFlow>
            )}
          </AutoLayoutFlow>
          <AutoLayoutFlow as="span" className="pk-live-metrics__value">
            {amountDisplay(currentPrice)}
          </AutoLayoutFlow>
        </AutoLayoutFlow>
      </AutoLayoutFlow>
    </div>
  );
}
