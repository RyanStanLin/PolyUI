import { act, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { CountdownCapsule } from './CountdownCapsule';

it('resynchronizes a deadline from future to live and ended without negative time', () => {
  vi.useFakeTimers();
  try {
    vi.setSystemTime(100_000);
    const { unmount } = render(<CountdownCapsule endTime={104_000} totalSeconds={2} />);
    expect(screen.getByRole('timer', { name: 'Opens in 00:02' })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2_020));
    expect(screen.getByRole('timer', { name: '00:02 remaining' })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2_000));
    expect(screen.getByRole('status', { name: 'Ended' })).toBeInTheDocument();
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    vi.useRealTimers();
  }
});
