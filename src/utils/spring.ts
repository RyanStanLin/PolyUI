// Samples of a critically damped spring, normalized to settle at the exact endpoint.
const SETTLED_SPRING =
  'linear(0, 0.0617, 0.1918, 0.3384, 0.4765, 0.5958, 0.6937, 0.7713, 0.8313, 0.877, 0.9112, 0.9365, 0.9552, 0.9687, 0.9785, 0.9856, 0.9907, 0.9943, 0.9969, 0.9987, 1)';
const SPRING_FALLBACK = 'cubic-bezier(0.22, 1, 0.36, 1)';

export function settledSpringEasing(element?: Element): string {
  const themed =
    element && getComputedStyle(element).getPropertyValue('--pk-ease-spring-settle').trim();
  const supported =
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('animation-timing-function', SETTLED_SPRING);
  return themed || (supported ? SETTLED_SPRING : SPRING_FALLBACK);
}
