import { useId, useState } from 'react';
import { ClockIcon, PulseIcon } from '@primer/octicons-react';
import { cn } from '../../utils/cn';
import { DeltaIndicator, StreakPills } from '../Badge/Badge';
import { Icon } from '../Icon/Icon';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import { Text } from '../Typography/Typography';
import './Charts.css';

export interface SparklineProps {
  data: number[];
  color?: string;
  height?: 'sm' | 'md';
  showFill?: boolean;
  className?: string;
}

export function Sparkline({
  data,
  color = 'var(--pk-color-orange-500)',
  height = 'sm',
  showFill = true,
  className,
}: SparklineProps) {
  const gradId = useId();
  const pts = data.length >= 2 ? data : [50, 50];
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const span = Math.max(1, max - min);
  const w = 240;
  const h = 72;
  const pad = 6;

  const coords = pts.map((v, idx) => ({
    x: (idx / (pts.length - 1)) * (w - pad * 2) + pad,
    y: h - pad - ((v - min) / span) * (h - pad * 2),
  }));

  const lineD = coords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const areaD = `${lineD} L ${coords[coords.length - 1].x.toFixed(1)} ${h} L ${coords[0].x.toFixed(1)} ${h} Z`;
  const last = coords[coords.length - 1];

  return (
    <div
      className={cn(
        'pk-chart__canvas-wrap',
        height === 'sm' && 'pk-chart__canvas-wrap--sm',
        className,
      )}
    >
      <svg
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
        className="pk-chart__svg"
        role="img"
        aria-label="Price sparkline"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.16" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {showFill && <path d={areaD} fill={`url(#${gradId})`} />}
        <path d={lineD} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
        <circle cx={last.x} cy={last.y} r={3.5} fill={color} />
      </svg>
    </div>
  );
}

export interface PriceSeries {
  id: string;
  label: string;
  color: string;
  currentValue: number;
  points: number[];
}

export interface PriceChartProps {
  series: PriceSeries[];
  xLabels?: string[];
  timeframes?: string[];
  activeTimeframe?: string;
  onTimeframeChange?: (tf: string) => void;
  closeDateLabel?: string;
  stepped?: boolean;
  showWatermark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

function buildStepPath(coords: Array<{ x: number; y: number }>): string {
  if (coords.length === 0) return '';
  const cmds = [`M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`];
  for (let i = 1; i < coords.length; i++) {
    cmds.push(`H ${coords[i].x.toFixed(1)}`);
    cmds.push(`V ${coords[i].y.toFixed(1)}`);
  }
  return cmds.join(' ');
}

function buildLinearPath(coords: Array<{ x: number; y: number }>): string {
  return coords
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
}

export function PriceChart({
  series,
  xLabels = ['Nov 8', 'Nov 15', 'Nov 22', 'Nov 29'],
  timeframes = ['1H', '6H', '1D', '1W', '1M', 'All'],
  activeTimeframe = 'All',
  onTimeframeChange,
  closeDateLabel,
  stepped = true,
  showWatermark = true,
  size = 'md',
  className,
}: PriceChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const vw = 680;
  const vh = 220;
  const padRight = 38;
  const padTop = 10;
  const padBottom = 26;
  const plotW = vw - padRight;
  const plotH = vh - padTop - padBottom;
  const yTicks = [100, 80, 60, 40, 20, 0];
  const pointCount = Math.max(2, series[0]?.points.length ?? 2);

  const toCoords = (pts: number[]) =>
    pts.map((val, idx) => ({
      x: (idx / (pts.length - 1)) * plotW,
      y: padTop + (1 - Math.max(0, Math.min(100, val)) / 100) * plotH,
    }));

  const hoverX = hoverIdx !== null ? (hoverIdx / (pointCount - 1)) * plotW : null;

  return (
    <div className={cn('pk-chart', className)}>
      {showWatermark && (
        <div className="pk-chart__watermark" aria-hidden="true">
          <Text variant="body-4-strong">Polymarket</Text>
        </div>
      )}

      <div className="pk-chart__legend">
        {series.map((s) => (
          <div key={s.id} className="pk-chart__legend-item">
            <span className="pk-chart__legend-dot" style={{ background: s.color }} />
            <Text variant="body-4-regular" color="secondary">
              {s.label}
            </Text>
            <Text variant="body-4-strong" color="primary" tabular>
              {hoverIdx !== null
                ? `${Math.round(s.points[hoverIdx] ?? s.currentValue)}%`
                : `${s.currentValue}%`}
            </Text>
          </div>
        ))}
      </div>

      <div
        className={cn(
          'pk-chart__canvas-wrap',
          size === 'sm' && 'pk-chart__canvas-wrap--sm',
          size === 'lg' && 'pk-chart__canvas-wrap--lg',
        )}
      >
        <svg
          viewBox={`0 0 ${vw} ${vh}`}
          className="pk-chart__svg"
          role="img"
          aria-label="Probability chart"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = Math.max(
              0,
              Math.min(1, (e.clientX - rect.left) / (rect.width * (plotW / vw))),
            );
            setHoverIdx(Math.round(relX * (pointCount - 1)));
          }}
          onMouseLeave={() => setHoverIdx(null)}
        >
          {yTicks.map((tick) => {
            const y = padTop + (1 - tick / 100) * plotH;
            return (
              <g key={tick}>
                <line x1={0} y1={y} x2={plotW} y2={y} className="pk-chart__grid-line" />
                <text x={plotW + 8} y={y + 3} className="pk-chart__axis-label">
                  {tick}%
                </text>
              </g>
            );
          })}

