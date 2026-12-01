import { useEffect, useLayoutEffect } from 'react';

/** Layout measurement in the browser; safe during server rendering. */
export const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;
