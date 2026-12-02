import { test, expect, type Page } from '@playwright/test';

async function openStory(page: Page, id: string, theme: string | null | undefined) {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${theme ?? 'light'}`);
  await expect(page.locator('#storybook-root > *').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

test('search exposes one clear button and dismisses only after focus leaves the results scope', async ({
  page,
  colorScheme,
}) => {
  await openStory(page, 'navigation-shell-navigation--header-navbar', colorScheme);
  const input = page.getByRole('searchbox', { name: 'Search markets' });
  const panel = page.getByRole('region', { name: 'Search results' });
  const clear = page.getByRole('button', { name: 'Clear search', exact: true });
  await input.fill('Bitcoin');
  await expect(panel).toBeVisible();
  await expect(input).toHaveCSS('appearance', 'textfield');
  await expect(clear).toHaveCount(1);
  await clear.click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('');
  await expect(clear).toHaveCount(0);
  await expect(panel).toBeVisible();

  await input.fill('Bitcoin');
  await panel.getByRole('button', { name: 'Crypto', exact: true }).focus();
  await expect(panel).toBeVisible();
  await page.getByRole('button', { name: 'Log In' }).focus();
  await expect(panel).toHaveCount(0);

  await input.focus();
  await panel.getByRole('button', { name: /Bitcoin Up or Down/ }).click();
  await expect(panel).toHaveCount(0);
});

test('input focus paints the semantic stroke and stepper keeps an editable and rolling value', async ({
  page,
  colorScheme,
}) => {
  await openStory(page, 'controls-all-controls--text-and-numeric-inputs', colorScheme);
  for (const [label, color] of [
    ['Email Address', '--pk-color-brand-500'],
    ['Order Size Limit', '--pk-color-red-500'],
    ['Strategy Note', '--pk-color-brand-500'],
  ]) {
    const input = page.getByRole('textbox', { name: new RegExp(label) });
    await input.focus();
    expect(
      await input.evaluate((element, token) => {
        const surface = element.closest('.pk-input-shell')!;
        const outline = surface.querySelector('.pk-squircle__border-svg path')!;
        const probe = document.createElement('span');
        probe.style.color = `var(${token})`;
        surface.append(probe);
        const expected = getComputedStyle(probe).color;
        probe.remove();
        return getComputedStyle(outline).stroke === expected;
      }, color),
    ).toBe(true);
  }

  const stepper = page
    .locator('.pk-stepper')
    .filter({ has: page.getByRole('textbox', { name: 'Limit price' }) });
  const value = stepper.getByRole('textbox');
  const readout = stepper.locator('.pk-stepper__readout');
  await stepper.getByRole('button', { name: 'Increase' }).click();
  await expect(value).toHaveValue('65');
  await expect(readout).toHaveCSS('visibility', 'visible');
  await expect(readout.locator('.pk-number-flow')).toHaveCount(1);
  await value.fill('70');
  await expect(value).toHaveValue('70');
  await expect(readout).toHaveCSS('visibility', 'hidden');
  await value.press('ArrowUp');
  await expect(value).toHaveValue('71');
  await expect(readout).toHaveCSS('visibility', 'visible');
});

test('capsule indicator retains its contour and the switch has a border in either state', async ({
  page,
  colorScheme,
}) => {
  await openStory(page, 'primitives-all-primitives--capsules-and-progress', colorScheme);
  const group = page.getByRole('group', { name: 'Filter options' });
  const chrome = group.locator('.pk-capsule-bar__chrome');
  const original = await chrome.elementHandle();
  const size = await chrome.boundingBox();
  await group.getByRole('button', { name: /^Politics/ }).click();
  const travel = group.locator('.pk-capsule-bar__travel');
  expect(
    await travel.evaluate((element) => getComputedStyle(element).transitionTimingFunction),
  ).toContain('linear(');
  expect(await original?.evaluate((element) => element.isConnected)).toBe(true);
  await expect.poll(async () => (await chrome.boundingBox())?.height).toBe(size?.height);

  await openStory(page, 'controls-all-controls--selection-controls', colorScheme);
  const toggle = page.getByRole('switch');
  const track = page.locator('.pk-switch-track');
  const paintedBorder = () =>
    track.evaluate(
      (element) =>
        getComputedStyle(element.querySelector('.pk-squircle__shell')!, '::after').boxShadow,
    );
  await expect(toggle).toBeChecked();
  const checkedBorder = await paintedBorder();
  expect(checkedBorder).toContain('inset');
  expect(checkedBorder).toContain('1px');
  await toggle.uncheck();
  await expect(toggle).not.toBeChecked();
  expect(await paintedBorder()).toContain('inset');
  expect(await paintedBorder()).not.toBe(checkedBorder);
});

test('accordion fades the moving edge and the entire sidebar row controls expansion', async ({
  page,
  colorScheme,
}) => {
  await page.addInitScript(() => {
    document.addEventListener(
      'transitionrun',
      (event) => {
        if (
          !(event.target instanceof HTMLElement) ||
          !event.target.matches('.pk-accordion__panel[data-open="true"]')
        )
          return;
        for (const animation of event.target.getAnimations()) {
          animation.pause();
          animation.currentTime = 45;
        }
      },
      true,
    );
  });
  await openStory(page, 'controls-all-controls--accordions-and-timelines', colorScheme);
  const trigger = page.getByRole('button', { name: 'Timeline & Payout' });
  const panel = page
    .locator('.pk-accordion__item')
    .filter({ has: trigger })
    .locator('.pk-accordion__panel');
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect
    .poll(() =>
      panel.evaluate((element) =>
        element.getAnimations().some((animation) => animation.playState === 'paused'),
      ),
    )
    .toBe(true);
  const reveal = await panel.evaluate((element) => {
    const style = getComputedStyle(element);
    const progress = parseFloat(style.getPropertyValue('--pk-accordion-reveal'));
    const blockSize = element.getBoundingClientRect().height;
    const target = parseFloat(style.getPropertyValue('--pk-accordion-panel-height'));
    const mask = style.maskImage;
    element.getAnimations().forEach((animation) => animation.finish());
    return { mask, settledMask: getComputedStyle(element).maskImage, progress, blockSize, target };
  });
  expect(reveal.mask).toContain('linear-gradient');
  expect(reveal.mask).not.toBe(reveal.settledMask);
  expect(reveal.progress).toBeGreaterThan(0);
  expect(reveal.progress).toBeLessThan(1);
  expect(reveal.blockSize).toBeGreaterThan(0);
  expect(reveal.blockSize).toBeLessThan(reveal.target);

  await openStory(page, 'navigation-shell-navigation--sidebar-and-breadcrumb', colorScheme);
  const sidebar = page.getByRole('navigation', { name: 'Category sidebar' });
  const parent = sidebar.getByRole('button', { name: 'Crypto', exact: true });
  await expect(parent).toHaveAttribute('aria-expanded', 'false');
  await parent.getByText('Crypto', { exact: true }).click();
  await expect(parent).toHaveAttribute('aria-expanded', 'true');
  await expect(sidebar.getByRole('button', { name: 'Bitcoin 5m' })).toBeVisible();
  await parent.press('Enter');
  await expect(parent).toHaveAttribute('aria-expanded', 'false');
  await expect(sidebar.getByRole('button', { name: 'Bitcoin 5m' })).toHaveCount(0);
});

test('tooltip follows its theme and interactive token slots have equal positive gaps', async ({
  page,
  colorScheme,
}) => {
  await openStory(
    page,
    'overlays-feedback-modals-popovers-status--popovers-and-search',
    colorScheme,
  );
  await page.getByRole('button', { name: 'Probability help' }).focus();
  const tip = page.getByRole('tooltip');
  const palette = await tip.evaluate((element, isDark) => {
    const resolve = (variable: string) => {
      const probe = document.createElement('span');
      element.append(probe);
      probe.style.color = `var(${variable})`;
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    };
    return {
      background: getComputedStyle(element.querySelector('.pk-squircle__clip')!).backgroundColor,
      foreground: getComputedStyle(element.querySelector('.pk-tooltip__label')!).color,
      expectedBackground: resolve(isDark ? '--pk-color-elevated' : '--pk-color-inverted'),
      expectedForeground: resolve(
        isDark ? '--pk-color-content-primary-solid' : '--pk-color-content-inverted-solid',
      ),
    };
  }, colorScheme === 'dark');
  expect(palette.background).toBe(palette.expectedBackground);
  expect(palette.foreground).toBe(palette.expectedForeground);
  expect(palette.background).not.toBe(palette.foreground);

  await openStory(
    page,
    'playgrounds-docs-badge-counterlabel-token--dynamic-tokens-and-counters',
    colorScheme,
  );
  const action = page.locator('.pk-token__action').first();
  const [first, second] = await action.evaluate((element) => {
    const [icon, text, count] = Array.from(element.children, (child) =>
      child.getBoundingClientRect(),
    );
    return [text.left - icon.right, count.left - text.right];
  });
  expect(first).toBeGreaterThan(0);
  expect(first).toBeCloseTo(second, 0);
});

test('table row and value updates preserve scroll geometry while wide tables still scroll', async ({
  page,
  colorScheme,
}) => {
  await page.addInitScript(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (keyframes, options) {
      const animation = animate.call(this, keyframes, options);
      if (this.matches('.pk-table tbody tr')) animation.pause();
      return animation;
    };
  });
  await openStory(
    page,
    'playgrounds-docs-datatable-mobilebottomnav--data-table-playground',
    colorScheme,
  );
  const table = page.getByRole('table', { name: 'Interactive Playground Table' });
  const region = page.getByRole('region', { name: 'Interactive Playground Table' });
  const scrollGeometry = () =>
    region.evaluate((element) => ({
      x: element.scrollWidth - element.clientWidth,
      y: element.scrollHeight - element.clientHeight,
    }));
  expect(await scrollGeometry()).toEqual({ x: 0, y: 0 });
  await page.getByText('Closing Soon', { exact: true }).click();
  await expect
    .poll(() =>
      table.evaluate((element) =>
        element
          .getAnimations({ subtree: true })
          .some((animation) => animation.playState === 'paused'),
      ),
    )
    .toBe(true);
  expect(await scrollGeometry()).toEqual({ x: 0, y: 0 });
  await page.getByRole('button', { name: /Live Price Update/ }).click();
  expect(await scrollGeometry()).toEqual({ x: 0, y: 0 });
  await table.evaluate((element) => {
    element.style.minInlineSize = '1800px';
  });
  expect((await scrollGeometry()).x).toBeGreaterThan(0);
  expect(
    await region.evaluate((element) => {
      element.scrollLeft = 50;
      return element.scrollLeft;
    }),
  ).toBe(50);
});

test('avatar uses 60 percent continuous corners and Secondary depth matches its outline', async ({
  page,
  colorScheme,
}) => {
  await openStory(page, 'primitives-all-primitives--avatars-and-stacks', colorScheme);
  await expect(page.locator('.pk-avatar[data-shape="smooth"]').first()).toHaveAttribute(
    'data-pk-squircle',
    '60',
  );
  await expect(page.locator('.pk-avatar[data-shape="round"]').first()).toHaveAttribute(
    'data-pk-squircle',
    '0',
  );

  await openStory(page, 'primitives-all-primitives--buttons-and-icon-buttons', colorScheme);
  const button = page.locator('.pk-btn--secondary.pk-btn--depth').first();
  const colors = await button.evaluate((element) => ({
    depth: getComputedStyle(element.querySelector('.pk-squircle__depth-plate')!).backgroundColor,
    outline: getComputedStyle(
      element.querySelector('.pk-squircle__face-cap > .pk-squircle__border-svg path')!,
    ).stroke,
  }));
  expect(colors.depth).toBe(colors.outline);
});
