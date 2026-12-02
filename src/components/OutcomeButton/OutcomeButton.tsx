import React, { useRef } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import { useSelectionPulse } from '../../hooks/useSelectionPulse';
import { usePolyTheme } from '../../providers/PolyThemeProvider';
import type { OddsFormat } from '../../tokens';
import { cn } from '../../utils/cn';
import { formatOdds } from '../../utils/odds';
import { Button, type ButtonColors, type ButtonSize, type ButtonVariant } from '../Button/Button';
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
  /** Custom CSS palette for the selected or always-colored state. */
  colors?: ButtonColors;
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
  /** Applies the selection spring to the button face. Defaults to true for Yes and No tones. */
  squishOnSelection?: boolean;
}

export function OutcomeButton({
  label,
  priceCents,
  tone = 'neutral',
  selected = false,
  alwaysColored = false,
  teamColor,
  colors,
  oddsFormat: propFormat,
  size = 'xl',
  widthMode = 'auto',
  depth = true,
  leadingVisual,
  trailingVisual,
  animate = true,
  squishOnSelection = tone === 'yes' || tone === 'no',
  className,
  ...rest
}: OutcomeButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  useSelectionPulse(buttonRef, selected, animate && squishOnSelection);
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
      ref={buttonRef}
      variant={variant}
      size={size}
      depth={depth}
      teamColor={isColored && tone === 'team' ? teamColor : undefined}
      colors={isColored ? colors : undefined}
      fullWidth={widthMode === 'full'}
      leadingVisual={leadingVisual}
      trailingVisual={trailingVisual}
      animateText={false}
      aria-pressed={selected}
      className={cn(
        'pk-outcome-btn',
        widthMode === 'row' && 'pk-outcome-btn--row',
        selected && 'pk-outcome-btn--selected',
        animate && 'pk-outcome-btn--animated',
        className,
      )}
      {...rest}
    >
      <AutoLayoutFlow as="span" className="pk-outcome-btn__inner">
        {label !== undefined && (
          <span className="pk-outcome-btn__label">
            <DynamicText animate={animate}>{label}</DynamicText>
          </span>
        )}
        <span className="pk-outcome-btn__price">
          <DynamicText animate={animate}>{formatted}</DynamicText>
        </span>
      </AutoLayoutFlow>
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
