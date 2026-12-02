import { useState } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import {
  BookIcon,
  InfoIcon,
  PaperAirplaneIcon,
  PlusIcon,
  SmileyIcon,
} from '@primer/octicons-react';
import { cn } from '../../utils/cn';
import { formatCurrency } from '../../utils/odds';
import { Avatar } from '../Avatar/Avatar';
import { Badge } from '../Badge/Badge';
import { Button, IconButton, type ButtonColors } from '../Button/Button';
import { Icon } from '../Icon/Icon';
import { CurrencyInput, StepperInput, TextInput } from '../Input/Input';
import { OutcomeButton, QuickPresetChip } from '../OutcomeButton/OutcomeButton';
import { Popover } from '../Overlays/Overlays';
import { Select } from '../Select/Select';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import { SegmentedControl } from '../Tabs/Tabs';
import { Text } from '../Typography/Typography';
import './TradeTicket.css';

export interface TradeTicketProps {
  eventTitle: string;
  outcomeLabel: string;
  thumbnailSrc?: string;
  thumbnailFallback?: string;
  thumbnailBg?: string;
  variant?: 'multi-outcome' | 'binary-split';
  side?: 'yes' | 'no';
  onSideChange?: (side: 'yes' | 'no') => void;
  yesLabel?: string;
  noLabel?: string;
  yesPriceCents?: number;
  noPriceCents?: number;
  yesTeamColor?: string;
  noTeamColor?: string;
  yesColors?: ButtonColors;
  noColors?: ButtonColors;
  bidCents?: number;
  askCents?: number;
  orderMode?: 'market' | 'limit';
  /** Initial market order amount. Defaults to 0. */
  defaultAmountUsd?: number;
  onOrderModeChange?: (mode: 'market' | 'limit') => void;
  showPositionsTab?: boolean;
  showOrderBookButton?: boolean;
  showComboButton?: boolean;
  showTradeChatToggle?: boolean;
  chatCount?: number;
  ctaLabel?: string;
  onOpenOrderBook?: () => void;
  onBuildCombo?: () => void;
  onSubmitOrder?: (order: {
    mode: 'market' | 'limit';
    side: 'yes' | 'no';
    amountUsd: number;
    limitPriceCents: number;
    shares: number;
    expiry: string;
  }) => void;
  className?: string;
}

