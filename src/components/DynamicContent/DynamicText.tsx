import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import NumberFlow, {
  NumberFlowGroup,
  continuous as numberFlowContinuous,
  useCanAnimate,
  useIsSupported,
  type Format,
  type Trend,
} from '@number-flow/react';
import { cn } from '../../utils/cn';
import { settledSpringEasing } from '../../utils/spring';
import './DynamicText.css';

export { NumberFlow, NumberFlowGroup, numberFlowContinuous as continuous };

const DEFAULT_TRANSFORM_TIMING: EffectTiming = {
  duration: 280,
  easing: settledSpringEasing(),
};

const DEFAULT_SPIN_TIMING: EffectTiming = {
  duration: 320,
  easing: settledSpringEasing(),
};

const DEFAULT_OPACITY_TIMING: EffectTiming = {
  duration: 180,
  easing: settledSpringEasing(),
};

function canRunWebAnimations(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof HTMLElement !== 'undefined' &&
    typeof HTMLElement.prototype.animate === 'function' &&
    typeof customElements !== 'undefined'
  );
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface ParsedNumberToken {
  num: number;
  prefix: string;
  suffix: string;
  decimals: number;
  useGrouping: boolean;
}

const NUMERIC_PREFIX_RE = /^[^a-zA-Z0-9\n]*$/;
const NUMERIC_BODY_RE = /^([^a-zA-Z0-9\n]*)(-?\d[\d,]*(?:\.\d+)?)(.*)$/;
const NUMERIC_SUFFIX_RE =
  /^(?:\s*(?:[%¢°+xXkKmMbB/]+|\b(?:Vol\.?|events?|legs?|markets?|items?|bets?|votes?|pts?|days?|hrs?|min|sec|ms)\b))?$/;

/**
 * Extracts a single structured numeric metric from a string such as `"35%"`, `"$2,418,920"`,
 * `"65¢"`, `"+0.14%"`, `"1.54x"`, or `"16 events"` so `@number-flow/react` can animate digit rolls.
 */
export function parseAnimatedNumberToken(raw: string | number): ParsedNumberToken | null {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return null;
    const rawStr = String(raw);
    const dotIdx = rawStr.indexOf('.');
    return {
      num: raw,
      prefix: '',
      suffix: '',
      decimals: dotIdx >= 0 ? rawStr.length - dotIdx - 1 : 0,
      useGrouping: false,
    };
  }

  const trimmed = raw.trim();
  if (!trimmed) return null;
  const match = NUMERIC_BODY_RE.exec(trimmed);
  if (!match) return null;

  const [, rawPrefix, numPart, rawSuffix] = match;
  if (!NUMERIC_PREFIX_RE.test(rawPrefix)) return null;
  if (!NUMERIC_SUFFIX_RE.test(rawSuffix)) return null;

  // Guard leading minus attached to prefix vs negative value (e.g. "-$18.50" -> prefix "-$")
  const normalizedNum = Number(numPart.replace(/,/g, ''));
  if (!Number.isFinite(normalizedNum)) return null;

  const dotIdx = numPart.indexOf('.');
  const decimals = dotIdx >= 0 ? numPart.length - dotIdx - 1 : 0;
  const useGrouping = numPart.includes(',');

  return {
    num: normalizedNum,
    prefix: rawPrefix,
    suffix: rawSuffix,
    decimals,
    useGrouping,
  };
}

/**
 * Flattens primitive JSX interpolations (e.g. `[35, '%']` -> `'35%'`) while leaving
 * composite React elements untouched.
 */
export function flattenPrimitiveChildren(children: React.ReactNode): string | number | null {
  if (typeof children === 'string' || typeof children === 'number') {
    return children;
  }
  if (!Array.isArray(children) || children.length === 0) return null;
  const parts: Array<string | number> = [];
  for (const child of children) {
    if (child === null || child === undefined || typeof child === 'boolean') continue;
    if (typeof child === 'string' || typeof child === 'number') {
      parts.push(child);
    } else {
      return null;
    }
  }
  if (parts.length === 0) return null;
  if (parts.length === 1) return parts[0];
  return parts.join('');
}

