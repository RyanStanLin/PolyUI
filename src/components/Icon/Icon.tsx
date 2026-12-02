import React from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import { cn } from '../../utils/cn';
import './Icon.css';

export type IconSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const ICON_SIZE_VARS: Record<IconSize, string> = {
  '2xs': 'var(--pk-icon-2xs)',
  xs: 'var(--pk-icon-xs)',
  sm: 'var(--pk-icon-sm)',
  md: 'var(--pk-icon-md)',
  lg: 'var(--pk-icon-lg)',
  xl: 'var(--pk-icon-xl)',
};

export interface OcticonProps {
  size?: number | 'small' | 'medium' | 'large';
  className?: string;
  'aria-label'?: string;
  'aria-hidden'?: boolean | 'true' | 'false';
}

export interface IconProps {
  icon: React.ComponentType<OcticonProps>;
  size?: IconSize;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}

export type VisualSlot = React.ReactNode | React.ComponentType<OcticonProps>;

export function isVisualComponent(slot: VisualSlot): slot is React.ComponentType<OcticonProps> {
  if (!slot || React.isValidElement(slot)) return false;
  if (typeof slot === 'function') return true;
  if (typeof slot === 'object' && '$$typeof' in (slot as object)) return true;
  return false;
}

/**
 * Renders either an Octicon component reference or any custom ReactNode inside a leading/trailing slot.
 */
export function renderVisualSlot(
  slot: VisualSlot | undefined,
  size: IconSize = 'md',
  className?: string,
  style?: React.CSSProperties,
): React.ReactNode {
  if (slot === undefined || slot === null || typeof slot === 'boolean') return null;
  if (isVisualComponent(slot)) {
    return <Icon icon={slot} size={size} className={className} style={style} />;
  }
  return (
    <span className={cn('pk-visual-slot', className)} style={style}>
      {slot}
    </span>
  );
}

/**
 * Standardized GitHub Octicons wrapper bound exclusively to global CSS size tokens.
 */
export function Icon({ icon: OcticonComponent, size = 'md', label, className, style }: IconProps) {
  return (
    <AutoLayoutFlow
      as="span"
      className={cn('pk-icon', className)}
      style={{
        ['--pk-icon-current-size' as string]: ICON_SIZE_VARS[size],
        ...style,
      }}
      aria-hidden={label ? undefined : true}
    >
      <OcticonComponent aria-label={label} aria-hidden={label ? undefined : true} />
    </AutoLayoutFlow>
  );
}
