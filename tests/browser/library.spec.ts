import { test, expect, type Page } from '@playwright/test';

async function openStory(page: Page, id: string, colorScheme: string) {
  await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${colorScheme}`);
  await expect(page.locator('#storybook-root > *').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('.sb-errordisplay')).toBeHidden();
  await expect(page.locator('.pk-sb-stage')).toHaveAttribute('data-theme', colorScheme);
}

test('every Storybook example renders without runtime or hydration errors', async ({
  page,
  request,
  colorScheme,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  const response = await request.get('/index.json');
  expect(response.ok()).toBe(true);
  const index = (await response.json()) as {
    entries: Record<string, { id: string; type: string }>;
  };
  const stories = Object.values(index.entries).filter((entry) => entry.type === 'story');
  expect(stories.length).toBeGreaterThan(40);
  for (const story of stories) {
    await test.step(story.id, async () => {
      await openStory(page, story.id, colorScheme ?? 'light');
      expect(errors, `${story.id} console errors`).toEqual([]);
    });
  }
});

for (const [name, id] of [
  ['capsules', 'primitives-all-primitives--capsules-and-progress'],
  ['buttons', 'primitives-all-primitives--buttons-and-icon-buttons'],
  ['selection-controls', 'controls-all-controls--selection-controls'],
]) {
  test(`visual baseline: ${name}`, async ({ page, colorScheme }) => {
    await openStory(page, id, colorScheme ?? 'light');
    await expect(page.locator('#storybook-root')).toHaveScreenshot(`${name}.png`, {
      animations: 'disabled',
      maxDiffPixelRatio: 0.001,
    });
  });
}

test('capsules remain round and the filter indicator follows label and viewport changes', async ({
  page,
  colorScheme,
}) => {
  await openStory(page, 'primitives-all-primitives--capsules-and-progress', colorScheme ?? 'light');
  const standalone = page.getByRole('button', { name: 'Active Standalone', exact: true });
  await expect(standalone).toHaveAttribute('data-shape', 'round');
  expect(await standalone.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe('none');
  expect(await standalone.locator('svg.pk-squircle__border-svg').count()).toBe(0);
  const geometry = await standalone.evaluate((el) => {
    const style = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    const clip = el.querySelector('.pk-squircle__clip')!;
    // Engines may serialize `round` as its canonical `superellipse(1)` value.
    const probe = document.createElement('span');
    probe.style.setProperty('corner-shape', 'round');
    document.body.append(probe);
    const expectedRound = getComputedStyle(probe).getPropertyValue('corner-shape');
    probe.remove();
    return {
      radius: parseFloat(style.borderTopLeftRadius),
      halfHeight: Math.min(box.width, box.height) / 2,
      clipPath: getComputedStyle(clip).clipPath,
      nativeCornerSupported: CSS.supports('corner-shape', 'round'),
      corner: style.getPropertyValue('corner-shape'),
      innerCorner: getComputedStyle(clip).getPropertyValue('corner-shape'),
      expectedRound,
    };
  });
  expect(geometry.radius).toBeGreaterThanOrEqual(geometry.halfHeight);
  expect(geometry.clipPath).toBe('none');
  if (geometry.nativeCornerSupported) {
    expect(geometry.corner).toBe(geometry.expectedRound);
    expect(geometry.innerCorner).toBe(geometry.expectedRound);
  }
  const group = page.getByRole('group', { name: 'Filter options' });
  await group.getByRole('button', { name: /^Politics/ }).click();
  const active = group.locator('[aria-pressed="true"]');
  await expect(active).toHaveAccessibleName(/Politics.*14/);
  const chrome = group.locator('.pk-capsule-bar__chrome');
  await expect(chrome).toHaveAttribute('data-shape', 'round');
  const alignmentError = () =>
    group.evaluate((el) => {
      const button = el.querySelector('[aria-pressed="true"]')!.getBoundingClientRect();
      const indicator = el.querySelector('.pk-capsule-bar__chrome')!.getBoundingClientRect();
      return Math.max(
        Math.abs(button.left - indicator.left),
        Math.abs(button.top - indicator.top),
        Math.abs(button.width - indicator.width),
        Math.abs(button.height - indicator.height),
      );
    });
  await expect.poll(alignmentError).toBeLessThan(1);
  await active.locator('.pk-capsule-pill__label').evaluate((el) => {
    el.textContent = 'A substantially longer category';
  });
  await expect.poll(alignmentError).toBeLessThan(1);
  await page.setViewportSize({ width: 375, height: 812 });
  await expect.poll(alignmentError).toBeLessThan(1);
  expect(await group.evaluate((el) => el.getBoundingClientRect().right)).toBeLessThanOrEqual(375);
  await standalone.focus();
  await expect(standalone).toBeFocused();
});

test('smooth elevation follows the content contour at fractional sizes', async ({
  page,
  colorScheme,
}) => {
  await openStory(page, 'trading-cards-tickets-chat--market-cards', colorScheme ?? 'light');
  const card = page.locator('.pk-market-card').first();
  await expect(card).toHaveAttribute('data-geometry', 'ready');
  await card.evaluate((el) => {
    (el as HTMLElement).style.width = '343.5px';
  });
  const sameContour = () =>
    card.evaluate((el) => {
      const clip = el.querySelector<HTMLElement>('.pk-squircle__clip')!;
      const shadow = el.querySelector<HTMLElement>('.pk-squircle__shadow-shape')!;
      return (
        getComputedStyle(clip).clipPath === getComputedStyle(shadow).clipPath &&
        getComputedStyle(el).boxShadow === 'none'
      );
    });
  await expect.poll(sameContour).toBe(true);
  expect(
    await card
      .locator('.pk-squircle__shadow')
      .first()
      .evaluate((el) => getComputedStyle(el).filter),
  ).toContain('drop-shadow');
});
