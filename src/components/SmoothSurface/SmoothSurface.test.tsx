import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SmoothSurface } from './SmoothSurface';

describe('Surface geometry', () => {
  it('keeps maximal radii round even under a continuous-corner theme', () => {
    render(
      <SmoothSurface radius="max" border shadow="minimal-soft" data-testid="pill">
        Content
      </SmoothSurface>,
    );
    expect(screen.getByTestId('pill')).toHaveAttribute('data-shape', 'round');
    expect(screen.getByTestId('pill')).not.toHaveAttribute('data-geometry');
  });

  it('uses one measured contour for smooth content and elevation', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(180);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(40);
    const { container } = render(
      <SmoothSurface shadow="middle" border>
        Content
      </SmoothSurface>,
    );
    const surface = container.querySelector('.pk-squircle');
    const content = container.querySelector<HTMLElement>('.pk-squircle__clip');
    const shadow = container.querySelector<HTMLElement>('.pk-squircle__shadow-shape');
    expect(surface).toHaveAttribute('data-geometry', 'ready');
    expect(content?.style.clipPath).toMatch(/^path\('/);
    expect(shadow?.style.clipPath).toBe(content?.style.clipPath);
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 180 40');
  });

  it('allows an explicit round shape with a finite radius', () => {
    render(
      <SmoothSurface shape="round" radius="sm" data-testid="round">
        Content
      </SmoothSurface>,
    );
    expect(screen.getByTestId('round')).toHaveAttribute('data-shape', 'round');
    expect(screen.getByTestId('round')).toHaveAttribute('data-pk-squircle', '0');
  });
});
