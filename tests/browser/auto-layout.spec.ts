import { expect, test, type Page } from '@playwright/test';

async function openStory(page: Page, story: string, theme: string | null | undefined) {
  await page.goto(
    `/iframe.html?id=playgrounds-docs-autolayout--${story}&viewMode=story&globals=theme:${theme ?? 'light'}`,
  );
  await expect(page.locator('#storybook-root > *').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

async function geometry(page: Page, frameId: string, ...itemIds: string[]) {
  const frame = await page.getByTestId(frameId).boundingBox();
  if (!frame) throw new Error(`Frame ${frameId} is not visible`);
  return Promise.all(
    itemIds.map(async (id) => {
      const item = await page.getByTestId(id).boundingBox();
      if (!item) throw new Error(`Layer ${id} is not visible`);
      return [item.x - frame.x, item.y - frame.y, item.width, item.height];
    }),
  );
}

test('Fill shares content space on both axes, respects bounds, and accounts for inside strokes', async ({
  page,
  colorScheme,
}) => {
  await openStory(page, 'sizing-and-spacing', colorScheme);
  expect(
    await geometry(page, 'horizontal', 'horizontal-fixed', 'horizontal-first', 'horizontal-second'),
  ).toEqual([
    [12, 12, 80, 24],
    [100, 12, 140, 56],
    [248, 12, 140, 24],
  ]);
  expect(
    await geometry(page, 'vertical', 'vertical-fixed', 'vertical-first', 'vertical-second'),
  ).toEqual([
    [120, 10, 50, 50],
    [10, 70, 160, 105],
    [130, 185, 40, 105],
  ]);
  expect(await geometry(page, 'padded-fill', 'padded-first', 'padded-second')).toEqual([
    [0, 0, 150, 44],
    [160, 0, 140, 34],
  ]);
  expect(await geometry(page, 'bounded-fill', 'bounded-first', 'bounded-second')).toEqual([
    [0, 0, 60, 24],
    [70, 0, 210, 24],
  ]);
  expect(await page.getByTestId('stroke-padding').boundingBox()).toMatchObject({
    width: 24,
    height: 24,
  });
});

test('Auto spaces layers on the active axis and falls back to the start on overflow', async ({
  page,
  colorScheme,
}) => {
  await openStory(page, 'sizing-and-spacing', colorScheme);
  expect(await geometry(page, 'auto', 'auto-first', 'auto-middle', 'auto-last')).toEqual([
    [10, 10, 40, 24],
    [120, 10, 60, 24],
    [250, 10, 40, 24],
  ]);
  for (const [mode, y] of [
    ['between', 10],
    ['around', 38],
    ['evenly', 38],
  ] as const) {
    expect(await geometry(page, mode, `${mode}-single`)).toEqual([[10, y, 40, 24]]);
    expect(
      await geometry(page, `overflow-${mode}`, `overflow-${mode}-first`, `overflow-${mode}-second`),
    ).toEqual([
      [0, 0, 70, 24],
      [70, 0, 70, 24],
    ]);
  }
});

test('wrap handles fixed and automatic track spacing, stretch, and overlap boundaries', async ({
  page,
  colorScheme,
}) => {
  await openStory(page, 'grid-wrap-and-stacking', colorScheme);
  expect(
    await geometry(
      page,
      'wrap-horizontal',
      'wrap-horizontal-first',
      'wrap-horizontal-second',
      'wrap-horizontal-third',
    ),
  ).toEqual([
    [0, 0, 50, 24],
    [58, 0, 50, 24],
    [0, 34, 50, 24],
  ]);
  expect(
    await geometry(
      page,
      'wrap-vertical',
      'wrap-vertical-first',
      'wrap-vertical-second',
      'wrap-vertical-third',
    ),
  ).toEqual([
    [0, 0, 50, 24],
    [0, 32, 50, 24],
    [60, 0, 50, 24],
  ]);
  expect(
    await geometry(page, 'wrap-auto', 'wrap-auto-first', 'wrap-auto-second', 'wrap-auto-third'),
  ).toEqual([
    [0, 0, 50, 24],
    [58, 0, 50, 24],
    [0, 96, 50, 24],
  ]);
  expect(
    await geometry(
      page,
      'wrap-stretch',
      'wrap-stretch-first',
      'wrap-stretch-second',
      'wrap-stretch-third',
    ),
  ).toEqual([
    [0, 0, 50, 56],
    [58, 0, 50, 56],
    [0, 64, 50, 56],
  ]);
  expect(await geometry(page, 'rtl', 'rtl-first', 'rtl-second')).toEqual([
    [64, 24, 40, 24],
    [36, 24, 40, 24],
  ]);
  expect(
    await geometry(page, 'overlap-wrap-83', 'overlap-wrap-83-first', 'overlap-wrap-83-second'),
  ).toEqual([
    [0, 0, 50, 24],
    [0, 30, 50, 24],
  ]);
  expect(
    await geometry(page, 'overlap-wrap-84', 'overlap-wrap-84-first', 'overlap-wrap-84-second'),
  ).toEqual([
    [0, 0, 50, 24],
    [34, 0, 50, 24],
  ]);
});

test('grid resolves fixed and weighted tracks with per-cell placement, spans, and alignment', async ({
  page,
  colorScheme,
}) => {
  await openStory(page, 'grid-wrap-and-stacking', colorScheme);
  const items = await geometry(
    page,
    'grid',
    'grid-first',
    'grid-second',
    'grid-third',
    'grid-span',
    'grid-aligned',
  );
  const expected = [
    [0, 0, 60, 24],
    [70, 0, 220 / 3, 24],
    [80 + 220 / 3, 0, 440 / 3, 24],
    [70, 32, 230, 80],
    [40, 94, 20, 18],
  ];
  items.forEach((item, index) =>
    item.forEach((value, axis) => expect(value).toBeCloseTo(expected[index][axis], 1)),
  );
});

test('canvas stacking changes hit order, preserves tab order, and clips pinned layers', async ({
  page,
  colorScheme,
  browserName,
}) => {
  await openStory(page, 'grid-wrap-and-stacking', colorScheme);
  for (const [mode, top] of [
    ['first-on-top', 'A'],
    ['last-on-top', 'B'],
  ] as const) {
    const frame = page.getByTestId(mode);
    expect(await frame.boundingBox()).toMatchObject({ width: 96 });
    expect(await frame.getByRole('button').allTextContents()).toEqual(['A', 'B', 'C']);
    await frame.getByRole('button', { name: 'A', exact: true }).focus();
    // macOS WebKit skips buttons with plain Tab unless full keyboard access is enabled.
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    await expect(frame.getByRole('button', { name: 'B', exact: true })).toBeFocused();
    expect(
      await frame.evaluate((el) => {
        const { x, y } = el.getBoundingClientRect();
        return document.elementFromPoint(x + 30, y + 8)?.textContent;
      }),
    ).toBe(top);
  }

  expect(await geometry(page, 'clip', 'clip-flow', 'clip-button', 'clip-stretch')).toEqual([
    [10, 10, 40, 24],
    [104, 10, 54, 28],
    [8, 44, 104, 12],
  ]);
  const clip = page.getByTestId('clip');
  expect(
    await clip.evaluate((el) => {
      const { x, y } = el.getBoundingClientRect();
      return [110, 140].map(
        (offset) =>
          !!document.elementFromPoint(x + offset, y + 20)?.closest('[data-testid="clip-button"]'),
      );
    }),
  ).toEqual([true, false]);
});

test('a direct Fill layer converts the parent Hug axis to its last measured size', async ({
  page,
  colorScheme,
}) => {
  await openStory(page, 'hug-to-fixed', colorScheme);
  const frame = page.getByTestId('hug');
  const target = page.getByTestId('hug-target');
  const toggleChild = page.getByRole('button', { name: 'Toggle child Fill' });
  const toggleFrame = page.getByRole('button', { name: 'Toggle explicit frame width' });

  await expect(frame).toHaveCSS('width', '100px');
  await toggleChild.click();
  await expect(frame).toHaveCSS('width', '100px');
  await expect(target).toHaveCSS('width', '32px');
  await toggleChild.click();
  await expect(frame).toHaveCSS('width', '100px');
  await toggleFrame.click();
  await expect(frame).toHaveCSS('width', '160px');
  await toggleFrame.click();
  await expect(frame).toHaveCSS('width', '100px');
});
