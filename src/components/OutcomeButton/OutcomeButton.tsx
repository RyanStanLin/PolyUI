import React from 'react';
import { usePolyTheme } from '../../providers/PolyThemeProvider';
import type { OddsFormat } from '../../tokens';
import { cn } from '../../utils/cn';
import { formatOdds } from '../../utils/odds';
import { Button, type ButtonSize, type ButtonVariant } from '../Button/Button';
import { DynamicText } from '../DynamicContent/DynamicText';
import { type VisualSlot } from '../Icon/Icon';
import './OutcomeButton.css';

export type OutcomeTone = 'yes' | 'no' | 'neutral' | 'team';

export interface OutcomeButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'children'
> {
  label?: React.ReactNode;
  priceCents: number | null;
  tone?: OutcomeTone;
  selected?: boolean;
  alwaysColored?: boolean;
  teamColor?: string;
  oddsFormat?: OddsFormat;
  size?: Extract<ButtonSize, 'md' | 'xl' | '2xl'>;
  widthMode?: 'auto' | 'row' | 'full';
  depth?: boolean;
  /** Custom visual placed before outcome label. */
  leadingVisual?: VisualSlot;
  /** Custom visual placed after formatted price. */
  trailingVisual?: VisualSlot;
  /** Enables animated price/label transitions via NumberFlow / MorphText. @default true */
  animate?: boolean;
}

export function OutcomeButton({
  label,
  priceCents,
  tone = 'neutral',
  selected = false,
  alwaysColored = false,
  teamColor,
  oddsFormat: propFormat,
  size = 'xl',
  widthMode = 'auto',
  depth = true,
  leadingVisual,
  trailingVisual,
  animate = true,
  className,
  ...rest
}: OutcomeButtonProps) {
  const { oddsFormat: ctxFormat } = usePolyTheme();
  const formatted = formatOdds(priceCents, propFormat ?? ctxFormat);

  const isColored = selected || alwaysColored;
  let variant: ButtonVariant = 'secondary';
  if (isColored) {
    if (tone === 'yes') variant = 'yes';
    else if (tone === 'no') variant = 'no';
    else if (tone === 'team') variant = 'team';
    else variant = 'primary';
  }

  return (
    <Button
      variant={variant}
      size={size}
      depth={depth}
      teamColor={isColored && tone === 'team' ? teamColor : undefined}
      fullWidth={widthMode === 'full'}
      leadingVisual={leadingVisual}
      trailingVisual={trailingVisual}
      animateText={false}
      aria-pressed={selected}
      className={cn(
        'pk-outcome-btn',
        widthMode === 'row' && 'pk-outcome-btn--row',
        selected && 'pk-outcome-btn--selected',
        className,
      )}
      {...rest}
    >
      <span className="pk-outcome-btn__inner">
        {label !== undefined && (
          <span className="pk-outcome-btn__label">
            <DynamicText animate={animate}>{label}</DynamicText>
          </span>
        )}
        <span className="pk-outcome-btn__price">
          <DynamicText animate={animate}>{formatted}</DynamicText>
        </span>
      </span>
    </Button>
  );
}

export interface QuickPresetChipProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'children'
> {
  label: string;
  active?: boolean;
}

export function QuickPresetChip({
  label,
  active = false,
  className,
  ...rest
}: QuickPresetChipProps) {
  return (
    <Button
      variant={active ? 'primary' : 'secondary'}
      size="md"
      depth
      radius="xs"
      className={cn('pk-quick-chip', className)}
      {...rest}
    >
      {label}
    </Button>
  );
}
