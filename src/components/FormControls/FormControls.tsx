import React, { useEffect, useId, useRef } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import { cn } from '../../utils/cn';
import { SmoothSurface } from '../SmoothSurface/SmoothSurface';
import { Text } from '../Typography/Typography';
import './FormControls.css';

export interface CheckboxProps {
  id?: string;
  name?: string;
  checked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  label: React.ReactNode;
  description?: string;
  onChange?: (checked: boolean) => void;
  className?: string;
}

export function Checkbox({
  id: providedId,
  name,
  checked = false,
  indeterminate = false,
  disabled = false,
  label,
  description,
  onChange,
  className,
}: CheckboxProps) {
  const autoId = useId();
  const id = providedId ?? autoId;
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const active = checked || indeterminate;

  return (
    <AutoLayoutFlow
      as="label"
      htmlFor={id}
      className={cn('pk-check-label', className)}
      data-disabled={disabled ? 'true' : 'false'}
    >
      <SmoothSurface
        as="span"
        radius="3xs"
        border
        borderWidth="var(--pk-border-width-checkbox)"
        borderColor={active ? 'var(--pk-color-brand-500)' : 'var(--pk-color-border-strong)'}
        background={active ? 'var(--pk-color-brand-500)' : 'var(--pk-color-surface)'}
        inline
        data-checked={checked ? 'true' : 'false'}
        data-indeterminate={indeterminate ? 'true' : 'false'}
        className="pk-auto-layout-flow pk-checkbox-box"
        clipClassName="pk-checkbox-box__clip"
      >
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.checked)}
          className="pk-checkbox-native"
        />
        <AutoLayoutFlow
          as="span"
          className="pk-checkbox-glyph"
          data-visible={active ? 'true' : 'false'}
        >
          <svg viewBox="0 0 16 16" fill="none" className="pk-checkbox-svg" aria-hidden="true">
            {indeterminate ? (
              <path
                d="M3.5 8H12.5"
                pathLength={1}
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                className="pk-checkbox-svg__path"
              />
            ) : (
              <path
                d="M3.25 8.25L6.5 11.5L12.75 4.75"
                pathLength={1}
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pk-checkbox-svg__path"
              />
            )}
          </svg>
        </AutoLayoutFlow>
      </SmoothSurface>
      <AutoLayoutFlow display="flex" as="span" direction="vertical">
        <Text variant="body-3-regular" color="primary">
          {label}
        </Text>
        {description && (
          <Text variant="caption-1-regular" color="tertiary">
            {description}
          </Text>
        )}
      </AutoLayoutFlow>
    </AutoLayoutFlow>
  );
}

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  name: string;
  legend?: string;
  options: RadioOption[];
  value: string;
  onChange: (value: string) => void;
  orientation?: 'column' | 'row';
  className?: string;
}

export function RadioGroup({
  name,
  legend,
  options,
  value,
  onChange,
  orientation = 'column',
  className,
}: RadioGroupProps) {
  return (
    <AutoLayoutFlow
      as="fieldset"
      className={cn('pk-radio-group', orientation === 'row' && 'pk-radio-group--row', className)}
    >
      {legend && (
        <legend className="pk-radio-legend">
          <Text variant="body-3-strong">{legend}</Text>
        </legend>
      )}
      {options.map((opt) => {
        const checked = opt.value === value;
        return (
          <AutoLayoutFlow
            as="label"
            key={opt.value}
            className="pk-check-label"
            data-disabled={opt.disabled ? 'true' : 'false'}
          >
            <SmoothSurface
              as="span"
              radius="max"
              border
              borderColor={checked ? 'var(--pk-color-brand-500)' : 'var(--pk-color-border-strong)'}
              background="var(--pk-color-surface)"
              inline
              className="pk-auto-layout-flow pk-radio-ring"
            >
              <input
                type="radio"
                name={name}
                value={opt.value}
                checked={checked}
                disabled={opt.disabled}
                onChange={() => onChange(opt.value)}
                className="pk-checkbox-native"
              />
              <span className="pk-radio-dot" data-checked={checked ? 'true' : 'false'} />
            </SmoothSurface>
            <AutoLayoutFlow display="flex" as="span" direction="vertical">
              <Text variant="body-3-regular" color="primary">
                {opt.label}
              </Text>
              {opt.description && (
                <Text variant="caption-1-regular" color="tertiary">
                  {opt.description}
                </Text>
              )}
            </AutoLayoutFlow>
          </AutoLayoutFlow>
        );
      })}
    </AutoLayoutFlow>
  );
}

export interface SwitchProps {
  id?: string;
  checked?: boolean;
  disabled?: boolean;
  label?: React.ReactNode;
  description?: string;
  onChange?: (checked: boolean) => void;
  className?: string;
}

export function Switch({
  id: providedId,
  checked = false,
  disabled = false,
  label,
  description,
  onChange,
  className,
}: SwitchProps) {
  const autoId = useId();
  const id = providedId ?? autoId;

  return (
    <AutoLayoutFlow
      as="label"
      htmlFor={id}
      className={cn('pk-switch-label', className)}
      data-disabled={disabled ? 'true' : 'false'}
    >
      {(label || description) && (
        <AutoLayoutFlow display="flex" as="span" direction="vertical">
          {label && (
            <Text variant="body-3-strong" color="primary">
              {label}
            </Text>
          )}
          {description && (
            <Text variant="caption-1-regular" color="tertiary">
              {description}
            </Text>
          )}
        </AutoLayoutFlow>
      )}
      <SmoothSurface
        as="span"
        radius="max"
        border
        borderColor={checked ? 'var(--pk-color-brand-600)' : 'var(--pk-color-border-strong)'}
        background={checked ? 'var(--pk-color-brand-500)' : 'var(--pk-color-grouped)'}
        inline
        data-checked={checked ? 'true' : 'false'}
        className="pk-switch-track"
      >
        <input
          id={id}
          type="checkbox"
          role="switch"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.checked)}
          className="pk-checkbox-native"
        />
        <SmoothSurface
          as="span"
          radius="max"
          background="var(--pk-color-fixed-white)"
          shadow="minimal"
          inline
          className="pk-switch-thumb"
          data-checked={checked ? 'true' : 'false'}
        />
      </SmoothSurface>
    </AutoLayoutFlow>
  );
}

export interface SliderProps {
  id?: string;
  label?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  formatValue?: (val: number) => string;
  ticks?: number[];
  disabled?: boolean;
  className?: string;
}

export function Slider({
  id: providedId,
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  formatValue = (v) => `${v}%`,
  ticks,
  disabled = false,
  className,
}: SliderProps) {
  const autoId = useId();
  const id = providedId ?? autoId;
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;

  return (
    <AutoLayoutFlow className={cn('pk-slider', className)}>
      {label && (
        <AutoLayoutFlow className="pk-slider__header">
          <label htmlFor={id}>
            <Text variant="body-3-strong" color="primary">
              {label}
            </Text>
          </label>
          <Text variant="body-3-strong" color="brand" tabular>
            {formatValue(value)}
          </Text>
        </AutoLayoutFlow>
      )}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={formatValue(value)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="pk-slider__input"
        style={{ ['--pk-slider-progress' as string]: `${pct}%` }}
      />
      {ticks && ticks.length > 0 && (
        <AutoLayoutFlow className="pk-slider__ticks" aria-hidden="true">
          {ticks.map((t) => (
            <Text key={t} variant="caption-1-regular" color="tertiary" tabular>
              {formatValue(t)}
            </Text>
          ))}
        </AutoLayoutFlow>
      )}
    </AutoLayoutFlow>
  );
}
