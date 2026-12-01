import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PolyThemeProvider, usePolyTheme } from './PolyThemeProvider';

function ThemeControl() {
  const { theme, setTheme } = usePolyTheme();
  return (
    <button type="button" onClick={() => setTheme('dark')}>
      {theme}
    </button>
  );
}

describe('Theme lifecycle', () => {
  it('reports controlled changes without mutating the controlled theme', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <PolyThemeProvider theme="light" onThemeChange={onChange}>
        <ThemeControl />
      </PolyThemeProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'light' }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith('dark');
    expect(screen.getByRole('button', { name: 'light' })).toBeVisible();
    rerender(
      <PolyThemeProvider theme="dark" onThemeChange={onChange}>
        <ThemeControl />
      </PolyThemeProvider>,
    );
    expect(screen.getByRole('button', { name: 'dark' })).toBeVisible();
  });

  it('restores document attributes after a document theme is unmounted', () => {
    const root = document.documentElement;
    const previous = root.getAttribute('data-theme');
    root.setAttribute('data-theme', 'host-theme');
    root.style.setProperty('--pk-corner-smoothing', '0.4');
    const { unmount } = render(
      <PolyThemeProvider theme="dark" applyToDocument>
        <span>Dark</span>
      </PolyThemeProvider>,
    );
    expect(root).toHaveAttribute('data-theme', 'dark');
    unmount();
    expect(root).toHaveAttribute('data-theme', 'host-theme');
    expect(root.style.getPropertyValue('--pk-corner-smoothing')).toBe('0.4');
    if (previous === null) root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', previous);
    root.style.removeProperty('--pk-corner-smoothing');
  });
});