          {xLabels.map((lbl, idx) => {
            const x = ((idx + 0.5) / xLabels.length) * plotW;
            return (
              <text key={lbl} x={x} y={vh - 4} textAnchor="middle" className="pk-chart__axis-label">
                {lbl}
              </text>
            );
          })}

          {hoverX !== null && (
            <line
              x1={hoverX}
              y1={padTop}
              x2={hoverX}
              y2={padTop + plotH}
              stroke="var(--pk-color-border-strong)"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
          )}

          {series.map((s) => {
            const coords = toCoords(s.points);
            const path = stepped ? buildStepPath(coords) : buildLinearPath(coords);
            const endPt = coords[coords.length - 1];
            const activePt = hoverIdx !== null ? coords[hoverIdx] : endPt;
            return (
              <g key={s.id}>
                <path
                  d={path}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {activePt && (
                  <>
                    <circle cx={activePt.x} cy={activePt.y} r={7} fill={s.color} opacity={0.18} />
                    <circle cx={activePt.x} cy={activePt.y} r={3.5} fill={s.color} />
                  </>
                )}
              </g>
            );
          })}
        </svg>

        {hoverIdx !== null && (
          <SmoothSurface
            radius="sm"
            border
            borderColor="var(--pk-color-border)"
            background="var(--pk-color-elevated)"
            shadow="minimal"
            className="pk-chart__tooltip"
            style={{
              insetInlineStart: `${Math.min(75, Math.max(4, (hoverIdx / (pointCount - 1)) * 85))}%`,
            }}
          >
            <div className="pk-chart__tooltip-inner">
              {series.map((s) => (
                <div
                  key={s.id}
                  style={{ display: 'flex', alignItems: 'center', gap: 'var(--pk-space-2)' }}
                >
                  <span className="pk-chart__legend-dot" style={{ background: s.color }} />
                  <Text variant="caption-1-regular" color="secondary">
                    {s.label}
                  </Text>
                  <Text variant="caption-1-condensed" color="primary" tabular>
                    {Math.round(s.points[hoverIdx] ?? s.currentValue)}%
                  </Text>
                </div>
              ))}
            </div>
          </SmoothSurface>
        )}
      </div>