export function TradeTicket({
  eventTitle,
  outcomeLabel,
  thumbnailSrc,
  thumbnailFallback,
  thumbnailBg,
  variant = 'multi-outcome',
  side: controlledSide,
  onSideChange,
  yesLabel = 'Yes',
  noLabel = 'No',
  yesPriceCents = 36,
  noPriceCents = 65,
  yesTeamColor,
  noTeamColor,
  yesColors,
  noColors,
  bidCents = 35,
  askCents = 36,
  orderMode: controlledMode,
  defaultAmountUsd = 0,
  onOrderModeChange,
  showPositionsTab = true,
  showOrderBookButton = true,
  showComboButton = false,
  showTradeChatToggle = false,
  chatCount = 93,
  ctaLabel = 'Log in to trade',
  onOpenOrderBook,
  onBuildCombo,
  onSubmitOrder,
  className,
}: TradeTicketProps) {
  const [uncontrolledSide, setUncontrolledSide] = useState<'yes' | 'no'>('yes');
  const [uncontrolledMode, setUncontrolledMode] = useState<'market' | 'limit'>('market');
  const [activeTab, setActiveTab] = useState<'trade' | 'positions'>('trade');
  const [railMode, setRailMode] = useState<'trade' | 'chat'>('trade');
  const [amountUsd, setAmountUsd] = useState(() =>
    Math.max(0, Number.isFinite(defaultAmountUsd) ? defaultAmountUsd : 0),
  );
  const [limitPrice, setLimitPrice] = useState<number>(yesPriceCents);
  const [shares, setShares] = useState<number>(0);
  const [expiry, setExpiry] = useState<string>('gtc');

  const side = controlledSide ?? uncontrolledSide;
  const orderMode = controlledMode ?? uncontrolledMode;

  const setSide = (next: 'yes' | 'no') => {
    if (controlledSide === undefined) setUncontrolledSide(next);
    onSideChange?.(next);
    setLimitPrice(next === 'yes' ? yesPriceCents : noPriceCents);
  };

  const setMode = (next: 'market' | 'limit') => {
    if (controlledMode === undefined) setUncontrolledMode(next);
    onOrderModeChange?.(next);
  };

  const activePriceCents = side === 'yes' ? yesPriceCents : noPriceCents;
  const feeRate = 0.037;
  const marketContracts = activePriceCents > 0 ? amountUsd / (activePriceCents / 100) : 0;
  const marketEstFees = amountUsd * feeRate;
  const marketToWin = Math.max(0, marketContracts - marketEstFees);
  const limitCost = shares * (limitPrice / 100) * (1 + feeRate * 0.5);

  const ctaVariant = variant === 'binary-split' && (yesTeamColor || noTeamColor) ? 'team' : 'brand';
  const ctaTeamColor = side === 'yes' ? yesTeamColor : noTeamColor;

  return (
    <AutoLayoutFlow
      as="aside"
      className={cn('pk-ticket-rail', className)}
      aria-label="Trade ticket"
    >
      {showTradeChatToggle && (
        <SegmentedControl
          size="md"
          fullWidth
          value={railMode}
          onChange={(id) => setRailMode(id as 'trade' | 'chat')}
          options={[
            { id: 'trade', label: 'Trade' },
            { id: 'chat', label: 'Chat', count: chatCount },
          ]}
        />
      )}

      {showComboButton && (
        <Button variant="combo" size="2xl" fullWidth onClick={onBuildCombo}>
          Build a Combo
        </Button>
      )}

      <SmoothSurface
        radius="lg"
        border
        borderColor="var(--pk-color-border)"
        background="var(--pk-color-elevated)"
        shadow="minimal-soft"
      >
        <AutoLayoutFlow className="pk-ticket__body">
          <AutoLayoutFlow className="pk-ticket__header">
            <AutoLayoutFlow className="pk-ticket__tabs" role="tablist" aria-label="Ticket views">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'trade'}
                onClick={() => setActiveTab('trade')}
                className="pk-ticket__tab-btn"
              >
                <Text variant="body-3-strong">Trade</Text>
              </button>
              {showPositionsTab && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'positions'}
                  onClick={() => setActiveTab('positions')}
                  className="pk-ticket__tab-btn"
                >
                  <Text variant="body-3-strong">Positions</Text>
                </button>
              )}
            </AutoLayoutFlow>

            <Select
              variant="inline"
              ariaLabel="Order type"
              value={orderMode}
              onChange={(v) => setMode(v as 'market' | 'limit')}
              options={[
                { value: 'market', label: 'Market' },
                { value: 'limit', label: 'Limit' },
              ]}
            />
          </AutoLayoutFlow>

          {activeTab === 'positions' ? (
            <div style={{ paddingBlock: 'var(--pk-space-6)', textAlign: 'center' }}>
              <Text variant="body-3-regular" color="tertiary">
                Sign in to view your open positions on this market.
              </Text>
            </div>
          ) : (
            <>
              <AutoLayoutFlow className="pk-ticket__context">
                <AutoLayoutFlow className="pk-ticket__context-meta">
                  <Avatar
                    src={thumbnailSrc}
                    alt={eventTitle}
                    fallback={thumbnailFallback}
                    bgColor={thumbnailBg}
                    size="lg"
                  />
                  <AutoLayoutFlow display="flex" direction="vertical" style={{ minInlineSize: 0 }}>
                    <Text variant="caption-1-regular" color="tertiary" truncate>
                      {eventTitle}
                    </Text>
                    <Text variant="body-3-strong" color="primary" truncate>
                      {variant === 'multi-outcome' ? (
                        <>
                          <span
                            style={{
                              color:
                                side === 'yes'
                                  ? 'var(--pk-color-content-accent-green)'
                                  : 'var(--pk-color-content-accent-red)',
                            }}
                          >
                            {side === 'yes' ? yesLabel : noLabel}
                          </span>{' '}
                          · {outcomeLabel}
                        </>
                      ) : (
                        outcomeLabel
                      )}
                    </Text>
                  </AutoLayoutFlow>
                </AutoLayoutFlow>

                {variant === 'multi-outcome' && (
                  <SegmentedControl
                    size="sm"
                    value={side}
                    onChange={(v) => setSide(v as 'yes' | 'no')}
                    options={[
                      { id: 'yes', label: yesLabel },
                      { id: 'no', label: noLabel },
                    ]}
                  />
                )}
              </AutoLayoutFlow>

              {variant === 'binary-split' && (
                <AutoLayoutFlow className="pk-ticket__split-outcomes">
                  <OutcomeButton
                    label={yesLabel}
                    priceCents={yesPriceCents}
                    tone={yesTeamColor ? 'team' : 'yes'}
                    teamColor={yesTeamColor}
                    colors={yesColors}
                    selected={side === 'yes'}
                    size="2xl"
                    widthMode="full"
                    onClick={() => setSide('yes')}
                  />
                  <OutcomeButton
                    label={noLabel}
                    priceCents={noPriceCents}
                    tone={noTeamColor ? 'team' : 'no'}
                    teamColor={noTeamColor}
                    colors={noColors}
                    selected={side === 'no'}
                    size="2xl"
                    widthMode="full"
                    onClick={() => setSide('no')}
                  />
                </AutoLayoutFlow>
              )}

              {orderMode === 'market' ? (
                <>
                  <AutoLayoutFlow className="pk-ticket__row">
                    <Text variant="body-3-strong" color="primary">
                      Amount
                    </Text>
                    <CurrencyInput value={amountUsd} onChange={setAmountUsd} />
                  </AutoLayoutFlow>

                  <AutoLayoutFlow className="pk-ticket__chips">
                    {[5, 10, 25].map((delta) => (
                      <QuickPresetChip
                        key={delta}
                        label={`+$${delta}`}
                        onClick={() => setAmountUsd((prev) => prev + delta)}
                      />
                    ))}
                  </AutoLayoutFlow>

                  {amountUsd > 0 && (
                    <AutoLayoutFlow className="pk-ticket__row">
                      <div className="pk-ticket__estimate-box">
                        <Text as="div" variant="body-3-strong" color="primary">
                          To win
                        </Text>
                        <Popover
                          align="start"
                          placement="top"
                          ariaLabel="Trade estimate"
                          trigger={({ onClick, ...aria }) => (
                            <AutoLayoutFlow
                              as="button"
                              type="button"
                              {...aria}
                              onClick={onClick}
                              className="pk-ticket__dotted-btn"
                            >
                              <Text variant="body-4-regular">Odds {activePriceCents}%</Text>
                            </AutoLayoutFlow>
                          )}
                          content={
                            <AutoLayoutFlow className="pk-ticket__estimate-inner">
                              <AutoLayoutFlow className="pk-ticket__estimate-row">
                                <Text variant="body-4-regular" color="tertiary">
                                  Odds
                                </Text>
                                <Text variant="body-4-strong" tabular>
                                  {activePriceCents}%
                                </Text>
                              </AutoLayoutFlow>
                              <AutoLayoutFlow className="pk-ticket__estimate-row">
                                <Text variant="body-4-regular" color="tertiary">
                                  Contracts
                                </Text>
                                <Text variant="body-4-strong" tabular>
                                  {marketContracts.toFixed(2)}
                                </Text>
                              </AutoLayoutFlow>
                              <AutoLayoutFlow className="pk-ticket__estimate-row">
                                <Text variant="body-4-regular" color="tertiary">
                                  Est. fees
                                </Text>
                                <Text variant="body-4-strong" tabular>
                                  {formatCurrency(marketEstFees)}
                                </Text>
                              </AutoLayoutFlow>
                              <AutoLayoutFlow className="pk-ticket__estimate-row">
                                <Text variant="body-4-regular" color="tertiary">
                                  Est. cost
                                </Text>
                                <Text variant="body-4-strong" tabular>
                                  {formatCurrency(amountUsd)}
                                </Text>
                              </AutoLayoutFlow>
                              <AutoLayoutFlow className="pk-ticket__estimate-row">
                                <Text variant="body-4-regular" color="tertiary">
                                  Payout
                                </Text>
                                <Text variant="body-4-strong" color="green" tabular>
                                  {formatCurrency(marketToWin)}
                                </Text>
                              </AutoLayoutFlow>
                            </AutoLayoutFlow>
                          }
                        />
                      </div>

                      <Text variant="heading-1-condensed" color="green" tabular>
                        {formatCurrency(marketToWin)}
                      </Text>
                    </AutoLayoutFlow>
                  )}
                </>
              ) : (
                <>
                  <AutoLayoutFlow className="pk-ticket__row">
                    <AutoLayoutFlow display="flex" direction="vertical">
                      <Text variant="body-3-strong" color="primary">
                        Limit price
                      </Text>
                      <Text variant="caption-1-regular" color="tertiary" tabular>
                        Bid {bidCents.toFixed(1)}¢ · Ask {askCents.toFixed(1)}¢
                      </Text>
                    </AutoLayoutFlow>
                    <StepperInput
                      value={limitPrice}
                      onChange={setLimitPrice}
                      min={1}
                      max={99}
                      suffix="¢"
                      ariaLabel="Limit price in cents"
                    />
                  </AutoLayoutFlow>

                  <AutoLayoutFlow className="pk-ticket__row">
                    <Text variant="body-3-strong" color="primary">
                      Shares
                    </Text>
                    <StepperInput
                      value={shares}
                      onChange={setShares}
                      min={0}
                      max={100000}
                      ariaLabel="Share quantity"
                    />
                  </AutoLayoutFlow>

                  <AutoLayoutFlow className="pk-ticket__chips">
                    {[-100, -10, 10, 100].map((delta) => (
                      <QuickPresetChip
                        key={delta}
                        label={delta > 0 ? `+${delta}` : String(delta)}
                        disabled={delta < 0 && shares <= 0}
                        onClick={() => setShares((prev) => Math.max(0, prev + delta))}
                      />
                    ))}
                  </AutoLayoutFlow>

                  <AutoLayoutFlow className="pk-ticket__row">
                    <Text variant="body-4-regular" color="tertiary">
                      Expires
                    </Text>
                    <Select
                      variant="inline"
                      ariaLabel="Order expiry"
                      value={expiry}
                      onChange={setExpiry}
                      options={[
                        { value: 'gtc', label: "Good 'til canceled" },
                        { value: 'ioc', label: 'Immediate or cancel' },
                        { value: 'eod', label: '12am PT' },
                      ]}
                    />
                  </AutoLayoutFlow>

                  {shares > 0 && (
                    <AutoLayoutFlow
                      display="flex"
                      aria-live="polite"
                      as="div"
                      direction="vertical"
                      gap="var(--pk-space-1-5)"
                    >
                      <AutoLayoutFlow className="pk-ticket__row">
                        <Text variant="body-4-regular" color="tertiary">
                          Matched shares <Icon icon={InfoIcon} size="xs" />
                        </Text>
                        <Text variant="body-4-strong" tabular>
                          {shares}
                        </Text>
                      </AutoLayoutFlow>
                      <AutoLayoutFlow className="pk-ticket__row">
                        <Text variant="body-4-regular" color="tertiary">
                          Cost <Icon icon={InfoIcon} size="xs" />
                        </Text>
                        <Text variant="body-4-strong" tabular>
                          {formatCurrency(limitCost)}
                        </Text>
                      </AutoLayoutFlow>
                      <AutoLayoutFlow className="pk-ticket__row">
                        <Text variant="body-3-strong" color="primary">
                          To win
                        </Text>
                        <Text variant="heading-3-strong" color="green" tabular>
                          {formatCurrency(shares)}
                        </Text>
                      </AutoLayoutFlow>
                    </AutoLayoutFlow>
                  )}
                </>
              )}

              <AutoLayoutFlow className="pk-ticket__cta-row">
                {showOrderBookButton && (
                  <IconButton
                    icon={BookIcon}
                    variant="secondary"
                    size="2xl"
                    depth
                    aria-label="Open order book"
                    onClick={onOpenOrderBook}
                  />
                )}
                <Button
                  variant={ctaVariant}
                  teamColor={ctaTeamColor}
                  size="2xl"
                  depth
                  fullWidth
                  onClick={() =>
                    onSubmitOrder?.({
                      mode: orderMode,
                      side,
                      amountUsd,
                      limitPriceCents: limitPrice,
                      shares,
                      expiry,
                    })
                  }
                >
                  {ctaLabel}
                </Button>
              </AutoLayoutFlow>
            </>
          )}
        </AutoLayoutFlow>
      </SmoothSurface>
    </AutoLayoutFlow>
  );
}

