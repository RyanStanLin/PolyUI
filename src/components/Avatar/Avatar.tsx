import { useState } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import type { RadiusToken } from '../../tokens';
import { cn } from '../../utils/cn';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import './Avatar.css';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type AvatarShape = 'circle' | 'square';

const SIZE_VAR: Record<AvatarSize, string> = {
  xs: 'var(--pk-avatar-xs)',
  sm: 'var(--pk-avatar-sm)',
  md: 'var(--pk-avatar-md)',
  lg: 'var(--pk-avatar-lg)',
  xl: 'var(--pk-avatar-xl)',
  '2xl': 'var(--pk-avatar-2xl)',
};

const SQUARE_RADIUS: Record<AvatarSize, RadiusToken> = {
  xs: '4xs',
  sm: '3xs',
  md: '2xs',
  lg: 'xs',
  xl: 'sm',
  '2xl': 'sm',
};

export interface AvatarProps {
  src?: string;
  alt: string;
  fallback?: string;
  size?: AvatarSize;
  shape?: AvatarShape;
  bgColor?: string;
  textColor?: string;
  border?: boolean;
  className?: string;
}

export function Avatar({
  src,
  alt,
  fallback,
  size = 'lg',
  shape = 'square',
  bgColor = 'var(--pk-color-grouped)',
  textColor,
  border = true,
  className,
}: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const radius: RadiusToken = shape === 'circle' ? 'max' : SQUARE_RADIUS[size];
  const initials =
    fallback ??
    alt
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');

  return (
    <SmoothSurface
      as="span"
      radius={radius}
      border={border}
      borderColor="var(--pk-color-border-light)"
      background={bgColor}
      inline
      className={cn('pk-auto-layout-flow', 'pk-avatar', className)}
      style={{
        ['--pk-avatar-current' as string]: SIZE_VAR[size],
        ...(textColor ? { color: textColor } : null),
      }}
    >
      {src && !imgFailed ? (
        <img src={src} alt={alt} className="pk-avatar__img" onError={() => setImgFailed(true)} />
      ) : (
        <span aria-label={alt}>{initials}</span>
      )}
    </SmoothSurface>
  );
}

export interface AvatarStackProps {
  items: Array<{ src?: string; alt: string; fallback?: string; bgColor?: string }>;
  size?: AvatarSize;
  className?: string;
}

export function AvatarStack({ items, size = 'xs', className }: AvatarStackProps) {
  return (
    <AutoLayoutFlow as="span" className={cn('pk-avatar-stack', className)}>
      {items.map((item, idx) => (
        <Avatar
          key={`${item.alt}-${idx}`}
          src={item.src}
          alt={item.alt}
          fallback={item.fallback}
          bgColor={item.bgColor}
          size={size}
          shape="circle"
        />
      ))}
    </AutoLayoutFlow>
  );
}