      <div className="pk-chart__footer">
        <div className="pk-chart__meta">
          {closeDateLabel && (
            <>
              <Icon icon={ClockIcon} size="sm" />
              <Text variant="body-3-regular" color="tertiary">
                {closeDateLabel}
              </Text>
            </>
          )}
        </div>
        <div className="pk-chart__timeframes" role="group" aria-label="Timeframe">
          {timeframes.map((tf) => {
            const active = tf === activeTimeframe;
            return (
              <button
                key={tf}
                type="button"
                aria-pressed={active}
                onClick={() => onTimeframeChange?.(tf)}
                className="pk-tf-btn"
              >
                <Text variant="body-3-strong">{tf}</Text>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export interface CountdownRingProps {
  remainingSeconds: number;
  totalSeconds: number;
  className?: string;
}

export function CountdownRing({ remainingSeconds, totalSeconds, className }: CountdownRingProps) {
  const radius = 20;
  const circ = 2 * Math.PI * radius;
  const pct = totalSeconds > 0 ? Math.max(0, Math.min(1, remainingSeconds / totalSeconds)) : 0;
  const dashOffset = circ * (1 - pct);
  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div
      className={cn('pk-countdown-ring', className)}
      role="timer"
      aria-label={`${formatted} remaining`}
    >
      <svg viewBox="0 0 48 48" className="pk-countdown-ring__svg">
        <circle cx="24" cy="24" r={radius} className="pk-countdown-ring__track" />
        <circle
          cx="24"
          cy="24"
          r={radius}
          strokeDasharray={circ}
          strokeDashoffset={dashOffset}
          className="pk-countdown-ring__fill"
        />
      </svg>
      <span className="pk-countdown-ring__label">{formatted}</span>
    </div>
  );
}

export interface LivePriceChartProps {
  priceToBeat: number;
  currentPrice: number;
  deltaAmount: string;
  deltaPercent: string;
  remainingSeconds: number;
  totalSeconds?: number;
  points: number[];
  pastOutcomes?: Array<'up' | 'down'>;
  timeframes?: string[];
  activeTimeframe?: string;
  onTimeframeChange?: (tf: string) => void;
  className?: string;
}

export function LivePriceChart({
  priceToBeat,
  currentPrice,
  deltaAmount,
  deltaPercent,
  remainingSeconds,
  totalSeconds = 300,
  points,
  pastOutcomes = ['down', 'up', 'up', 'down', 'down'],
  timeframes = ['Live', '5M', '15M'],
  activeTimeframe = 'Live',
  onTimeframeChange,
  className,
}: LivePriceChartProps) {
  const isUp = currentPrice >= priceToBeat;
  const fmtUsd = (n: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);

  const vw = 680;
  const vh = 200;
  const padRight = 54;
  const padY = 16;
  const plotW = vw - padRight;
  const plotH = vh - padY * 2;
  const allVals = [...points, priceToBeat];
  const min = Math.min(...allVals) - 0.5;
  const max = Math.max(...allVals) + 0.5;
  const span = Math.max(1, max - min);
  const toY = (v: number) => padY + (1 - (v - min) / span) * plotH;
  const targetY = toY(priceToBeat);

  const coords = points.map((v, idx) => ({
    x: (idx / Math.max(1, points.length - 1)) * plotW,
    y: toY(v),
  }));
  const lineD = buildLinearPath(coords);
  const endPt = coords[coords.length - 1];
  const strokeColor = isUp ? 'var(--pk-color-green-600)' : 'var(--pk-color-orange-500)';

  return (
    <div className={cn('pk-chart', className)}>
      <div className="pk-live-chart-header">
        <div className="pk-live-chart-metrics">
          <div className="pk-live-chart-metric">
            <Text variant="caption-1-regular" color="tertiary">
              Price to beat
            </Text>
            <Text variant="heading-2-condensed" color="secondary" tabular>
              {fmtUsd(priceToBeat)}
            </Text>
          </div>
          <div className="pk-live-chart-metric">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--pk-space-2)' }}>
              <Text variant="caption-1-regular" color="tertiary">
                Current price
              </Text>
              <DeltaIndicator
                value={`${deltaAmount} ${deltaPercent}`}
                direction={isUp ? 'up' : 'down'}
              />
            </div>
            <Text variant="heading-2-condensed" color={isUp ? 'green' : 'red'} tabular>
              {fmtUsd(currentPrice)}
            </Text>
          </div>
        </div>

        <CountdownRing remainingSeconds={remainingSeconds} totalSeconds={totalSeconds} />
      </div>

      <div className="pk-chart__canvas-wrap">
        <svg
          viewBox={`0 0 ${vw} ${vh}`}
          className="pk-chart__svg"
          role="img"
          aria-label="Live spot price chart"
        >
          <line
            x1={0}
            y1={targetY}
            x2={plotW}
            y2={targetY}
            stroke="var(--pk-color-border-strong)"
            strokeWidth={1.25}
            strokeDasharray="4 4"
          />
          <path
            d={lineD}
            fill="none"
            stroke={strokeColor}
            strokeWidth={2.25}
            strokeLinecap="round"
          />
          {endPt && (
            <>
              <circle cx={endPt.x} cy={endPt.y} r={7} fill={strokeColor} opacity={0.18} />
              <circle cx={endPt.x} cy={endPt.y} r={3.5} fill={strokeColor} />
            </>
          )}
          <text x={plotW + 8} y={padY + 4} className="pk-chart__axis-label">
            ${Math.round(max)}
          </text>
          <text x={plotW + 8} y={vh - padY} className="pk-chart__axis-label">
            ${Math.round(min)}
          </text>
        </svg>

        <SmoothSurface
          radius="max"
          border
          borderColor="var(--pk-color-border)"
          background="var(--pk-color-elevated)"
          shadow="minimal"
          inline
          className="pk-target-pill"
          style={{ insetBlockStart: `${(targetY / vh) * 100}%` }}
        >
          <span className="pk-target-pill__inner">
            <Icon icon={PulseIcon} size="xs" style={{ color: 'var(--pk-color-orange-500)' }} />
            <Text variant="caption-1-condensed" color="primary" tabular>
              {fmtUsd(priceToBeat)} target
            </Text>
          </span>
        </SmoothSurface>
      </div>

      <div className="pk-chart__footer">
        <StreakPills outcomes={pastOutcomes} />
        <div className="pk-chart__timeframes" role="group" aria-label="Chart mode">
          {timeframes.map((tf) => (
            <button
              key={tf}
              type="button"
              aria-pressed={tf === activeTimeframe}
              onClick={() => onTimeframeChange?.(tf)}
              className="pk-tf-btn"
            >
              <Text variant="body-3-strong">{tf}</Text>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