export interface AnimatedNumberProps {
  /** Numeric value animated by NumberFlow. */
  value: number;
  /** Optional Intl.NumberFormat configuration. */
  format?: Format;
  /** Optional locales argument for NumberFormat. */
  locales?: Intl.LocalesArgument;
  /** Static text rendered before the animated number. */
  prefix?: string;
  /** Static text rendered after the animated number. */
  suffix?: string;
  /** Enables continuous passing through intermediate digits. */
  continuous?: boolean;
  /** Controls upward vs downward digit spin direction. */
  trend?: Trend;
  /** Enables or disables animation. */
  animated?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Browser-only inner renderer for `@number-flow/react` so non-WAAPI / JSDOM environments
 * do not invoke `@number-flow/react`'s `matchMedia` hooks on unmocked test harnesses.
 */
function BrowserNumberFlow({
  value,
  format,
  locales,
  prefix,
  suffix,
  continuous = false,
  trend,
  animated = true,
  className,
  style,
}: AnimatedNumberProps) {
  const supported = useIsSupported();
  const canAnimate = useCanAnimate({ respectMotionPreference: true });
  const plugins = useMemo(() => (continuous ? [numberFlowContinuous] : undefined), [continuous]);
  const fallbackFormatted = useMemo(() => {
    try {
      return new Intl.NumberFormat(locales, format).format(value);
    } catch {
      return String(value);
    }
  }, [value, locales, format]);

  if (!supported) {
    return (
      <span className={cn('pk-number-flow', className)} style={style}>
        {prefix}
        {fallbackFormatted}
        {suffix}
      </span>
    );
  }

  return (
    <>
      <NumberFlow
        aria-hidden="true"
        value={value}
        locales={locales}
        format={format}
        prefix={prefix}
        suffix={suffix}
        trend={trend}
        plugins={plugins}
        animated={animated && canAnimate}
        transformTiming={DEFAULT_TRANSFORM_TIMING}
        spinTiming={DEFAULT_SPIN_TIMING}
        opacityTiming={DEFAULT_OPACITY_TIMING}
        willChange
        className={cn('pk-number-flow', className)}
        style={style}
      />
      <span className="pk-visually-hidden">
        {prefix}
        {fallbackFormatted}
        {suffix}
      </span>
    </>
  );
}

/**
 * Animated numeric readout powered by `@number-flow/react`, with safe DOM text fallback
 * for non-WAAPI / JSDOM test environments.
 */
export function AnimatedNumber(props: AnimatedNumberProps) {
  const { value, format, locales = 'en-US', prefix, suffix, className, style } = props;

  const fallbackFormatted = useMemo(() => {
    try {
      return new Intl.NumberFormat(locales, format).format(value);
    } catch {
      return String(value);
    }
  }, [value, locales, format]);

  if (!canRunWebAnimations()) {
    return (
      <span className={cn('pk-number-flow', className)} style={style}>
        {prefix}
        {fallbackFormatted}
        {suffix}
      </span>
    );
  }

  return <BrowserNumberFlow {...props} locales={locales} />;
}

export interface MorphTextProps {
  /** Text string to morph smoothly whenever its value changes (e.g. TitleA -> TitleB). */
  text: string;
  /** Toggles enter/exit blur-slide transition on change. */
  animate?: boolean;
  className?: string;
}

/**
 * Smoothly crossfades and spring-slides arbitrary unrelated strings (such as `TitleA` -> `TitleB`)
 * while rendering zero animation overhead on initial mount.
 */
export function MorphText({ text, animate = true, className }: MorphTextProps) {
  const prevRef = useRef<string>(text);
  const [transition, setTransition] = useState<{ outgoing: string; seq: number } | null>(null);

  useEffect(() => {
    if (prevRef.current === text) return;
    const prevText = prevRef.current;
    prevRef.current = text;

    if (!animate || prefersReducedMotion() || !canRunWebAnimations()) {
      setTransition(null);
      return;
    }

    setTransition((prev) => ({
      outgoing: prevText,
      seq: (prev?.seq ?? 0) + 1,
    }));
  }, [text, animate]);

  useEffect(() => {
    if (!transition) return;
    const timer = window.setTimeout(() => {
      setTransition(null);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [transition]);

  if (!transition) {
    return <span className={cn('pk-dyn-text', className)}>{text}</span>;
  }

  return (
    <AutoLayoutFlow as="span" className={cn('pk-dyn-text', 'pk-dyn-text--morphing', className)}>
      <span
        key={`out-${transition.seq}`}
        aria-hidden="true"
        className="pk-dyn-text__out"
        onAnimationEnd={() => setTransition(null)}
      >
        {transition.outgoing}
      </span>
      <span key={`in-${transition.seq}`} className="pk-dyn-text__in">
        {text}
      </span>
    </AutoLayoutFlow>
  );
}

export interface DynamicTextProps {
  /** Primitive string/number or JSX content. Numeric values automatically animate via NumberFlow; plain strings morph cleanly. */
  children: React.ReactNode;
  /** Disables change transitions while keeping crisp typography. */
  animate?: boolean;
  /** Uses NumberFlow's continuous plugin when numeric tokens increment continuously. */
  continuous?: boolean;
  /** Optional explicit NumberFormat options applied to numeric values. */
  numberFormat?: Format;
  /** Controls digit spin direction on NumberFlow values. */
  trend?: Trend;
  className?: string;
}

/**
 * Universal dynamic content renderer for PolyUI.
 * - Compatible numbers, counters, prices, and percentages automatically animate via `NumberFlow`.
 * - Arbitrary strings (such as `TitleA` -> `TitleB` or dynamic labels) smoothly morph in/out.
 * - Complex JSX children pass straight through with minimal wrapper impact.
 */
export function DynamicText({
  children,
  animate = true,
  continuous = false,
  numberFormat,
  trend,
  className,
}: DynamicTextProps) {
  const flat = flattenPrimitiveChildren(children);
  const parsedCurrent = flat !== null ? parseAnimatedNumberToken(flat) : null;
  const lastParsedRef = useRef<ParsedNumberToken | null>(parsedCurrent);

  const canRollNumber =
    animate &&
    parsedCurrent !== null &&
    lastParsedRef.current !== null &&
    lastParsedRef.current.prefix === parsedCurrent.prefix &&
    lastParsedRef.current.suffix === parsedCurrent.suffix;

  const isPureNumberInitial = flat !== null && typeof flat === 'number' && parsedCurrent !== null;

  useEffect(() => {
    lastParsedRef.current = parsedCurrent;
  }, [parsedCurrent]);

  if (!animate || flat === null) {
    return <>{children}</>;
  }

  if ((canRollNumber || isPureNumberInitial || numberFormat) && parsedCurrent) {
    const resolvedFormat: Format = numberFormat ?? {
      minimumFractionDigits: parsedCurrent.decimals,
      maximumFractionDigits: parsedCurrent.decimals,
      useGrouping: parsedCurrent.useGrouping,
    };
    return (
      <AnimatedNumber
        value={parsedCurrent.num}
        prefix={parsedCurrent.prefix}
        suffix={parsedCurrent.suffix}
        format={resolvedFormat}
        continuous={continuous}
        trend={trend}
        animated={animate}
        className={className}
      />
    );
  }

  return <MorphText text={String(flat)} animate={animate} className={className} />;
}
