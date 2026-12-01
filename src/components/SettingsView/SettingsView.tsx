import { useId, type ReactNode } from 'react';
import { ChevronRightIcon } from '@primer/octicons-react';
import { cn } from '../../utils/cn';
import { Icon, renderVisualSlot, type VisualSlot } from '../Icon/Icon';
import './SettingsView.css';

export interface SettingsViewProps {
  title: ReactNode;
  description?: ReactNode;
  emblem?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function SettingsView({
  title,
  description,
  emblem,
  className,
  children,
}: SettingsViewProps) {
  return (
    <div className={cn('pk-settings-view', className)}>
      <header className="pk-settings-view__header">
        {emblem && (
          <span className="pk-settings-view__emblem" aria-hidden="true">
            {emblem}
          </span>
        )}
        <h1>{title}</h1>
        {description && <div className="pk-settings-view__description">{description}</div>}
      </header>
      {children}
    </div>
  );
}

export interface SettingsGroupProps {
  title?: ReactNode;
  description?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function SettingsGroup({ title, description, className, children }: SettingsGroupProps) {
  const id = useId();
  return (
    <section
      className={cn('pk-settings-group', className)}
      aria-labelledby={title ? id : undefined}
    >
      {title && <h2 id={id}>{title}</h2>}
      {description && <div className="pk-settings-group__description">{description}</div>}
      <ul className="pk-settings-group__list">{children}</ul>
    </section>
  );
}

interface SettingsRowContent {
  label: ReactNode;
  description?: ReactNode;
  icon?: VisualSlot;
  detail?: ReactNode;
  destructive?: boolean;
  disabled?: boolean;
  className?: string;
}

export type SettingsRowProps = SettingsRowContent &
  (
    | { href: string; onClick?: never; checked?: never; onChange?: never }
    | { href?: never; onClick: () => void; checked?: never; onChange?: never }
    | { href?: never; onClick?: never; checked: boolean; onChange: (checked: boolean) => void }
    | { href?: never; onClick?: never; checked?: never; onChange?: never }
  );

export function SettingsRow(props: SettingsRowProps) {
  const {
    label,
    icon,
    description,
    detail,
    destructive,
    disabled,
    className,
    href,
    onClick,
    checked,
    onChange,
  } = props;
  const labelId = useId();
  const descriptionId = useId();
  const interactive = href !== undefined || onClick !== undefined || checked !== undefined;
  const common = {
    className: 'pk-settings-row__control',
    'aria-labelledby': interactive ? labelId : undefined,
    'aria-describedby': interactive && description ? descriptionId : undefined,
  };
  const body = (
    <>
      {icon && (
        <span className="pk-settings-row__icon" aria-hidden="true">
          {renderVisualSlot(icon, 'lg')}
        </span>
      )}
      <span className="pk-settings-row__text">
        <span id={labelId} className="pk-settings-row__label">
          {label}
        </span>
        {description && (
          <span id={descriptionId} className="pk-settings-row__description">
            {description}
          </span>
        )}
      </span>
      {detail && <span className="pk-settings-row__detail">{detail}</span>}
      {checked !== undefined ? (
        <span className="pk-settings-row__switch" data-checked={checked} aria-hidden="true" />
      ) : (
        interactive && (
          <Icon icon={ChevronRightIcon} size="sm" className="pk-settings-row__chevron" />
        )
      )}
    </>
  );
  return (
    <li className={cn('pk-settings-row', className)} data-destructive={destructive || undefined}>
      {href !== undefined && !disabled ? (
        <a {...common} href={href}>
          {body}
        </a>
      ) : checked !== undefined ? (
        <button
          {...common}
          type="button"
          role="switch"
          aria-checked={checked}
          disabled={disabled}
          onClick={() => onChange?.(!checked)}
        >
          {body}
        </button>
      ) : onClick ? (
        <button {...common} type="button" disabled={disabled} onClick={onClick}>
          {body}
        </button>
      ) : (
        <div className={common.className} aria-disabled={disabled || undefined}>
          {body}
        </div>
      )}
    </li>
  );
}
