import React, { useEffect, useId, useRef, useState } from 'react';
import { AlertIcon, DashIcon, PlusIcon, SearchIcon, XIcon } from '@primer/octicons-react';
import { cn } from '../../utils/cn';
import { CounterLabel } from '../Badge/Badge';
import { AnimatedNumber } from '../DynamicContent/DynamicText';
import { Icon, renderVisualSlot, type OcticonProps, type VisualSlot } from '../Icon/Icon';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import { Text } from '../Typography/Typography';
import './Input.css';

export interface FormFieldProps {
  id?: string;
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: (fieldProps: {
    id: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
  }) => React.ReactNode;
  className?: string;
}

export function FormField({
  id: providedId,
  label,
  hint,
  error,
  required,
  children,
  className,
}: FormFieldProps) {
  const autoId = useId();
  const id = providedId ?? autoId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('pk-field', className)}>
      {label && (
        <label htmlFor={id} className="pk-field__label">
          <Text variant="body-3-strong" color="primary">
            {label}
          </Text>
          {required && (
            <span className="pk-field__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {hint && (
        <Text id={hintId} variant="caption-1-regular" className="pk-field__hint">
          {hint}
        </Text>
      )}
      {children({
        id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
      })}
      {error && (
        <div id={errorId} className="pk-field__error" role="alert">
          <Icon icon={AlertIcon} size="xs" />
          <Text variant="caption-1-regular">{error}</Text>
        </div>
      )}
    </div>
  );
}

export interface TextInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
  /** Semantic validation state matching Primer TextInput. */
  validationStatus?: 'error' | 'success';
  /** Stretches input container to full available width. @default true */
  block?: boolean;
  /** Enables monospace input styling. @default false */
  monospace?: boolean;
  /** Displays animated character count / limit badge on the trailing side. */
  characterLimit?: number;
  /** Leading visual slot (Octicon, text prefix, Avatar, etc.). */
  leadingVisual?: VisualSlot;
  /** Non-interactive visual placed before trailing action (e.g. unit/token). */
  trailingVisual?: VisualSlot;
  /** Interactive trailing action button/node placed flush right. */
  trailingAction?: React.ReactNode;
  /** Legacy Octicon shorthand for `leadingVisual`. */
  leadingIcon?: React.ComponentType<OcticonProps>;
  /** Legacy alias for `trailingAction`. */
  trailingSlot?: React.ReactNode;
}

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  {
    size = 'md',
    invalid = false,
    validationStatus,
    block = true,
    monospace = false,
    characterLimit,
    leadingVisual,
    trailingVisual,
    trailingAction,
    leadingIcon,
    trailingSlot,
    className,
    disabled,
    value,
    defaultValue,
    ...rest
  },
  ref,
) {
  const resolvedInvalid = invalid || validationStatus === 'error';
  const resolvedSuccess = !resolvedInvalid && validationStatus === 'success';
  const resolvedLeading = leadingVisual ?? leadingIcon;
  const resolvedTrailingAction = trailingAction ?? trailingSlot;
  const currentLen =
    typeof value === 'string'
      ? value.length
      : typeof defaultValue === 'string'
        ? defaultValue.length
        : 0;

  return (
    <SmoothSurface
      radius="sm"
      border
      inline={!block}
      borderColor={`var(--pk-input-focus-border, ${
        resolvedInvalid
          ? 'var(--pk-color-red-500)'
          : resolvedSuccess
            ? 'var(--pk-color-green-600)'
            : 'var(--pk-color-border)'
      })`}
      background={disabled ? 'var(--pk-color-grouped)' : 'var(--pk-color-surface)'}
      className={cn('pk-input-shell', resolvedInvalid && 'pk-input-shell--invalid', className)}
    >
      <div className={cn('pk-input-row', `pk-input-row--${size}`)}>
        {renderVisualSlot(resolvedLeading, 'md', 'pk-input__visual', {
          color: 'var(--pk-color-content-tertiary)',
        })}
        <input
          ref={ref}
          disabled={disabled}
          aria-invalid={resolvedInvalid || undefined}
          value={value}
          defaultValue={defaultValue}
          className="pk-input-control"
          style={monospace ? { fontFamily: 'var(--pk-font-mono)' } : undefined}
          {...rest}
        />
        {characterLimit !== undefined && (
          <CounterLabel
            count={`${currentLen}/${characterLimit}`}
            size="xs"
            variant={currentLen > characterLimit ? 'critical' : 'secondary'}
          />
        )}
        {renderVisualSlot(trailingVisual, 'sm', 'pk-input__visual', {
          color: 'var(--pk-color-content-tertiary)',
        })}
        {resolvedTrailingAction}
      </div>
    </SmoothSurface>
  );
});

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { invalid = false, disabled, className, ...rest },
  ref,
) {
  return (
    <SmoothSurface
      radius="sm"
      border
      borderColor={`var(--pk-input-focus-border, ${invalid ? 'var(--pk-color-red-500)' : 'var(--pk-color-border)'})`}
      background={disabled ? 'var(--pk-color-grouped)' : 'var(--pk-color-surface)'}
      className={cn('pk-input-shell', invalid && 'pk-input-shell--invalid', className)}
    >
      <textarea
        ref={ref}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className="pk-textarea-control"
        {...rest}
      />
    </SmoothSurface>
  );
});

