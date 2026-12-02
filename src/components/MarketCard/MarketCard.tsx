import { useState } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GraphIcon,
  PulseIcon,
} from '@primer/octicons-react';
import { cn } from '../../utils/cn';
import { formatMultiplier } from '../../utils/odds';
import { Avatar } from '../Avatar/Avatar';
import { DeltaIndicator, LiveBadge } from '../Badge/Badge';
import { Button, IconButton } from '../Button/Button';
import { Icon, type OcticonProps } from '../Icon/Icon';
import { OrderBook, type OrderBookLevel } from '../OrderBook/OrderBook';
import { OutcomeButton } from '../OutcomeButton/OutcomeButton';
import { ProgressBar } from '../ProgressBar/ProgressBar';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import { Text } from '../Typography/Typography';
import './MarketCard.css';

export interface MarketOutcomeItem {
  id: string;
  label: string;
  avatarSrc?: string;
  avatarColor?: string;
  priceCents: number;
  tone?: 'yes' | 'no' | 'neutral' | 'team';
  teamColor?: string;
  alwaysColored?: boolean;
  directionIcon?: 'up' | 'down';
}

export interface MarketCardProps {
  variant?: 'event' | 'sports' | 'crypto-live' | 'crypto-compact' | 'hero';
  title: string;
  subtitle?: string;
  categoryLabel?: string;
  thumbnailSrc?: string;
  thumbnailFallback?: string;
  thumbnailBg?: string;
  liveText?: string;
  marketCountLabel?: string;
  outcomes: MarketOutcomeItem[];
  moreCount?: number;
  selectedOutcomeId?: string;
  onSelectOutcome?: (outcomeId: string) => void;
  /** Supplemental visual supplied by the consumer for hero and compact crypto cards. */
  visual?: React.ReactNode;
  heroComments?: Array<{ user: string; text: string }>;
  onCarouselPrev?: () => void;
  onCarouselNext?: () => void;
  className?: string;
}

