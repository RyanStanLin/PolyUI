import type { CSSProperties } from 'react';
import { cn } from '../../utils/cn';
import './ProgressBar.css';

export type ProgressTone = 'brand' | 'yes' | 'no' | 'purple' | 'teal' | 'yellow' | 'custom';

const TONE_COLOR: Record<Exclude<ProgressTone, 'custom'>, string> = {
  brand: 'var(--pk-color-brand-500)',
  yes: 'var(--pk-color-green-600)',
  no: 'var(--pk-color-red-500)',
  purple: 'var(--pk-color-purple-500)',
  teal: 'var(--pk-color-teal-500)',
  yellow: 'var(--pk-color-yellow-500)',
};

export interface ProgressBarProps {
  value: number;
  max?: number;
  tone?: ProgressTone;
  color?: string;
  size?: 'thin' | 'md';
  label?: string;
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  tone = 'brand',
  color,
  size = 'thin',
  label,
  className,
}: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const fillColor =
    tone === 'custom' && color ? color : TONE_COLOR[tone === 'custom' ? 'brand' : tone];

  return (
    <span
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn('pk-prob-bar', size === 'md' && 'pk-prob-bar--md', className)}
    >
      <span
        className="pk-prob-bar__fill"
        style={
          {
            '--pk-prob-value': `${pct}%`,
            '--pk-prob-color': fillColor,
          } as CSSProperties
        }
      />
    </span>
  );
}
