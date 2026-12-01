import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CapsulePill, CapsuleFilterBar } from './CapsulePill';

describe('CapsulePill public contract', () => {
  it('uses round capsule geometry and forwards its native button ref', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <CapsulePill selected ref={ref}>
        Markets
      </CapsulePill>,
    );
    const button = screen.getByRole('button', { name: 'Markets', pressed: true });
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute('data-shape', 'round');
    expect(button).toHaveAttribute('type', 'button');
    expect(button.querySelector('svg.pk-squircle__border-svg')).toBeNull();
    ref.current?.focus();
    expect(button).toHaveFocus();
  });

  it('forwards form attributes and prevents disabled activation', () => {
    const onClick = vi.fn();
    render(
      <CapsulePill disabled type="submit" name="category" value="all" onClick={onClick}>
        All
      </CapsulePill>,
    );
    const button = screen.getByRole('button', { name: 'All' });
    expect(button).toHaveAttribute('type', 'submit');
    expect(button).toHaveAttribute('name', 'category');
    expect(button).toHaveAttribute('value', 'all');
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('keeps filter selection controlled and ignores disabled options', () => {
    const onChange = vi.fn();
    const options = [
      { id: 'all', label: 'All' },
      { id: 'new', label: 'New' },
      { id: 'closed', label: 'Closed', disabled: true },
    ];
    const { rerender } = render(
      <CapsuleFilterBar options={options} value="all" onChange={onChange} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'New' }));
    expect(onChange).toHaveBeenLastCalledWith('new');
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Closed' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    rerender(<CapsuleFilterBar options={options} value="new" onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'New' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('accepts empty filters without manufacturing a selection', () => {
    render(
      <CapsuleFilterBar options={[]} value="missing" onChange={vi.fn()} ariaLabel="Categories" />,
    );
    expect(
      screen.getByRole('group', { name: 'Categories' }).firstElementChild,
    ).toBeEmptyDOMElement();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(document.querySelector('[data-polykit-slot="capsule-travel-chrome"]')).toBeNull();
  });

  it('clears the indicator when the active option disappears', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(32);
    const onChange = vi.fn();
    const { container, rerender } = render(
      <CapsuleFilterBar options={[{ id: 'all', label: 'All' }]} value="all" onChange={onChange} />,
    );
    expect(
      container.querySelector('[data-polykit-slot="capsule-travel-chrome"]'),
    ).toBeInTheDocument();
    rerender(<CapsuleFilterBar options={[]} value="all" onChange={onChange} />);
    expect(container.querySelector('[data-polykit-slot="capsule-travel-chrome"]')).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });
});
