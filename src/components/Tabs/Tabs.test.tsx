import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SegmentedControl } from './Tabs';

describe('SegmentedControl keyboard access', () => {
  it('keeps an enabled tab stop and skips disabled options when the selection is disabled', () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        value="disabled"
        onChange={onChange}
        options={[
          { id: 'disabled', label: 'Disabled selection', disabled: true },
          { id: 'first', label: 'First' },
          { id: 'middle', label: 'Disabled middle', disabled: true },
          { id: 'last', label: 'Last' },
        ]}
      />,
    );
    const first = screen.getByRole('radio', { name: 'First' });
    const last = screen.getByRole('radio', { name: 'Last' });
    expect(first).toHaveAttribute('tabindex', '0');
    expect(last).toHaveAttribute('tabindex', '-1');
    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenNthCalledWith(1, 'last');
    expect(last).toHaveFocus();
    fireEvent.keyDown(last, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenNthCalledWith(2, 'first');
    expect(first).toHaveFocus();
    expect(onChange).toHaveBeenCalledTimes(2);
  });
});