export interface SearchInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'size' | 'onChange'
> {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  shortcutHint?: string;
  pill?: boolean;
  /** Custom leading visual overriding the default SearchIcon. */
  leadingVisual?: VisualSlot;
  /** Custom trailing action rendered beside or in place of shortcut cap. */
  trailingAction?: React.ReactNode;
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  function SearchInput(
    {
      value,
      onChange,
      onClear,
      shortcutHint = '/',
      pill = true,
      leadingVisual,
      trailingAction,
      placeholder = 'Search',
      className,
      disabled,
      readOnly,
      ...rest
    },
    ref,
  ) {
    return (
      <SmoothSurface
        radius={pill ? 'max' : 'sm'}
        border
        borderColor="var(--pk-input-focus-border, var(--pk-color-border-light))"
        background="var(--pk-color-grouped-light)"
        className={cn('pk-input-shell', className)}
      >
        <div className="pk-input-row pk-input-row--sm">
          {leadingVisual !== undefined ? (
            renderVisualSlot(leadingVisual, 'md', 'pk-input__visual', {
              color: 'var(--pk-color-content-tertiary)',
            })
          ) : (
            <Icon
              icon={SearchIcon}
              size="md"
              style={{ color: 'var(--pk-color-content-tertiary)' }}
            />
          )}
          <input
            ref={ref}
            type="search"
            disabled={disabled}
            readOnly={readOnly}
            value={value}
            placeholder={placeholder}
            aria-keyshortcuts={shortcutHint}
            onChange={(e) => onChange(e.target.value)}
            className="pk-input-control"
            {...rest}
          />
          {value && !disabled && !readOnly ? (
            <button
              type="button"
              className="pk-search-clear"
              aria-label="Clear search"
              onClick={(event) => {
                event.currentTarget.parentElement?.querySelector('input')?.focus();
                onChange('');
                onClear?.();
              }}
            >
              <Icon icon={XIcon} size="2xs" />
            </button>
          ) : (
            !value &&
            shortcutHint && (
              <kbd className="pk-search-keycap" aria-hidden="true">
                {shortcutHint}
              </kbd>
            )
          )}
          {trailingAction}
        </div>
      </SmoothSurface>
    );
  },
);

export interface CurrencyInputProps {
  value: number;
  onChange: (value: number) => void;
  currencySymbol?: string;
  max?: number;
  ariaLabel?: string;
  className?: string;
}