export function MarketCard({
  variant = 'event',
  title,
  subtitle,
  categoryLabel,
  thumbnailSrc,
  thumbnailFallback,
  thumbnailBg,
  liveText,
  marketCountLabel,
  outcomes,
  moreCount,
  selectedOutcomeId,
  onSelectOutcome,
  visual,
  heroComments,
  onCarouselPrev,
  onCarouselNext,
  className,
}: MarketCardProps) {
  if (variant === 'crypto-compact') {
    return (
      <SmoothSurface
        as="article"
        radius="lg"
        border
        borderColor="var(--pk-color-border)"
        background="var(--pk-color-elevated)"
        shadow="minimal-soft"
        className={cn('pk-market-card', className)}
      >
        <AutoLayoutFlow className="pk-compact-market-card__grid">
          <AutoLayoutFlow display="flex" direction="vertical" gap="var(--pk-space-3)">
            <AutoLayoutFlow className="pk-market-card__title-group">
              <Avatar
                src={thumbnailSrc}
                alt={title}
                fallback={thumbnailFallback}
                bgColor={thumbnailBg}
                size="lg"
              />
              <AutoLayoutFlow className="pk-market-card__meta-stack">
                <Text variant="body-2-strong" color="primary" truncate>
                  {title}
                </Text>
                <AutoLayoutFlow display="flex" alignItems="center" gap="var(--pk-space-2)">
                  {liveText && <LiveBadge label={liveText} />}
                  {subtitle && (
                    <Text variant="body-4-regular" color="tertiary">
                      {subtitle}
                    </Text>
                  )}
                </AutoLayoutFlow>
              </AutoLayoutFlow>
            </AutoLayoutFlow>
            {visual}
          </AutoLayoutFlow>

          <AutoLayoutFlow className="pk-compact-market-card__actions">
            {outcomes.slice(0, 2).map((o) => (
              <OutcomeButton
                key={o.id}
                priceCents={o.priceCents}
                tone={o.tone ?? 'neutral'}
                alwaysColored={o.alwaysColored ?? true}
                squishOnSelection={false}
                selected={selectedOutcomeId === o.id}
                size="xl"
                onClick={() => onSelectOutcome?.(o.id)}
              />
            ))}
          </AutoLayoutFlow>
        </AutoLayoutFlow>
      </SmoothSurface>
    );
  }

  if (variant === 'hero') {
    const showAside = visual != null || onCarouselPrev || onCarouselNext;
    return (
      <SmoothSurface
        as="article"
        radius="lg"
        border
        borderColor="var(--pk-color-border)"
        background="var(--pk-color-elevated)"
        shadow="minimal-soft"
        className={cn('pk-market-card', className)}
      >
        <AutoLayoutFlow
          className={cn('pk-hero-card__grid', showAside && 'pk-hero-card__grid--with-aside')}
        >
          <AutoLayoutFlow display="flex" direction="vertical" gap="var(--pk-space-4)">
            <AutoLayoutFlow display="flex" direction="vertical" gap="var(--pk-space-1)">
              {categoryLabel && (
                <Text variant="body-4-regular" color="tertiary">
                  {categoryLabel}
                </Text>
              )}
              <Text as="h2" variant="heading-2-strong" color="primary" wrap="balance">
                {title}
              </Text>
            </AutoLayoutFlow>

            <AutoLayoutFlow className="pk-market-card__outcomes">
              {outcomes.slice(0, 3).map((o) => (
                <AutoLayoutFlow key={o.id} className="pk-market-card__outcome-row">
                  <AutoLayoutFlow className="pk-market-card__outcome-left">
                    {(o.avatarSrc || o.avatarColor) && (
                      <Avatar src={o.avatarSrc} alt={o.label} size="md" bgColor={o.avatarColor} />
                    )}
                    <AutoLayoutFlow className="pk-market-card__outcome-text">
                      <Text variant="body-3-strong" color="primary" truncate>
                        {o.label}
                      </Text>
                      <ProgressBar
                        value={o.priceCents}
                        tone={o.tone === 'yes' ? 'yes' : o.tone === 'no' ? 'no' : 'brand'}
                      />
                    </AutoLayoutFlow>
                  </AutoLayoutFlow>
                  <Text variant="body-3-regular" color="tertiary" tabular>
                    {formatMultiplier(o.priceCents)}
                  </Text>
                  <OutcomeButton
                    priceCents={o.priceCents}
                    tone={o.tone ?? 'neutral'}
                    squishOnSelection={false}
                    selected={selectedOutcomeId === o.id}
                    onClick={() => onSelectOutcome?.(o.id)}
                  />
                </AutoLayoutFlow>
              ))}
            </AutoLayoutFlow>

            {moreCount !== undefined && moreCount > 0 && (
              <Text variant="body-3-regular" color="tertiary">
                {moreCount} more
              </Text>
            )}

            {heroComments && heroComments.length > 0 && (
              <AutoLayoutFlow className="pk-hero-card__comments">
                {heroComments.slice(0, 2).map((c, idx) => (
                  <AutoLayoutFlow key={idx} className="pk-hero-card__comment">
                    <Avatar alt={c.user} size="xs" shape="circle" />
                    <AutoLayoutFlow display="flex" direction="vertical">
                      <Text variant="caption-1-regular" color="tertiary">
                        {c.user}
                      </Text>
                      <Text variant="body-4-regular" color="primary" truncate={2}>
                        {c.text}
                      </Text>
                    </AutoLayoutFlow>
                  </AutoLayoutFlow>
                ))}
              </AutoLayoutFlow>
            )}
          </AutoLayoutFlow>

          {showAside && (
            <AutoLayoutFlow display="flex" direction="vertical" gap="var(--pk-space-2)">
              {(onCarouselPrev || onCarouselNext) && (
                <AutoLayoutFlow display="flex" justifyContent="flex-end" gap="var(--pk-space-1)">
                  <IconButton
                    icon={ChevronLeftIcon}
                    variant="ghost"
                    size="md"
                    aria-label="Previous featured market"
                    onClick={onCarouselPrev}
                  />
                  <IconButton
                    icon={ChevronRightIcon}
                    variant="ghost"
                    size="md"
                    aria-label="Next featured market"
                    onClick={onCarouselNext}
                  />
                </AutoLayoutFlow>
              )}
              {visual}
            </AutoLayoutFlow>
          )}
        </AutoLayoutFlow>
      </SmoothSurface>
    );
  }

  return (
    <SmoothSurface
      as="article"
      radius="lg"
      border
      borderColor="var(--pk-color-border)"
      background="var(--pk-color-elevated)"
      shadow="minimal-soft"
      className={cn('pk-market-card', className)}
    >
      <AutoLayoutFlow className="pk-market-card__body">
        <AutoLayoutFlow className="pk-market-card__header">
          <AutoLayoutFlow className="pk-market-card__title-group">
            {(thumbnailSrc || thumbnailFallback) && (
              <Avatar
                src={thumbnailSrc}
                alt={title}
                fallback={thumbnailFallback}
                bgColor={thumbnailBg}
                size="lg"
              />
            )}
            <AutoLayoutFlow className="pk-market-card__meta-stack">
              <Text as="h3" variant="body-2-strong" color="primary" wrap="balance">
                {title}
              </Text>
              <AutoLayoutFlow display="flex" alignItems="center" gap="var(--pk-space-2)">
                {liveText && <LiveBadge label={liveText} />}
                {subtitle && (
                  <Text variant="body-4-regular" color="tertiary">
                    {subtitle}
                  </Text>
                )}
              </AutoLayoutFlow>
            </AutoLayoutFlow>
          </AutoLayoutFlow>
        </AutoLayoutFlow>

        <AutoLayoutFlow className="pk-market-card__outcomes">
          {outcomes.map((o) => {
            const barTone =
              o.tone === 'yes'
                ? 'yes'
                : o.tone === 'no'
                  ? 'no'
                  : o.tone === 'team'
                    ? 'custom'
                    : 'brand';

            return (
              <AutoLayoutFlow key={o.id} className="pk-market-card__outcome-row">
                <AutoLayoutFlow className="pk-market-card__outcome-left">
                  {o.directionIcon ? (
                    <SmoothSurface
                      as="span"
                      radius="3xs"
                      background={
                        o.directionIcon === 'up'
                          ? 'var(--pk-color-green-subtle)'
                          : 'var(--pk-color-red-subtle)'
                      }
                      inline
                      style={{
                        inlineSize: 'var(--pk-control-sm)',
                        blockSize: 'var(--pk-control-sm)',
                        color:
                          o.directionIcon === 'up'
                            ? 'var(--pk-color-content-accent-green)'
                            : 'var(--pk-color-content-accent-red)',
                      }}
                    >
                      <Icon
                        icon={o.directionIcon === 'up' ? ArrowUpIcon : ArrowDownIcon}
                        size="sm"
                      />
                    </SmoothSurface>
                  ) : (
                    (o.avatarSrc || o.avatarColor) && (
                      <Avatar
                        src={o.avatarSrc}
                        alt={o.label}
                        bgColor={o.avatarColor}
                        size="sm"
                        shape={variant === 'sports' ? 'circle' : 'square'}
                      />
                    )
                  )}

                  <AutoLayoutFlow className="pk-market-card__outcome-text">
                    <Text variant="body-3-strong" color="primary" truncate>
                      {o.label}
                    </Text>
                    <ProgressBar value={o.priceCents} tone={barTone} color={o.teamColor} />
                  </AutoLayoutFlow>
                </AutoLayoutFlow>

                <Text variant="body-3-regular" color="tertiary" tabular>
                  {formatMultiplier(o.priceCents)}
                </Text>

                <OutcomeButton
                  priceCents={o.priceCents}
                  tone={o.tone ?? 'neutral'}
                  teamColor={o.teamColor}
                  alwaysColored={o.alwaysColored ?? variant === 'crypto-live'}
                  squishOnSelection={false}
                  selected={selectedOutcomeId === o.id}
                  onClick={() => onSelectOutcome?.(o.id)}
                />
              </AutoLayoutFlow>
            );
          })}
        </AutoLayoutFlow>

        {marketCountLabel && (
          <AutoLayoutFlow className="pk-market-card__footer">
            <AutoLayoutFlow
              as="span"
              display="inline-flex"
              alignItems="center"
              gap="var(--pk-space-1-5)"
            >
              <Icon icon={GraphIcon} size="xs" />
              <Text variant="caption-1-regular" color="tertiary">
                {marketCountLabel}
              </Text>
            </AutoLayoutFlow>
          </AutoLayoutFlow>
        )}
      </AutoLayoutFlow>
    </SmoothSurface>
  );
}

