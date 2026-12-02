import { useId, useState, type ReactNode } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import { ChevronRightIcon } from '@primer/octicons-react';
import { cn } from '../../utils/cn';
import { Icon, renderVisualSlot, type VisualSlot } from '../Icon/Icon';
import { TextInput, type TextInputProps } from '../Input/Input';
import { Drawer } from '../Overlays/Overlays';
import { Select, type SelectProps } from '../Select/Select';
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
    <AutoLayoutFlow className={cn('pk-settings-view', className)}>
      <AutoLayoutFlow as="header" className="pk-settings-view__header">
        {emblem && (
          <AutoLayoutFlow as="span" className="pk-settings-view__emblem" aria-hidden="true">
            {emblem}
          </AutoLayoutFlow>
        )}
        <h1>{title}</h1>
        {description && <div className="pk-settings-view__description">{description}</div>}
      </AutoLayoutFlow>
      {children}
    </AutoLayoutFlow>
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
    <AutoLayoutFlow
      as="section"
      className={cn('pk-settings-group', className)}
      aria-labelledby={title ? id : undefined}
    >
      {title && <h2 id={id}>{title}</h2>}
      {description && <div className="pk-settings-group__description">{description}</div>}
      <ul className="pk-settings-group__list">{children}</ul>
    </AutoLayoutFlow>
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

export interface SettingsControlBindings {
  id: string;
  'aria-labelledby': string;
  'aria-describedby'?: string;
  disabled?: boolean;
}

export type SettingsRowProps = SettingsRowContent &
  (
    | { href: string; onClick?: never; checked?: never; onChange?: never; control?: never }
    | {
        href?: never;
        onClick: () => void;
        checked?: never;
        onChange?: never;
        control?: never;
        'aria-haspopup'?: 'dialog';
        'aria-expanded'?: boolean;
      }
    | {
        href?: never;
        onClick?: never;
        checked: boolean;
        onChange: (checked: boolean) => void;
        control?: never;
      }
    | {
        href?: never;
        onClick?: never;
        checked?: never;
        onChange?: never;
        control?: (bindings: SettingsControlBindings) => ReactNode;
      }
  );

function SettingsRowElement({ panel, ...props }: SettingsRowProps & { panel?: ReactNode }) {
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
    control,
  } = props;
  const labelId = useId();
  const descriptionId = useId();
  const controlId = useId();
  const Label = control ? 'label' : 'span';
  const interactive = href !== undefined || onClick !== undefined || checked !== undefined;
  const common = {
    className: 'pk-auto-layout-flow pk-settings-row__control',
    'aria-labelledby': interactive ? labelId : undefined,
    'aria-describedby': interactive && description ? descriptionId : undefined,
  };
  const body = (
    <>
      {icon && (
        <AutoLayoutFlow as="span" className="pk-settings-row__icon" aria-hidden="true">
          {renderVisualSlot(icon, 'lg')}
        </AutoLayoutFlow>
      )}
      <AutoLayoutFlow as="span" className="pk-settings-row__text">
        <Label
          id={labelId}
          htmlFor={control ? controlId : undefined}
          className="pk-settings-row__label"
        >
          {label}
        </Label>
        {description && (
          <span id={descriptionId} className="pk-settings-row__description">
            {description}
          </span>
        )}
      </AutoLayoutFlow>
      {detail && <span className="pk-settings-row__detail">{detail}</span>}
      {control && (
        <AutoLayoutFlow className="pk-settings-row__field">
          {control({
            id: controlId,
            'aria-labelledby': labelId,
            'aria-describedby': description ? descriptionId : undefined,
            disabled,
          })}
        </AutoLayoutFlow>
      )}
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
    <li
      className={cn('pk-settings-row', control && 'pk-settings-row--field', className)}
      data-destructive={destructive || undefined}
    >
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
        <button
          {...common}
          type="button"
          disabled={disabled}
          onClick={(event) => {
            if (props['aria-haspopup'] === 'dialog') event.currentTarget.focus();
            onClick();
          }}
          aria-haspopup={props['aria-haspopup']}
          aria-expanded={props['aria-expanded']}
        >
          {body}
        </button>
      ) : (
        <div className={common.className} aria-disabled={disabled || undefined}>
          {body}
        </div>
      )}
      {panel}
    </li>
  );
}

export function SettingsRow(props: SettingsRowProps) {
  return <SettingsRowElement {...props} />;
}

export interface SettingsTextInputRowProps extends Omit<SettingsRowContent, 'detail'> {
  inputProps: Omit<TextInputProps, keyof SettingsControlBindings>;
}

export function SettingsTextInputRow({ inputProps, ...row }: SettingsTextInputRowProps) {
  return (
    <SettingsRow {...row} control={(bindings) => <TextInput {...inputProps} {...bindings} />} />
  );
}

export interface SettingsSelectRowProps extends Omit<SettingsRowContent, 'detail'> {
  selectProps: Omit<SelectProps, keyof SettingsControlBindings>;
}

export function SettingsSelectRow({ selectProps, ...row }: SettingsSelectRowProps) {
  return <SettingsRow {...row} control={(bindings) => <Select {...selectProps} {...bindings} />} />;
}

export interface SettingsDrawerRowProps extends SettingsRowContent {
  drawerTitle: string;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function SettingsDrawerRow({
  drawerTitle,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  ...row
}: SettingsDrawerRowProps) {
  const [localOpen, setLocalOpen] = useState(defaultOpen);
  const visible = open ?? localOpen;
  const changeOpen = (next: boolean) => {
    if (open === undefined) setLocalOpen(next);
    onOpenChange?.(next);
  };
  return (
    <SettingsRowElement
      {...row}
      aria-haspopup="dialog"
      aria-expanded={visible}
      onClick={() => changeOpen(true)}
      panel={
        <Drawer open={visible} onClose={() => changeOpen(false)} title={drawerTitle}>
          {children}
        </Drawer>
      }
    />
  );
}

export interface SettingsSubtitleProps {
  children: ReactNode;
  description?: ReactNode;
  className?: string;
}

export function SettingsSubtitle({ children, description, className }: SettingsSubtitleProps) {
  return (
    <li className={cn('pk-settings-row', 'pk-settings-subtitle', className)}>
      <h3>{children}</h3>
      {description && <div className="pk-settings-row__description">{description}</div>}
    </li>
  );
}
