import { useEffect, useRef, useState } from 'react';
import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';
import { cn } from '../../utils/cn';
import { allowsMotion, springStep } from '../../utils/spring';
import { AnimatedNumber } from '../DynamicContent/DynamicText';
import './Input.css';

export interface CurrencyInputProps {
  value: number;
  onChange: (value: number) => void;
  currencySymbol?: string;
  max?: number;
  ariaLabel?: string;
  className?: string;
}

const makeText = (value: number) => (value <= 0 ? '0' : String(value));

export function CurrencyInput({
  value,
  onChange,
  currencySymbol = '$',
  max = 1000000,
  ariaLabel = 'Amount',
  className,
}: CurrencyInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const surfaceRef = useRef<HTMLLabelElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const feedback = useRef<Animation | null>(null);
  const nextSelection = useRef<number | null>(null);
  const [rawText, setRawText] = useState(() => makeText(value));
  const [focused, setFocused] = useState(false);
  const [caret, setCaret] = useState({ index: rawText.length, collapsed: true });
  const [caretX, setCaretX] = useState(0);
  const isZero = rawText === '0';
  const suffix = rawText.endsWith('.') ? '.' : undefined;
  const decimals = rawText.split('.')[1]?.length ?? 0;
  const number = Number(rawText);
  const numericDisplay = /^\d+(\.\d*)?$/.test(rawText) && Number.isFinite(number) && decimals <= 20;
  const index = Math.min(caret.index, rawText.length);

  useEffect(() => {
    if (Number(rawText) !== Math.max(0, value)) setRawText(makeText(value));
  }, [value, rawText]);

  function syncSelection(input: HTMLInputElement) {
    if (input.value === '0' && (input.selectionStart !== 1 || input.selectionEnd !== 1)) {
      input.setSelectionRange(1, 1);
    }
    const index = input.selectionEnd ?? input.value.length;
    const collapsed = input.selectionStart === input.selectionEnd;
    setCaret((previous) =>
      previous.index === index && previous.collapsed === collapsed
        ? previous
        : { index, collapsed },
    );
  }

  useIsomorphicLayoutEffect(() => {
    const input = inputRef.current;
    if (!input || input.ownerDocument.activeElement !== input) return;
    if (nextSelection.current !== null) {
      input.setSelectionRange(nextSelection.current, nextSelection.current);
      nextSelection.current = null;
    }
    syncSelection(input);
  }, [rawText]);

  useIsomorphicLayoutEffect(() => {
    const probe = probeRef.current;
    if (!probe) return;
    const measure = () => setCaretX(probe.offsetLeft);
    measure();
    if (typeof ResizeObserver === 'undefined' || !probe.parentElement) return;
    const observer = new ResizeObserver(measure);
    observer.observe(probe.parentElement);
    return () => observer.disconnect();
  }, [rawText, index]);

  function shake() {
    const surface = surfaceRef.current;
    if (!surface || !allowsMotion(surface)) return;
    const from = parseFloat(getComputedStyle(surface).translate) || 0;
    feedback.current?.cancel();
    const offsets = [from, -3, 2, -1, 0];
    const frames = Array.from({ length: 25 }, (_, index) => {
      const step = Math.min(3, Math.floor(index / 6));
      const progress = springStep((index - step * 6) / 6);
      return { translate: `${offsets[step] + (offsets[step + 1] - offsets[step]) * progress}px` };
    });
    feedback.current = surface.animate(frames, { duration: 260, id: 'polyui-currency-zero' });
  }

  useEffect(() => {
    const input = inputRef.current;
    if (!input || !isZero) return;
    const guardDelete = (event: InputEvent) => {
      if (event.inputType?.startsWith('delete')) {
        event.preventDefault();
        shake();
      }
    };
    input.addEventListener('beforeinput', guardDelete);
    return () => input.removeEventListener('beforeinput', guardDelete);
  }, [isZero]);

  useEffect(() => () => feedback.current?.cancel(), []);

  return (
    <label ref={surfaceRef} className={cn('pk-currency', isZero && 'pk-currency--zero', className)}>
      <span className="pk-currency__symbol pk-text-display-4-condensed" aria-hidden="true">
        {currencySymbol}
      </span>
      <span className="pk-currency__sizer" dir="ltr">
        <span className="pk-currency__mirror pk-text-display-4-condensed" aria-hidden="true">
          {rawText.slice(0, index)}
          <span ref={probeRef} className="pk-currency__caret-probe" />
          {rawText.slice(index)}
        </span>
        <span className="pk-currency__readout pk-text-display-4-condensed" aria-hidden="true">
          {numericDisplay ? (
            <AnimatedNumber
              value={number}
              suffix={suffix}
              format={{
                useGrouping: false,
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals,
              }}
            />
          ) : (
            rawText
          )}
        </span>
        <input
          ref={inputRef}
          type="text"
          inputMode="decimal"
          aria-label={ariaLabel}
          value={rawText}
          onFocus={(e) => {
            setFocused(true);
            syncSelection(e.currentTarget);
          }}
          onBlur={() => setFocused(false)}
          onSelect={(e) => syncSelection(e.currentTarget)}
          onPointerDown={(e) => {
            if (isZero && e.pointerType === 'mouse') {
              e.preventDefault();
              e.currentTarget.focus();
              syncSelection(e.currentTarget);
            }
          }}
          onKeyDown={(e) => {
            if (!isZero) return;
            const deleting = e.key === 'Backspace' || e.key === 'Delete';
            if (
              deleting ||
              ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a') ||
              (e.shiftKey && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key))
            ) {
              e.preventDefault();
              syncSelection(e.currentTarget);
              if (deleting) shake();
            }
          }}
          onChange={(e) => {
            const input = e.currentTarget;
            const cleaned = input.value.replace(/[^0-9.]/g, '');
            const [integer, ...fractions] = cleaned.split('.');
            const normalized = fractions.length
              ? `${integer || '0'}.${fractions.join('')}`
              : integer;
            const stripped = normalized.replace(/^0+(?=\d)/, '') || '0';
            const parsed = Number(stripped);
            const next = Math.min(max, parsed);
            const text = parsed > max ? makeText(next) : stripped;
            const remaining = input.value.length - (input.selectionEnd ?? input.value.length);
            const index = Math.max(0, text.length - remaining);
            if (text !== rawText) nextSelection.current = index;
            setRawText(text);
            setCaret({ index: text === '0' ? 1 : index, collapsed: true });
            if (!isZero || next !== 0) onChange(next);
          }}
          className="pk-currency__native pk-text-display-4-condensed"
        />
        <span
          className="pk-currency__caret"
          data-visible={focused && caret.collapsed}
          style={{ transform: `translateX(${caretX}px)` }}
          aria-hidden="true"
        />
      </span>
    </label>
  );
}