export interface OutcomeRowProps {
  title: string;
  probabilityPercent: number;
  deltaPercent?: string;
  deltaDirection?: 'up' | 'down' | 'flat';
  yesPriceCents: number;
  noPriceCents: number;
  selectedSide?: 'yes' | 'no' | null;
  defaultExpanded?: boolean;
  onSelectSide?: (side: 'yes' | 'no') => void;
  orderBookAsks?: OrderBookLevel[];
  orderBookBids?: OrderBookLevel[];
  className?: string;
}

export function OutcomeRow({
  title,
  probabilityPercent,
  deltaPercent,
  deltaDirection = 'up',
  yesPriceCents,
  noPriceCents,
  selectedSide,
  defaultExpanded = false,
  onSelectSide,
  orderBookAsks = [],
  orderBookBids = [],
  className,
}: OutcomeRowProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className={cn('pk-outcome-detail-row', className)}>
      <AutoLayoutFlow className="pk-outcome-detail-row__header">
        <AutoLayoutFlow
          as="button"
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((e) => !e)}
          className="pk-outcome-detail-row__trigger"
        >
          <Text variant="body-2-strong" color="primary" truncate>
            {title}
          </Text>
        </AutoLayoutFlow>

        <AutoLayoutFlow className="pk-outcome-detail-row__prob">
          <Text variant="heading-3-strong" color="primary" tabular>
            {probabilityPercent}%
          </Text>
          {deltaPercent && <DeltaIndicator value={deltaPercent} direction={deltaDirection} />}
        </AutoLayoutFlow>

        <AutoLayoutFlow className="pk-outcome-detail-row__btns">
          <OutcomeButton
            label="Yes"
            priceCents={yesPriceCents}
            tone="yes"
            widthMode="row"
            selected={selectedSide === 'yes'}
            onClick={() => onSelectSide?.('yes')}
          />
          <OutcomeButton
            label="No"
            priceCents={noPriceCents}
            tone="no"
            widthMode="row"
            selected={selectedSide === 'no'}
            onClick={() => onSelectSide?.('no')}
          />
        </AutoLayoutFlow>
      </AutoLayoutFlow>

      {expanded && (
        <div className="pk-outcome-detail-row__drawer">
          <OrderBook asks={orderBookAsks} bids={orderBookBids} lastPriceCents={yesPriceCents} />
        </div>
      )}
    </div>
  );
}

