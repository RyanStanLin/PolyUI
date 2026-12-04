import { expect, test, type Locator, type Page } from '@playwright/test';

test.use({ viewport: { width: 320, height: 800 }, hasTouch: true, isMobile: true });

async function openStory(page: Page, id: string, colorScheme: string | null | undefined) {
  await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${colorScheme ?? 'light'}`, {
    waitUntil: 'domcontentloaded',
  });
  await expect(page.locator('.pk-sb-stage')).toBeVisible();
  expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);
}

async function expectTapSize(control: Locator) {
  const bounds = await control.boundingBox();
  expect(bounds?.width).toBeGreaterThanOrEqual(44);
  expect(bounds?.height).toBeGreaterThanOrEqual(44);
}

async function expectCanvasFits(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    )
    .toBeLessThanOrEqual(1);
}

test('mobile search fits, clears, and dismisses on touch', async ({ page, colorScheme }) => {
  await openStory(page, 'navigation-shell-navigation--header-navbar', colorScheme);
  const search = page.getByRole('searchbox', { name: 'Search markets' });
  const menu = page.getByRole('button', { name: 'Open menu' });
  const logIn = page.getByRole('button', { name: 'Log In' });
  await expectTapSize(search);
  await expectTapSize(menu);
  await expectTapSize(logIn);
  await expect(search).toHaveCSS('font-size', '16px');
  const searchBounds = await search.boundingBox();
  const buttonBounds = await logIn.boundingBox();
  const headerBounds = await page.locator('.pk-navbar__top').boundingBox();
  const rowBounds = await page.locator('.pk-navbar__search-wrap').boundingBox();
  expect(rowBounds!.width).toBeCloseTo(headerBounds!.width, 0);
  expect(searchBounds!.width).toBeGreaterThan(rowBounds!.width * 0.7);
  expect(searchBounds!.y).toBeGreaterThanOrEqual(buttonBounds!.y + buttonBounds!.height);

  await search.tap();
  await search.fill('Bitcoin');
  const clear = page.getByRole('button', { name: 'Clear search' });
  await expectTapSize(clear);
  await clear.tap();
  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
  await search.fill('Bitcoin');
  const results = page.getByRole('region', { name: 'Search results' });
  await results.getByRole('button', { name: /Bitcoin Up or Down/ }).tap();
  await expect(results).not.toBeVisible();
  await logIn.tap();
  await search.tap();
  await expect(results).toBeVisible();
  await logIn.tap();
  await expect(results).not.toBeVisible();
  await expectCanvasFits(page);
});

test('mobile numeric input and stepper keep separate touch targets', async ({
  page,
  colorScheme,
}) => {
  await openStory(page, 'controls-all-controls--text-and-numeric-inputs', colorScheme);
  const value = page.getByRole('textbox', { name: 'Limit price' });
  const stepper = page.locator('.pk-stepper').filter({ has: value });
  const increase = stepper.getByRole('button', { name: 'Increase' });
  const decrease = stepper.getByRole('button', { name: 'Decrease' });
  await expectTapSize(increase);
  await expectTapSize(decrease);
  await increase.tap();
  await expect(value).toHaveValue('65');
  await decrease.tap();
  await expect(value).toHaveValue('64');
  await expect(page.getByRole('textbox', { name: /Strategy Note/ })).toHaveCSS('font-size', '16px');
  await expectCanvasFits(page);
});

test('touch shows and dismisses an explanatory tooltip without hover', async ({
  page,
  colorScheme,
}) => {
  await openStory(
    page,
    'overlays-feedback-modals-popovers-status--popovers-and-search',
    colorScheme,
  );
  const trigger = page.getByRole('button', { name: 'Probability help' });
  const tip = page.getByRole('tooltip');
  await expectTapSize(trigger);
  await expect(tip).toHaveCount(0);
  await trigger.tap();
  await expect(tip).toHaveText('Contract implied probability');
  await expect(trigger).toHaveAccessibleDescription('Contract implied probability');
  const rect = await tip.boundingBox();
  expect(rect!.x).toBeGreaterThanOrEqual(0);
  expect(rect!.x + rect!.width).toBeLessThanOrEqual(320);
  await trigger.tap();
  await expect(tip).toHaveCount(0);
  await trigger.tap();
  await expect(tip).toBeVisible();
  await page.getByRole('button', { name: 'Fee Details' }).tap();
  await expect(tip).toHaveCount(0);
});

test('a touch menu stays scrollable inside the visible viewport', async ({ page, colorScheme }) => {
  await page.addInitScript(() => {
    const viewport = Object.assign(new EventTarget(), {
      width: 320,
      height: 800,
      offsetLeft: 0,
      offsetTop: 0,
    });
    Object.defineProperty(window, 'visualViewport', { value: viewport, configurable: true });
  });
  await openStory(page, 'navigation-shell-navigation--header-navbar', colorScheme);
  await page.getByRole('button', { name: 'Open menu' }).tap();
  const menu = page.getByRole('menu', { name: 'Navigation menu' });
  await expect(menu).toBeVisible();
  await page.evaluate(() => {
    const viewport = window.visualViewport!;
    Object.assign(viewport, { height: 210 });
    viewport.dispatchEvent(new Event('resize'));
  });
  await expect
    .poll(async () => {
      const rect = await page.locator('.pk-floating-panel').boundingBox();
      return (rect?.y ?? 0) + (rect?.height ?? 0);
    })
    .toBeLessThanOrEqual(202);
  const content = page.locator('.pk-floating-panel__content');
  await expect
    .poll(() => content.evaluate((element) => element.scrollHeight - element.clientHeight))
    .toBeGreaterThan(0);
  const api = menu.getByRole('menuitem', { name: 'Trading API' });
  await expectTapSize(api);
  await api.tap();
  await expect(menu).not.toBeVisible();
});

test('narrow canvases contain fixed frames and event actions', async ({ page, colorScheme }) => {
  await openStory(page, 'playgrounds-docs-autolayout--sizing-and-spacing', colorScheme);
  const scroller = page.locator('.pk-story-fixed-preview');
  await expect(scroller).toHaveCSS('overflow-x', 'auto');
  expect(await scroller.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeGreaterThan(0);
  await scroller.evaluate((el) => {
    el.scrollLeft = 100;
  });
  expect(await scroller.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await expectCanvasFits(page);

  await openStory(page, 'templates-polymarket-us-pages--politics-event-detail', colorScheme);
  await expect(page.locator('.pk-event-header__actions').first()).toBeVisible();
  await expectCanvasFits(page);
});

test('a narrow live quote keeps its price delta percentage visible', async ({
  page,
  colorScheme,
}) => {
  await openStory(page, 'playgrounds-docs-live-market--streaming-quote', colorScheme);
  const percentage = page.locator('.pk-live-metrics__percent');
  await expect(percentage).toBeVisible();
  await expect(percentage).toContainText('0.02%');
  await page.getByRole('button', { name: 'Next quote' }).tap();
  await expect(page.locator('.pk-live-metrics__current')).toHaveAttribute('data-direction', 'up');
  await expect(percentage).toBeVisible();
  await expectCanvasFits(page);
});

test('touch selection controls keep their target size and state changes', async ({
  page,
  colorScheme,
}) => {
  await openStory(page, 'primitives-all-primitives--capsules-and-progress', colorScheme);
  const filter = page.getByRole('group', { name: 'Filter options' });
  const politics = filter.getByRole('button', { name: /^Politics/ });
  await expectTapSize(politics);
  await politics.tap();
  await expect(politics).toHaveAttribute('aria-pressed', 'true');
  await expectCanvasFits(page);

  await openStory(page, 'controls-all-controls--selection-controls', colorScheme);
  const label = page.locator('.pk-switch-label');
  const toggle = label.getByRole('switch');
  await expectTapSize(label);
  await expect(toggle).toBeChecked();
  await label.tap();
  await expect(toggle).not.toBeChecked();
  await expectTapSize(page.getByRole('slider'));
});
