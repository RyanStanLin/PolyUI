import { test, expect, type Page } from '@playwright/test';

async function openStory(page: Page, id: string, colorScheme: string | null | undefined) {
  await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${colorScheme ?? 'light'}`);
  await expect(page.locator('#storybook-root > *').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

test('the BTC timer uses the measured capsule path and updates its animated stroke', async ({
  page,
  colorScheme,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openStory(page, 'playgrounds-docs-live-market--countdown', colorScheme);
  const timer = page.getByRole('timer', { name: '03:11 remaining' });
  await expect(timer).toBeVisible();
  const geometry = await timer.evaluate((el) => {
    const path = el.querySelector<SVGPathElement>('.pk-countdown-capsule__progress')!;
    const bounds = el.getBoundingClientRect();
    const start = path.getPointAtLength(0);
    const length = path.getTotalLength();
    const computed = getComputedStyle(path);
    return {
      width: bounds.width,
      height: bounds.height,
      x: start.x,
      y: start.y,
      length,
      stroke: computed.strokeWidth,
      duration: computed.transitionDuration,
      cap: computed.strokeLinecap,
    };
  });
  expect(geometry).toMatchObject({
    width: 64,
    height: 40,
    x: 32,
    y: 1.5,
    stroke: '3px',
    cap: 'round',
  });
  expect(geometry.length).toBeCloseTo(48 + 37 * Math.PI, 1);
  expect(geometry.duration).toContain('1s');

  await openStory(page, 'playgrounds-docs-live-market--streaming-quote', colorScheme);
  const liveTimer = page.getByRole('timer');
  const liveStroke = liveTimer.locator('.pk-countdown-capsule__progress');
  const previous = await liveStroke.getAttribute('stroke-dashoffset');
  await liveStroke.evaluate((element) => {
    const sample = (event: TransitionEvent) => {
      if (event.propertyName !== 'stroke-dashoffset') return;
      const animation = element
        .getAnimations()
        .find(
          (candidate) => (candidate as CSSTransition).transitionProperty === 'stroke-dashoffset',
        );
      if (!animation) return;
      animation.currentTime = 300;
      element.setAttribute(
        'data-test-intermediate-stroke',
        getComputedStyle(element).strokeDashoffset,
      );
      element.removeEventListener('transitionrun', sample as EventListener);
    };
    element.addEventListener('transitionrun', sample as EventListener);
  });
  await page.getByRole('button', { name: 'Start feed' }).click();
  await expect(liveTimer).toHaveAccessibleName(/03:1[0-1] remaining/);
  await expect(liveStroke).not.toHaveAttribute('stroke-dashoffset', previous!);
  await expect(liveStroke).toHaveAttribute('data-test-intermediate-stroke', /\d/);
  const intermediate = parseFloat(
    (await liveStroke.getAttribute('data-test-intermediate-stroke'))!,
  );
  expect(intermediate).toBeGreaterThan(Number(previous));
  expect(intermediate).toBeLessThan(100 * (1 - 190 / 300));
  await page.getByRole('button', { name: 'Pause feed' }).click();
  expect(await liveStroke.evaluate((el) => getComputedStyle(el).stroke)).not.toEqual(
    await liveTimer
      .locator('.pk-countdown-capsule__track')
      .evaluate((el) => getComputedStyle(el).stroke),
  );
});

test('price changes update independent values and outcome palettes transition in place', async ({
  page,
  colorScheme,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openStory(page, 'playgrounds-docs-live-market--streaming-quote', colorScheme);
  const current = page.locator('.pk-live-metrics__current');
  await expect(current).toHaveAttribute('data-direction', 'down');
  await expect(current.locator('.pk-live-metrics__value')).toContainText('$60,738.51');
  await expect(current.locator('.pk-live-metrics__delta')).toContainText('$10.03');
  await expect(current.locator('.pk-live-metrics__percent')).toContainText('0.02%');
  const yes = page.getByRole('button', { name: /^Yes/ });
  const no = page.getByRole('button', { name: /^No/ });
  const noFace = await no.locator('.pk-squircle__face-clip').elementHandle();
  await expect(yes.locator('.pk-squircle__face-clip')).toHaveCSS(
    'background-color',
    'rgb(36, 104, 190)',
  );
  await no.click();
  await expect(no).toHaveAttribute('aria-pressed', 'true');
  await expect(no.locator('.pk-squircle__face-clip')).toHaveCSS(
    'background-color',
    'rgb(155, 40, 97)',
  );
  await expect(no.locator('.pk-squircle__depth-plate')).toHaveCSS(
    'background-color',
    'rgb(110, 24, 67)',
  );
  expect(await noFace!.evaluate((el) => el.isConnected)).toBe(true);
  expect(await noFace!.evaluate((el) => getComputedStyle(el).transitionProperty)).toContain(
    'background-color',
  );
  await page.getByRole('button', { name: 'Next quote' }).click();
  await expect(current).toHaveAttribute('data-direction', 'up');
  await expect(current.locator('.pk-live-metrics__value')).toContainText('$60,748.84');
});

test('hero measures the desktop band and fades through a scroll mask while keeping the sampled surface', async ({
  page,
  colorScheme,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openStory(page, 'playgrounds-docs-hero-and-settings--tradesgiving-hero', colorScheme);
  const title = page.getByRole('heading', { name: 'Happy Tradesgiving' });
  await expect(title).toHaveCSS('font-size', '80px');
  await expect(page.locator('.pk-hero-heading')).toHaveCSS('height', '248px');
  await expect(page.locator('.pk-hero-heading__bleed')).toHaveCSS(
    'background-color',
    'rgb(58, 30, 16)',
  );
  await openStory(page, 'playgrounds-docs-hero-and-settings--sampled-hero', colorScheme);
  const surface = page.locator('.pk-hero-heading__bleed');
  const content = page.locator('.pk-hero-heading__content');
  await expect(surface).toHaveCSS('background-color', 'rgb(58, 30, 16)');
  await page.evaluate(() => window.scrollTo(0, 80));
  await expect
    .poll(async () => Number(await content.evaluate((el) => getComputedStyle(el).opacity)))
    .toBeCloseTo(5 / 9, 4);
  expect(await content.evaluate((el) => getComputedStyle(el).maskImage)).toContain('80px');
  await expect(surface).toHaveCSS('background-color', 'rgb(58, 30, 16)');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(content).toHaveCSS('opacity', '1');
});

test('settings rows match the desktop grid and collapse to unboxed native controls on mobile', async ({
  page,
  colorScheme,
}) => {
  await openStory(page, 'playgrounds-docs-hero-and-settings--privacy-settings', colorScheme);
  const list = page.locator('.pk-settings-group__list');
  const analytics = page.getByRole('switch', { name: 'Analytics' });
  expect((await list.boundingBox())?.width).toBe(576);
  await expect(list).toHaveCSS('border-radius', '16px');
  await expect(analytics).toHaveCSS('height', '60px');
  await expect(page.getByRole('switch', { name: 'Essential' })).toBeDisabled();
  await analytics.focus();
  await analytics.press('Space');
  await expect(analytics).toBeChecked();
  await page.setViewportSize({ width: 390, height: 844 });
  expect((await list.boundingBox())?.width).toBe(358);
  await expect(list).toHaveCSS('border-top-width', '0px');
  await expect(analytics).toHaveCSS('height', '44px');
  await expect(analytics).toBeChecked();
});