export interface MatchupScorebugProps {
  awayAbbr: string;
  awayRecord: string;
  awayColor: string;
  homeAbbr: string;
  homeRecord: string;
  homeColor: string;
  dateLabel: string;
  timeLabel: string;
  className?: string;
}

export function MatchupScorebug({
  awayAbbr,
  awayRecord,
  awayColor,
  homeAbbr,
  homeRecord,
  homeColor,
  dateLabel,
  timeLabel,
  className,
}: MatchupScorebugProps) {
  return (
    <AutoLayoutFlow className={cn('pk-scorebug', className)}>
      <AutoLayoutFlow className="pk-scorebug__team">
        <Avatar
          alt={awayAbbr}
          fallback={awayAbbr}
          bgColor={awayColor}
          textColor="var(--pk-color-fixed-white)"
          size="xl"
          shape="circle"
        />
        <Text variant="body-3-strong" color="primary">
          {awayAbbr}
        </Text>
        <Text variant="caption-1-regular" color="tertiary" tabular>
          {awayRecord}
        </Text>
      </AutoLayoutFlow>

      <AutoLayoutFlow className="pk-scorebug__center">
        <Text variant="body-3-strong" color="primary">
          {dateLabel}
        </Text>
        <Text variant="caption-1-regular" color="tertiary">
          {timeLabel}
        </Text>
      </AutoLayoutFlow>

      <AutoLayoutFlow className="pk-scorebug__team">
        <Avatar
          alt={homeAbbr}
          fallback={homeAbbr}
          bgColor={homeColor}
          textColor="var(--pk-color-fixed-white)"
          size="xl"
          shape="circle"
        />
        <Text variant="body-3-strong" color="primary">
          {homeAbbr}
        </Text>
        <Text variant="caption-1-regular" color="tertiary" tabular>
          {homeRecord}
        </Text>
      </AutoLayoutFlow>
    </AutoLayoutFlow>
  );
}

export interface PredictionHubCardProps {
  title: string;
  description: string;
  ctaLabel: string;
  onCtaClick?: () => void;
  icon?: React.ComponentType<OcticonProps>;
  badgeLabel?: string;
  secondaryLabel?: string;
  onSecondaryClick?: () => void;
  className?: string;
}

export function PredictionHubCard({
  title,
  description,
  ctaLabel,
  onCtaClick,
  icon = PulseIcon,
  badgeLabel,
  secondaryLabel,
  onSecondaryClick,
  className,
}: PredictionHubCardProps) {
  return (
    <SmoothSurface
      radius="xl"
      border
      background="var(--pk-color-elevated)"
      className={cn('pk-hub-card', className)}
    >
      <AutoLayoutFlow className="pk-hub-card__body">
        <AutoLayoutFlow className="pk-hub-card__head">
          <SmoothSurface
            radius="md"
            background="var(--pk-color-brand-subtle)"
            className="pk-auto-layout-flow pk-hub-card__icon-box"
          >
            <Icon icon={icon} size="md" />
          </SmoothSurface>
          {badgeLabel && (
            <Text variant="caption-1-condensed" color="brand">
              {badgeLabel}
            </Text>
          )}
        </AutoLayoutFlow>

        <AutoLayoutFlow className="pk-hub-card__copy">
          <Text variant="body-2-strong" color="primary">
            {title}
          </Text>
          <Text variant="body-3-regular" color="secondary" wrap="pretty">
            {description}
          </Text>
        </AutoLayoutFlow>

        <AutoLayoutFlow className="pk-hub-card__actions">
          <Button variant="brand" size="md" onClick={onCtaClick}>
            {ctaLabel}
          </Button>
          {secondaryLabel && (
            <Button variant="outline" size="md" onClick={onSecondaryClick}>
              {secondaryLabel}
            </Button>
          )}
        </AutoLayoutFlow>
      </AutoLayoutFlow>
    </SmoothSurface>
  );
}
