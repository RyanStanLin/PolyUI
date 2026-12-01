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

const motionAnimation = 'polyui-autolayout-geometry';

async function openMotionStory(page: Page, colorScheme: string | null | undefined) {
  // Freeze new effects before the next paint so slow CI workers cannot miss a 380 ms transition.
  await page.addInitScript(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (keyframes, options) {
      const animation = animate.call(this, keyframes, options);
      if (animation.id.startsWith('polyui-autolayout-')) {
        queueMicrotask(() => {
          if (animation.playState === 'idle') return;
          animation.pause();
          animation.currentTime = 0;
        });
      }
      return animation;
    };
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openStory(page, 'layout-motion', colorScheme);
}

async function pauseLayoutAt(page: Page, fraction: number) {
  await page.evaluate(
    ({ id, fraction }) => {
      for (const animation of document.getAnimations().filter((item) => item.id === id)) {
        animation.pause();
        animation.currentTime = Number(animation.effect!.getComputedTiming().duration) * fraction;
      }
    },
    { id: motionAnimation, fraction },
  );
}

async function activeLayoutMotion(page: Page) {
  return page.evaluate(
    (id) => document.getAnimations().filter((item) => item.id === id).length,
    motionAnimation,
  );
}

test('layout motion interpolates padding, size, and child spacing with nonlinear timing', async ({
  page,
  colorScheme,
}) => {
  await openMotionStory(page, colorScheme);
  const frame = page.getByTestId('motion-frame');
  expect(await frame.boundingBox()).toMatchObject({ width: 240, height: 64 });
  expect(await activeLayoutMotion(page)).toBe(0);
  const ids = ['motion-nested', 'motion-label', 'motion-last'];
  const start = await geometry(page, 'motion-frame', ...ids);
  expect(start).toEqual([
    [12, 12, 80, 40],
    [20, 20, 40, 24],
    [104, 12, 80, 20],
  ]);

  await page.getByRole('button', { name: 'Change layout' }).click();
  await expect.poll(() => activeLayoutMotion(page)).toBeGreaterThanOrEqual(4);
  await pauseLayoutAt(page, 0);
  expect(await frame.boundingBox()).toMatchObject({ width: 240, height: 64 });
  expect(await geometry(page, 'motion-frame', ...ids)).toEqual(start);

  await pauseLayoutAt(page, 0.25);
  const between = await frame.boundingBox();
  expect(between?.width).toBeGreaterThan(270);
  expect(between?.width).toBeLessThan(360);
  expect(between?.height).toBeGreaterThan(72);
  const [nested, label, last] = await geometry(page, 'motion-frame', ...ids);
  expect(nested[0]).toBeGreaterThan(16);
  expect(nested[0]).toBeLessThan(28);
  expect(label[2]).toBeCloseTo(40, 0);
  expect(last[0]).toBeGreaterThan(141);
  expect(last[0]).toBeLessThan(252);

  await pauseLayoutAt(page, 1);
  expect(await frame.boundingBox()).toMatchObject({ width: 360, height: 96 });
  expect(await geometry(page, 'motion-frame', ...ids)).toEqual([
    [28, 28, 120, 40],
    [36, 36, 40, 24],
    [252, 38, 80, 20],
  ]);
});

test('direction and Hug content updates retarget from the visible in-flight geometry', async ({
  page,
  colorScheme,
}) => {
  await openMotionStory(page, colorScheme);
  const frame = page.getByTestId('motion-frame');
  const changeLayout = page.getByRole('button', { name: 'Change layout' });
  await changeLayout.click();
  await expect.poll(() => activeLayoutMotion(page)).toBeGreaterThan(0);
  await pauseLayoutAt(page, 0.25);
  const previous = await frame.boundingBox();
  const [previousItem] = await geometry(page, 'motion-frame', 'motion-last');

  await page.getByRole('button', { name: 'Change direction' }).click();
  await expect(frame).toHaveAttribute('data-pk-al-flow', 'vertical');
  await pauseLayoutAt(page, 0);
  const retarget = await frame.boundingBox();
  const [retargetItem] = await geometry(page, 'motion-frame', 'motion-last');
  expect(retarget?.width).toBeCloseTo(previous!.width, 0);
  expect(retarget?.height).toBeCloseTo(previous!.height, 0);
  expect(retargetItem[0]).toBeCloseTo(previousItem[0], 0);
  expect(retargetItem[1]).toBeCloseTo(previousItem[1], 0);
  await pauseLayoutAt(page, 0.5);
  const [moving] = await geometry(page, 'motion-frame', 'motion-last');
  expect(moving[0]).toBeLessThan(retargetItem[0]);
  expect(moving[0]).toBeGreaterThan(28);
  expect(moving[1]).toBeGreaterThan(retargetItem[1]);
  expect(moving[1]).toBeLessThan(68);
  await pauseLayoutAt(page, 1);
  expect(await frame.boundingBox()).toMatchObject({ width: 360, height: 116 });

  await page.getByRole('button', { name: 'Change content' }).click();
  await expect.poll(() => activeLayoutMotion(page)).toBeGreaterThan(0);
  await pauseLayoutAt(page, 0.25);
  const expanded = await frame.boundingBox();
  expect(expanded!.height).toBeGreaterThan(116);
  expect(expanded!.height).toBeLessThan(148);
  await pauseLayoutAt(page, 1);
  expect(await frame.boundingBox()).toMatchObject({ width: 360, height: 148 });
  expect((await geometry(page, 'motion-frame', 'motion-last'))[0]).toEqual([28, 100, 80, 20]);
});

test('withoutanimation and the live reduced-motion setting settle frame and child geometry immediately', async ({
  page,
  colorScheme,
}) => {
  await openMotionStory(page, colorScheme);
  const frame = page.getByTestId('motion-frame');
  const change = page.getByRole('button', { name: 'Change layout' });
  const disable = page.getByRole('button', { name: 'Disable layout motion' });
  await change.click();
  await expect.poll(() => activeLayoutMotion(page)).toBeGreaterThan(0);
  await pauseLayoutAt(page, 0.25);

  await disable.click();
  await expect(disable).toHaveAttribute('aria-pressed', 'true');
  expect(await activeLayoutMotion(page)).toBe(0);
  expect(await frame.boundingBox()).toMatchObject({ width: 360, height: 96 });
  await change.click();
  expect(await frame.boundingBox()).toMatchObject({ width: 300, height: 72 });
  expect(await activeLayoutMotion(page)).toBe(0);

  await disable.click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await change.click();
  expect(await frame.boundingBox()).toMatchObject({ width: 240, height: 64 });
  expect(await activeLayoutMotion(page)).toBe(0);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(frame).not.toHaveAttribute('data-pk-al-no-motion');
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
  await change.click();
  await expect.poll(() => activeLayoutMotion(page)).toBeGreaterThan(0);
});

test('clip content eases the visible overflow in both directions', async ({
  page,
  colorScheme,
}) => {
  await openMotionStory(page, colorScheme);
  const frame = page.getByTestId('motion-frame');
  const clip = page.getByRole('button', { name: 'Clip content', exact: true });
  const outsideLayer = () =>
    frame.evaluate((element) => {
      const { right, top } = element.getBoundingClientRect();
      return [6, 60].map((outside) =>
        document
          .elementFromPoint(right + outside, top + 18)
          ?.matches('[data-testid="motion-overflow"]'),
      );
    });
  const setProgress = async (fraction: number) => {
    await frame.evaluate((element, fraction) => {
      const animation = element.getAnimations().find(({ id }) => id === 'polyui-autolayout-clip');
      if (!animation) throw new Error('Expected a moving clip mask');
      animation.pause();
      animation.currentTime = fraction * Number(animation.effect!.getComputedTiming().duration);
    }, fraction);
  };

  expect(await outsideLayer()).toEqual([true, true]);
  await clip.click();
  await expect(frame).toHaveAttribute('data-pk-al-animating-clip', '');
  await setProgress(0.22);
  expect(await outsideLayer()).toEqual([true, false]);
  await setProgress(1);
  expect(await outsideLayer()).toEqual([false, false]);

  // Reverse the clip before it has left the active effect, preserving the current mask.
  await clip.click();
  await setProgress(0);
  expect(await outsideLayer()).toEqual([false, false]);
  await setProgress(0.15);
  expect(await outsideLayer()).toEqual([true, false]);
  await frame.evaluate((element) => {
    element
      .getAnimations()
      .find(({ id }) => id === 'polyui-autolayout-clip')
      ?.play();
  });
  await expect(frame).not.toHaveAttribute('data-pk-al-animating-clip');
  expect(await outsideLayer()).toEqual([true, true]);
});
