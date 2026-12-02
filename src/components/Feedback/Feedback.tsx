import React from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import {
  AlertIcon,
  CheckCircleFillIcon,
  InboxIcon,
  InfoIcon,
  StopIcon,
  XIcon,
} from '@primer/octicons-react';
import type { RadiusToken } from '../../tokens';
import { cn } from '../../utils/cn';
import { Button, IconButton } from '../Button/Button';
import { Icon, renderVisualSlot, type OcticonProps, type VisualSlot } from '../Icon/Icon';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import { Text } from '../Typography/Typography';
import './Feedback.css';

export type FeedbackTone = 'info' | 'success' | 'warning' | 'critical';

const TONE_MAP: Record<
  FeedbackTone,
  {
    bg: string;
    border: string;
    fg: string;
    icon: React.ComponentType<OcticonProps>;
  }
> = {
  info: {
    bg: 'var(--pk-color-brand-subtle)',
    border: 'color-mix(in srgb, var(--pk-color-brand-500) 25%, transparent)',
    fg: 'var(--pk-color-brand-strong)',
    icon: InfoIcon,
  },
  success: {
    bg: 'var(--pk-color-green-subtle)',
    border: 'color-mix(in srgb, var(--pk-color-green-600) 25%, transparent)',
    fg: 'var(--pk-color-content-accent-green)',
    icon: CheckCircleFillIcon,
  },
  warning: {
    bg: 'var(--pk-color-yellow-subtle)',
    border: 'color-mix(in srgb, var(--pk-color-yellow-600) 25%, transparent)',
    fg: 'var(--pk-color-yellow-strong)',
    icon: AlertIcon,
  },
  critical: {
    bg: 'var(--pk-color-red-subtle)',
    border: 'color-mix(in srgb, var(--pk-color-red-500) 25%, transparent)',
    fg: 'var(--pk-color-content-accent-red)',
    icon: StopIcon,
  },
};

export interface BannerProps {
  tone?: FeedbackTone;
  title: React.ReactNode;
  description?: React.ReactNode;
  leadingVisual?: VisualSlot;
  trailingVisual?: VisualSlot;
  trailingAction?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
  className?: string;
}

