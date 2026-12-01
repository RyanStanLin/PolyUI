import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Token } from './Badge';

describe('Token actions', () => {
  it('keeps selection and removal as separate native actions', () => {
    const select = vi.fn();
    const remove = vi.fn();
    const { container } = render(
      <Token as="button" text="Markets" onClick={select} onRemove={remove} animate={false} />,
    );
    expect(container.querySelector('button button')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /^Markets$/ }));
    expect(select).toHaveBeenCalledTimes(1);
    expect(remove).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Remove Markets' }));
    expect(remove).toHaveBeenCalledTimes(1);
    expect(select).toHaveBeenCalledTimes(1);
  });

  it('disables both primary and remove actions', () => {
    const select = vi.fn();
    const remove = vi.fn();
    render(
      <Token
        as="button"
        disabled
        text="Markets"
        onClick={select}
        onRemove={remove}
        animate={false}
      />,
    );
    for (const button of screen.getAllByRole('button')) {
      expect(button).toBeDisabled();
      fireEvent.click(button);
    }
    expect(select).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
  });
});