export interface ChatMessage {
  id: string;
  user: string;
  avatarFallback?: string;
  avatarColor?: string;
  avatarTextColor?: string;
  badgeText?: string;
  badgeTone?: 'brand' | 'yes' | 'no' | 'neutral';
  text: string;
}

export interface ChatPanelProps {
  activeCountLabel?: string;
  messages: ChatMessage[];
  typingLabel?: string;
  placeholder?: string;
  onOpenFullChat?: () => void;
  onSendMessage?: (text: string) => void;
  className?: string;
}

export function ChatPanel({
  activeCountLabel = '3.6K chatting',
  messages,
  typingLabel,
  placeholder = 'Say something...',
  onOpenFullChat,
  onSendMessage,
  className,
}: ChatPanelProps) {
  const [draft, setDraft] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage?.(trimmed);
    setDraft('');
  };

  return (
    <SmoothSurface
      as="section"
      radius="lg"
      border
      borderColor="var(--pk-color-border)"
      background="var(--pk-color-elevated)"
      shadow="minimal-soft"
      aria-label="Live market chat"
      className={cn('pk-auto-layout-flow', 'pk-ticket-rail', className)}
    >
      <AutoLayoutFlow className="pk-chat-card__body">
        <AutoLayoutFlow className="pk-chat-card__header">
          <Text as="h2" variant="body-3-strong" color="primary" tabular>
            {activeCountLabel}
          </Text>
          <Button variant="grouped" size="md" pill onClick={onOpenFullChat}>
            Open chat
          </Button>
        </AutoLayoutFlow>

        <AutoLayoutFlow className="pk-chat-card__feed">
          {messages.map((msg) => (
            <AutoLayoutFlow key={msg.id} className="pk-chat-msg">
              <Avatar
                alt={msg.user}
                fallback={msg.avatarFallback}
                bgColor={msg.avatarColor}
                textColor={msg.avatarTextColor}
                size="sm"
                shape="circle"
              />
              <AutoLayoutFlow display="flex" direction="vertical" gap="var(--pk-space-0-5)">
                <AutoLayoutFlow className="pk-chat-msg__head">
                  <Text variant="body-4-strong" color="primary">
                    {msg.user}
                  </Text>
                  {msg.badgeText && (
                    <Badge variant={msg.badgeTone ?? 'brand'} size="xs">
                      {msg.badgeText}
                    </Badge>
                  )}
                </AutoLayoutFlow>
                <Text variant="body-4-regular" color="secondary" wrap="pretty">
                  {msg.text}
                </Text>
              </AutoLayoutFlow>
            </AutoLayoutFlow>
          ))}
        </AutoLayoutFlow>

        {typingLabel && (
          <Text variant="caption-1-regular" color="tertiary">
            {typingLabel}
          </Text>
        )}

        <AutoLayoutFlow as="form" onSubmit={handleSubmit} className="pk-chat-card__compose">
          <IconButton icon={PlusIcon} variant="ghost" size="sm" aria-label="Attach position" />
          <TextInput
            size="sm"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={placeholder}
            aria-label="Chat message"
            trailingSlot={
              draft.trim() ? (
                <IconButton
                  icon={PaperAirplaneIcon}
                  type="submit"
                  variant="ghost"
                  size="xs"
                  aria-label="Send message"
                />
              ) : (
                <Icon
                  icon={SmileyIcon}
                  size="md"
                  style={{ color: 'var(--pk-color-content-tertiary)' }}
                />
              )
            }
          />
        </AutoLayoutFlow>
      </AutoLayoutFlow>
    </SmoothSurface>
  );
}