export function Banner({
  tone = 'info',
  title,
  description,
  leadingVisual,
  trailingVisual,
  trailingAction,
  actionLabel,
  onAction,
  onDismiss,
  className,
}: BannerProps) {
  const cfg = TONE_MAP[tone];
  return (
    <SmoothSurface
      as="div"
      role={tone === 'critical' || tone === 'warning' ? 'alert' : 'status'}
      radius="md"
      border
      borderColor={cfg.border}
      background={cfg.bg}
      className={className}
    >
      <AutoLayoutFlow className="pk-banner__inner">
        <AutoLayoutFlow className="pk-banner__lead">
          {leadingVisual !== undefined ? (
            renderVisualSlot(leadingVisual, 'md', undefined, { color: cfg.fg })
          ) : (
            <Icon icon={cfg.icon} size="md" style={{ color: cfg.fg }} />
          )}
          <AutoLayoutFlow display="flex" direction="vertical" gap="var(--pk-space-0-5)">
            <Text variant="body-3-strong" color="primary">
              {title}
            </Text>
            {description && (
              <Text variant="body-4-regular" color="secondary">
                {description}
              </Text>
            )}
          </AutoLayoutFlow>
        </AutoLayoutFlow>
        <AutoLayoutFlow display="flex" alignItems="center" gap="var(--pk-space-1-5)">
          {renderVisualSlot(trailingVisual, 'sm')}
          {trailingAction}
          {actionLabel && onAction && (
            <Button variant="outline" size="sm" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
          {onDismiss && (
            <IconButton
              icon={XIcon}
              variant="ghost"
              size="sm"
              aria-label="Dismiss banner"
              onClick={onDismiss}
            />
          )}
        </AutoLayoutFlow>
      </AutoLayoutFlow>
    </SmoothSurface>
  );
}

export interface ToastItem {
  id: string;
  tone?: FeedbackTone;
  title: string;
  description?: string;
}

export function ToastStack({
  toasts,
  onDismiss,
  className,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
  className?: string;
}) {
  return (
    <AutoLayoutFlow
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      className={cn('pk-toast-region', className)}
    >
      {toasts.map((t) => {
        const cfg = TONE_MAP[t.tone ?? 'info'];
        return (
          <SmoothSurface
            key={t.id}
            radius="md"
            border
            borderColor="var(--pk-color-border)"
            background="var(--pk-color-elevated)"
            shadow="strong"
            className="pk-toast"
          >
            <AutoLayoutFlow className="pk-toast__inner">
              <AutoLayoutFlow className="pk-banner__lead">
                <Icon icon={cfg.icon} size="md" style={{ color: cfg.fg }} />
                <AutoLayoutFlow display="flex" direction="vertical" gap="var(--pk-space-0-5)">
                  <Text variant="body-3-strong" color="primary">
                    {t.title}
                  </Text>
                  {t.description && (
                    <Text variant="body-4-regular" color="secondary">
                      {t.description}
                    </Text>
                  )}
                </AutoLayoutFlow>
              </AutoLayoutFlow>
              <IconButton
                icon={XIcon}
                variant="ghost"
                size="xs"
                aria-label="Close notification"
                onClick={() => onDismiss(t.id)}
              />
            </AutoLayoutFlow>
          </SmoothSurface>
        );
      })}
    </AutoLayoutFlow>
  );
}

export function Skeleton({
  radius = 'sm',
  height = 'var(--pk-control-xl)',
  width = '100%',
  className,
}: {
  radius?: RadiusToken;
  height?: string;
  width?: string;
  className?: string;
}) {
  return (
    <SmoothSurface
      radius={radius}
      background="var(--pk-color-grouped)"
      className={cn('pk-skeleton', className)}
      style={{
        ['--pk-skeleton-height' as string]: height,
        inlineSize: width,
      }}
      aria-hidden="true"
    />
  );
}

export function Spinner({
  size = 'md',
  label = 'Loading',
  className,
}: {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}) {
  const sizeVar =
    size === 'sm'
      ? 'var(--pk-spinner-sm)'
      : size === 'lg'
        ? 'var(--pk-spinner-lg)'
        : 'var(--pk-spinner-md)';

  return (
    <span
      role="status"
      aria-label={label}
      className={cn('pk-spinner', className)}
      style={{ ['--pk-spinner-size' as string]: sizeVar }}
    />
  );
}

export function EmptyState({
  icon = InboxIcon,
  leadingVisual,
  title,
  description,
  actionLabel,
  trailingAction,
  onAction,
  className,
}: {
  icon?: React.ComponentType<OcticonProps>;
  leadingVisual?: VisualSlot;
  title: React.ReactNode;
  description?: React.ReactNode;
  actionLabel?: string;
  trailingAction?: React.ReactNode;
  onAction?: () => void;
  className?: string;
}) {
  return (
    <SmoothSurface
      radius="lg"
      border
      borderColor="var(--pk-color-border-light)"
      background="var(--pk-color-surface)"
      className={className}
    >
      <AutoLayoutFlow className="pk-empty-state">
        {leadingVisual !== undefined ? (
          renderVisualSlot(leadingVisual, 'xl', undefined, {
            color: 'var(--pk-color-content-tertiary)',
          })
        ) : (
          <Icon icon={icon} size="xl" style={{ color: 'var(--pk-color-content-tertiary)' }} />
        )}
        <Text variant="body-2-strong" color="primary">
          {title}
        </Text>
        {description && (
          <Text variant="body-4-regular" color="tertiary" wrap="pretty">
            {description}
          </Text>
        )}
        {actionLabel && onAction && (
          <Button variant="brand" size="md" onClick={onAction}>
            {actionLabel}
          </Button>
        )}
        {trailingAction}
      </AutoLayoutFlow>
    </SmoothSurface>
  );
}