export function CurrencyInput({
  value,
  onChange,
  currencySymbol = '$',
  max = 1000000,
  ariaLabel = 'Amount',
  className,
}: CurrencyInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [rawText, setRawText] = useState<string>(() => (value <= 0 ? '0' : String(value)));

  useEffect(() => {
    const normalized = value <= 0 ? '0' : String(value);
    const parsedDraft = rawText === '' || rawText === '.' ? 0 : Number(rawText);
    if (Number.isNaN(parsedDraft) || parsedDraft !== value) {
      setRawText(normalized);
    }
  }, [value, rawText]);

  const isZero = value <= 0 && !rawText.startsWith('0.');
  const displayValue = rawText || '0';

  return (
    <label className={cn('pk-currency', isZero && 'pk-currency--zero', className)}>
      <span className="pk-currency__symbol pk-text-display-4-condensed" aria-hidden="true">
        {currencySymbol}
      </span>
      <span className="pk-currency__sizer">
        <span className="pk-currency__mirror pk-text-display-4-condensed" aria-hidden="true">
          {displayValue}
        </span>
        <input
          ref={inputRef}
          type="text"
          inputMode="decimal"
          aria-label={ariaLabel}
          value={displayValue}
          onFocus={(e) => {
            if (isZero) {
              const target = e.currentTarget;
              requestAnimationFrame(() => target.select());
            }
          }}
          onChange={(e) => {
            const cleaned = e.target.value.replace(/[^0-9.]/g, '');
            if (!cleaned) {
              setRawText('0');
              onChange(0);
              return;
            }
            const dotParts = cleaned.split('.');
            const normalized =
              dotParts.length > 2 ? `${dotParts[0]}.${dotParts.slice(1).join('')}` : cleaned;
            const stripped = normalized.replace(/^0+(?=\d)/, '');
            const num = stripped === '.' ? 0 : Number(stripped);
            if (!Number.isNaN(num)) {
              const clamped = Math.min(max, Math.max(0, num));
              setRawText(num > max ? String(clamped) : stripped || '0');
              onChange(clamped);
            }
          }}
          className="pk-currency__native pk-text-display-4-condensed"
        />
      </span>
    </label>
  );
}

export interface StepperInputProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  ariaLabel?: string;
  decrementLabel?: string;
  incrementLabel?: string;
  className?: string;
}

export function StepperInput({
  value,
  onChange,
  min = 0,
  max = 999999,
  step = 1,
  suffix = '',
  ariaLabel = 'Numeric value',
  decrementLabel = 'Decrease',
  incrementLabel = 'Increase',
  className,
}: StepperInputProps) {
  const [editing, setEditing] = useState(false);
  const decDisabled = value <= min;
  const incDisabled = value >= max;

  const commit = (next: number) => {
    const clamped = Math.max(min, Math.min(max, Number(next.toFixed(2))));
    onChange(clamped);
  };

  return (
    <SmoothSurface
      radius="sm"
      border
      borderColor="var(--pk-input-focus-border, var(--pk-color-border-light))"
      background="var(--pk-color-grouped-light)"
      className={cn('pk-stepper', className)}
    >
      <div className="pk-stepper__inner">
        <button
          type="button"
          className="pk-stepper__btn"
          aria-label={decrementLabel}
          disabled={decDisabled}
          onClick={() => commit(value - step)}
        >
          <Icon icon={DashIcon} size="md" />
        </button>

        <span className="pk-stepper__value-wrap">
          <span className="pk-stepper__number">
            <input
              type="text"
              inputMode="decimal"
              aria-label={ariaLabel}
              value={String(value)}
              data-zero={value === 0 ? 'true' : 'false'}
              data-editing={editing || undefined}
              onFocus={() => setEditing(true)}
              onBlur={() => setEditing(false)}
              onChange={(e) => {
                setEditing(true);
                const raw = e.target.value.replace(/[^0-9.]/g, '');
                if (raw === '') {
                  onChange(min);
                  return;
                }
                const num = Number(raw);
                if (!Number.isNaN(num)) commit(num);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setEditing(false);
                  commit(value + step);
                } else if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setEditing(false);
                  commit(value - step);
                }
              }}
              className="pk-stepper__input"
            />
            <span className="pk-stepper__readout" aria-hidden="true">
              <AnimatedNumber
                value={value}
                format={{ useGrouping: false, maximumFractionDigits: 2 }}
              />
            </span>
          </span>
          {suffix && value > 0 && <span className="pk-stepper__affix">{suffix}</span>}
        </span>

        <button
          type="button"
          className="pk-stepper__btn"
          aria-label={incrementLabel}
          disabled={incDisabled}
          onClick={() => commit(value + step)}
        >
          <Icon icon={PlusIcon} size="md" />
        </button>
      </div>
    </SmoothSurface>
  );
}
