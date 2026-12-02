import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';
import { cn } from '../../utils/cn';
import { AnimatedNumber, MorphText } from '../DynamicContent/DynamicText';
import './LiveMarket.css';

interface CountdownCapsuleAppearance {
  /** CSS color for the progress stroke. Omit for the reference warning colors. */
  color?: string;
  trackColor?: string;
  textColor?: string;
  background?: string;
  animate?: boolean;
  /** Spring stroke transition in milliseconds, normally one feed tick. */
  transitionMs?: number;
  /** Localizes the timer name independently of its visible clock. */
  label?: (clock: string) => string;
  endedText?: string;
  /** Formats the clock shown before the window implied by endTime and totalSeconds. */
  futureLabel?: (clock: string) => string;
  className?: string;
}

export type CountdownCapsuleProps = CountdownCapsuleAppearance &
  (
    | { remainingSeconds: number; totalSeconds: number; endTime?: never; initialNow?: never }
    | { endTime: number; totalSeconds: number; initialNow?: number; remainingSeconds?: never }
  );

const TWO_DIGITS = { minimumIntegerDigits: 2, useGrouping: false };
const HEIGHT = 40;
const MIN_WIDTH = 64;
const STROKE = 3;
const RADIUS = (HEIGHT - STROKE) / 2;

function useRemainingSeconds(endTime: number | undefined, initialNow: number | undefined) {
  const [now, setNow] = useState(initialNow);
  useEffect(() => {
    if (endTime === undefined || !Number.isFinite(endTime)) return;
    let timeout: ReturnType<typeof setTimeout>;
    const tick = () => {
      const timestamp = Date.now();
      setNow(timestamp);
      const remaining = endTime - timestamp;
      if (remaining > 0) timeout = setTimeout(tick, (remaining % 1000 || 1000) + 5);
    };
    tick();
    document.addEventListener('visibilitychange', resync);
    function resync() {
      clearTimeout(timeout);
      tick();
    }
    return () => {
      clearTimeout(timeout);
      document.removeEventListener('visibilitychange', resync);
    };
  }, [endTime]);
  return endTime !== undefined && now !== undefined ? (endTime - now) / 1000 : undefined;
}

/** A phase-colored capsule clock with a continuous stroke and rolling digits. */
export function CountdownCapsule({
  remainingSeconds,
  endTime,
  initialNow,
  totalSeconds,
  color,
  trackColor,
  textColor,
  background,
  animate = true,
  transitionMs = 1000,
  label = (clock) => `${clock} remaining`,
  endedText = 'Ended',
  futureLabel = (clock) => `Opens in ${clock}`,
  className,
}: CountdownCapsuleProps) {
  const liveSeconds = useRemainingSeconds(endTime, initialNow);
  const remaining = remainingSeconds ?? liveSeconds ?? totalSeconds;
  const safeRemaining = Number.isFinite(remaining) ? Math.max(0, remaining) : 0;
  const phase =
    safeRemaining === 0
      ? 'ended'
      : liveSeconds !== undefined && totalSeconds > 0 && liveSeconds > totalSeconds
        ? 'future'
        : 'live';
  const seconds = Math.ceil(phase === 'future' ? safeRemaining - totalSeconds : safeRemaining);
  const ratio =
    Number.isFinite(totalSeconds) && totalSeconds > 0
      ? Math.min(1, safeRemaining / totalSeconds)
      : 0;
  const minutes = Math.floor(seconds / 60);
  const units = seconds % 60;
  const clock = `${String(minutes).padStart(2, '0')}:${String(units).padStart(2, '0')}`;
  const phaseText = phase === 'future' ? futureLabel(clock) : endedText;
  const dashOffset = phase === 'future' ? 100 : 100 * (1 - ratio);
  const digitsRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(MIN_WIDTH);
  useIsomorphicLayoutEffect(() => {
    const digits = digitsRef.current;
    if (!digits) return;
    const measure = () => setWidth(Math.max(MIN_WIDTH, Math.ceil(digits.offsetWidth) + 24));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(digits);
    return () => observer.disconnect();
  }, []);
  const center = width / 2;
  const top = STROKE / 2;
  const bottom = HEIGHT - top;
  const end = width - HEIGHT / 2;
  const contour = `M ${center} ${top} H 20 A ${RADIUS} ${RADIUS} 0 0 0 20 ${bottom} H ${end} A ${RADIUS} ${RADIUS} 0 0 0 ${end} ${top} H ${center}`;
  return (
    <AutoLayoutFlow
      as="span"
      className={cn('pk-countdown-capsule', className)}
      role={phase === 'ended' ? 'status' : 'timer'}
      aria-label={phase === 'live' ? label(clock) : phaseText}
      data-phase={phase}
      data-tone={ratio <= 0.25 ? 'urgent' : ratio <= 0.5 ? 'warning' : 'default'}
      style={
        {
          '--pk-countdown-color': color,
          '--pk-countdown-track': trackColor,
          '--pk-countdown-text': textColor,
          '--pk-countdown-bg': background,
          '--pk-countdown-transition': `${animate && Number.isFinite(transitionMs) ? Math.max(0, transitionMs) : 0}ms`,
        } as CSSProperties
      }
    >
      <svg width={width} height={HEIGHT} viewBox={`0 0 ${width} ${HEIGHT}`} aria-hidden="true">
        <path className="pk-countdown-capsule__track" d={contour} strokeWidth={STROKE} />
        <path
          className="pk-countdown-capsule__progress"
          d={contour}
          pathLength={100}
          strokeWidth={STROKE}
          strokeDasharray="100 100"
          strokeDashoffset={dashOffset}
          style={{ strokeDashoffset: dashOffset, opacity: phase === 'live' ? 1 : 0 }}
        />
      </svg>
      <AutoLayoutFlow as="span" className="pk-countdown-capsule__label" aria-hidden="true">
        <span ref={digitsRef}>
          {phase === 'live' ? (
            <>
              <AnimatedNumber value={minutes} format={TWO_DIGITS} animated={animate} trend={-1} />
              :
              <AnimatedNumber value={units} format={TWO_DIGITS} animated={animate} trend={-1} />
            </>
          ) : (
            <MorphText text={phaseText} animate={animate} />
          )}
        </span>
      </AutoLayoutFlow>
    </AutoLayoutFlow>
  );
}
