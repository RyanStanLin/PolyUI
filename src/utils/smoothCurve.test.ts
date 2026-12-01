import { describe, expect, it } from 'vitest';
import { getSmoothCornerPath } from './smoothCurve';

describe('getSmoothCornerPath (Apple 100% corner smoothing)', () => {
  it('returns empty string for non-positive dimensions', () => {
    expect(getSmoothCornerPath({ width: 0, height: 40, radius: 12 })).toBe('');
    expect(getSmoothCornerPath({ width: 40, height: -5, radius: 12 })).toBe('');
    expect(getSmoothCornerPath({ width: 4, height: 4, radius: 12, inset: 2 })).toBe('');
  });

  it('produces valid closed cubic Bezier SVG path with default smoothing 0.6', () => {
    const dDefault = getSmoothCornerPath({ width: 120, height: 48, radius: 16 });
    const dExplicit = getSmoothCornerPath({
      width: 120,
      height: 48,
      radius: 16,
      cornerSmoothing: 1,
    });
    expect(dDefault).toBe(dExplicit);
    expect(dDefault.startsWith('M ')).toBe(true);
    expect(dDefault.endsWith('Z')).toBe(true);
    expect(dDefault).toContain('C ');
    expect(dDefault).toContain('A ');
  });

  it('differs mathematically between circular (0) and Apple 60% (0.6) curves', () => {
    const circular = getSmoothCornerPath({
      width: 100,
      height: 100,
      radius: 24,
      cornerSmoothing: 0,
    });
    const apple60 = getSmoothCornerPath({
      width: 100,
      height: 100,
      radius: 24,
      cornerSmoothing: 0.6,
    });
    const maxSmooth = getSmoothCornerPath({
      width: 100,
      height: 100,
      radius: 24,
      cornerSmoothing: 1,
    });

    expect(apple60).not.toBe(circular);
    expect(maxSmooth).not.toBe(apple60);
  });

  it('clamps corner budgets safely on pills and asymmetric radii', () => {
    const pillPath = getSmoothCornerPath({
      width: 120,
      height: 32,
      radius: 999,
      cornerSmoothing: 0.6,
    });
    expect(pillPath).not.toContain('NaN');
    expect(pillPath.endsWith('Z')).toBe(true);

    const asymPath = getSmoothCornerPath({
      width: 80,
      height: 60,
      radius: { topLeft: 20, topRight: 0, bottomRight: 16, bottomLeft: 8 },
      inset: 0.5,
    });
    expect(asymPath).not.toContain('NaN');
    expect(asymPath).toContain('M ');
  });
});
