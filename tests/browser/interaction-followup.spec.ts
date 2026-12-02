import { expect, test, type Locator, type Page } from '@playwright/test';

async function openStory(page: Page, id: string, theme: string | null | undefined) {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${theme ?? 'light'}`);
  await expect(page.locator('#storybook-root > *').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

async function holdMotion(page: Page, ids: string[]) {
  await page.addInitScript((names) => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (keyframes, options) {
      const animation = animate.call(this, keyframes, options);
      if (names.includes(animation.id)) {
        queueMicrotask(() => {
          if (animation.playState === 'idle') return;
          animation.pause();
          animation.currentTime = 0;
        });
      }
      return animation;
    };
  }, ids);
}

async function sampleMotion(
  layer: Locator,
  id: string,
  fractions: number[],
  property: 'scale' | 'translate',
) {
  return layer.evaluate(
    (element, { id, fractions, property }) => {
      const animation = element.getAnimations().find((effect) => effect.id === id);
      if (!animation) throw new Error(`Missing motion ${id}`);
      const duration = Number(animation.effect!.getComputedTiming().duration);
      return fractions.map((fraction) => {
        animation.currentTime = duration * fraction;
        const computed = getComputedStyle(element)[property];
        const parts =
          computed === 'none' ? [] : computed.split(' ').map((value) => parseFloat(value));
        return property === 'scale' ? [parts[0] ?? 1, parts[1] ?? parts[0] ?? 1] : [parts[0] ?? 0];
      });
    },
    { id, fractions, property },
  );
}

const squish = 'polyui-selection-squish';

test('capsule and YES/NO selection compress in the middle and recover on the same layer', async ({
  page,
  colorScheme,
}) => {
  await holdMotion(page, [squish]);
  await openStory(page, 'primitives-all-primitives--capsules-and-progress', colorScheme);
  const group = page.getByRole('group', { name: 'Filter options' });
  const chrome = group.locator('.pk-capsule-bar__chrome');
  const original = await chrome.elementHandle();
  await group.getByRole('button', { name: /^Politics/ }).click();
  const [, , peak] = await sampleMotion(chrome, squish, [0, 0.12, 0.3], 'scale');
  expect(peak[1]).toBeLessThan(0.9);
  expect(peak[0]).toBeGreaterThan(1);
  await group.getByRole('button', { name: /^Crypto/ }).click();
  const [retarget, early, middle, late, settled] = await sampleMotion(
    chrome,
    squish,
    [0, 0.12, 0.3, 0.58, 1],
    'scale',
  );
  expect(retarget[1]).toBeCloseTo(peak[1], 3);
  expect(early[1]).toBeCloseTo(peak[1], 2);
  expect(middle[1]).toBeLessThan(late[1]);
  expect(late[1]).toBeLessThan(1);
  expect(settled).toEqual([1, 1]);
  expect(await original?.evaluate((element) => element.isConnected)).toBe(true);

  await openStory(
    page,
    'playgrounds-docs-capsulepill-capsulefilterbar--controlled-filter',
    colorScheme,
  );
  const standalone = page.getByRole('button', { name: 'Watchlist' });
  await standalone.click();
  await expect(standalone).toHaveAttribute('aria-pressed', 'true');
  const [compressed, recovered] = await sampleMotion(standalone, squish, [0.3, 1], 'scale');
  expect(compressed[1]).toBeLessThan(0.9);
  expect(recovered).toEqual([1, 1]);

  await openStory(page, 'playgrounds-docs-live-market--streaming-quote', colorScheme);
  const yes = page.getByRole('button', { name: /^Yes/ });
  const no = page.getByRole('button', { name: /^No/ });
  await no.click();
  await expect(yes).toHaveAttribute('aria-pressed', 'false');
  await expect(no).toHaveAttribute('aria-pressed', 'true');
  for (const outcome of [yes, no]) {
    const [start, press, rebound, finish] = await sampleMotion(
      outcome,
      squish,
      [0, 0.3, 0.62, 1],
      'scale',
    );
    expect(start).toEqual([1, 1]);
    expect(press[1]).toBeLessThan(0.9);
    expect(press[1]).toBeLessThan(rebound[1]);
    expect(rebound[1]).toBeLessThan(1);
    expect(finish).toEqual([1, 1]);
  }
});

test('zero currency has no selection or focus border and deletion shakes without changing value', async ({
  page,
  colorScheme,
}) => {
  await holdMotion(page, ['polyui-currency-zero']);
  await openStory(page, 'trading-cards-tickets-chat--trade-tickets-and-chat', colorScheme);
  const currency = page.locator('.pk-currency').first();
  const input = currency.getByRole('textbox', { name: 'Amount' });
  const readout = currency.locator('.pk-currency__readout');
  await input.dblclick();
  await expect(input).toBeFocused();
  await input.press('ControlOrMeta+a');
  expect(
    await input.evaluate((element: HTMLInputElement) => [
      element.selectionStart,
      element.selectionEnd,
    ]),
  ).toEqual([1, 1]);
  await expect(currency).toHaveCSS('outline-style', 'none');
  await expect(input).toHaveCSS('outline-style', 'none');
  await expect(readout).toBeHidden();

  await input.press('Backspace');
  await expect(input).toHaveValue('0');
  const offsets = await sampleMotion(
    currency,
    'polyui-currency-zero',
    [0, 0.25, 0.5, 1],
    'translate',
  );
  expect(offsets[1][0]).toBeLessThan(0);
  expect(offsets[2][0]).toBeGreaterThan(0);
  expect(offsets[3][0]).toBe(0);
  await input.press('Delete');
  await expect(input).toHaveValue('0');

  await input.pressSequentially('12.50');
  await expect(input).toHaveValue('12.50');
  await expect(readout.locator('.pk-number-flow')).toHaveCount(1);
  await input.blur();
  await expect(readout).toBeVisible();
  const unfocusedBounds = await input.boundingBox();
  const unfocusedCaret = await input.evaluate((element) => getComputedStyle(element).caretColor);
  await input.focus();
  await expect(readout).toBeHidden();
  expect(await input.boundingBox()).toEqual(unfocusedBounds);
  expect(await input.evaluate((element) => getComputedStyle(element).caretColor)).not.toBe(
    unfocusedCaret,
  );
  expect(await input.evaluate((element) => element.getAnimations().length)).toBe(0);

  await input.evaluate((element: HTMLInputElement) => element.setSelectionRange(1, 4));
  expect(
    await input.evaluate((element: HTMLInputElement) =>
      element.value.slice(element.selectionStart!, element.selectionEnd!),
    ),
  ).toBe('2.5');
  await input.press('Backspace');
  await expect(input).toHaveValue('10');
  await input.press('ControlOrMeta+a');
  await input.press('Backspace');
  await expect(input).toHaveValue('0');
  await expect(readout).toBeHidden();
});

test('Preferences slides to Theme and reverses back with keyboard focus restored', async ({
  page,
  colorScheme,
}) => {
  await holdMotion(page, ['polyui-menu-slide-in', 'polyui-menu-slide-out']);
  await openStory(page, 'controls-all-controls--menus-and-tabs', colorScheme);
  await page.getByRole('button', { name: 'Preferences' }).click();
  const menu = page.getByRole('menu');
  await menu.getByRole('menuitem', { name: 'Theme', exact: true }).click();
  await expect(menu.getByRole('menuitemradio', { name: 'Light' })).toBeAttached();
  const current = menu.locator('.pk-dropdown-page:not(.pk-dropdown-page--outgoing)');
  const outgoing = menu.locator('.pk-dropdown-page--outgoing');
  const [start, moving] = await sampleMotion(
    current,
    'polyui-menu-slide-in',
    [0, 0.25],
    'translate',
  );
  const [, departing] = await sampleMotion(
    outgoing,
    'polyui-menu-slide-out',
    [0, 0.25],
    'translate',
  );
  expect(start[0]).toBeGreaterThan(0);
  expect(moving[0]).toBeGreaterThan(0);
  expect(moving[0]).toBeLessThan(start[0]);
  expect(departing[0]).toBeLessThan(0);
  await expect(outgoing).toHaveAttribute('inert', '');
  await current.evaluate((element) =>
    element
      .getAnimations()
      .find((animation) => animation.id === 'polyui-menu-slide-in')
      ?.finish(),
  );
  await expect(outgoing).toHaveCount(0);

  await menu.getByRole('menuitem', { name: 'Back from Theme' }).press('ArrowLeft');
  const [reverseStart, reverseMoving] = await sampleMotion(
    current,
    'polyui-menu-slide-in',
    [0, 0.25],
    'translate',
  );
  expect(reverseStart[0]).toBeLessThan(reverseMoving[0]);
  expect(reverseMoving[0]).toBeLessThan(0);
  await expect(current.getByRole('menuitem', { name: 'Theme', exact: true })).toBeFocused();
});

test('Trade estimate Popover escapes the ticket clip and dismisses outside or with Escape', async ({
  page,
  colorScheme,
}) => {
  await openStory(page, 'trading-cards-tickets-chat--odds-estimate-popover', colorScheme);
  const trigger = page.getByRole('button', { name: 'Odds 35%', exact: true });
  const panel = page.getByRole('region', { name: 'Trade estimate' });
  await trigger.click();
  await expect(panel.getByText('Est. fees')).toBeVisible();
  expect(
    await panel.evaluate((element) =>
      element.parentElement?.classList.contains('pk-floating-portal-root'),
    ),
  ).toBe(true);
  await panel.getByText('Est. fees').click();
  await expect(panel).toBeVisible();
  await page.getByRole('heading', { name: 'Trade estimate' }).click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).toHaveCount(0);
  await trigger.click();
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('mixed ActionList keeps command visuals flush right and permits several selected filters', async ({
  page,
  colorScheme,
}) => {
  await openStory(
    page,
    'playgrounds-docs-actionmenu-select--primer-action-menu-and-unified-menus',
    colorScheme,
  );
  const trigger = page.getByRole('button', { name: /Sort: Newest/ });
  await trigger.click();
  const menu = page.getByRole('menu', { name: 'Actions' });
  const copy = menu.getByRole('menuitem', { name: /Copy View URL/ });
  await expect(copy.locator('.pk-menu-item__check-slot')).toHaveCount(0);
  const rightAligned = await copy.evaluate((element) => {
    const face = element.querySelector('.pk-menu-item__clip')!;
    const visual = face.querySelector('.pk-menu-item__trailing-visual')!;
    return (
      Math.abs(
        face.getBoundingClientRect().right -
          visual.getBoundingClientRect().right -
          parseFloat(getComputedStyle(face).paddingRight),
      ) < 1
    );
  });
  expect(rightAligned).toBe(true);

  const live = menu.getByRole('menuitemcheckbox', { name: 'Live markets' });
  const closing = menu.getByRole('menuitemcheckbox', { name: 'Closing soon' });
  await live.click();
  await closing.click();
  await expect(live).toHaveAttribute('aria-checked', 'true');
  await expect(closing).toHaveAttribute('aria-checked', 'true');
  await expect(menu.getByRole('menuitemradio', { name: 'Newest' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await menu.getByRole('menuitem', { name: /Reset Filters/ }).click();
  await expect(menu).toHaveCount(0);
  await trigger.click();
  await expect(live).toHaveAttribute('aria-checked', 'false');
  await expect(closing).toHaveAttribute('aria-checked', 'false');
});

test('generic Settings View composes text fields, selection buttons, subtitles, switches and a drawer', async ({
  page,
  colorScheme,
}) => {
  await page.setViewportSize({ width: 390, height: 820 });
  await openStory(page, 'playgrounds-docs-hero-and-settings--account-settings', colorScheme);
  await expect(page.getByRole('heading', { name: 'Account settings' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Trading display' })).toBeVisible();
  const name = page.getByRole('textbox', { name: 'Display name' });
  await name.fill('Updated display name');
  await expect(name).toHaveValue('Updated display name');
  const odds = page.getByRole('button', { name: 'Odds format', exact: true });
  await odds.click();
  await page.getByRole('option', { name: 'Decimal' }).click();
  await expect(odds).toContainText('Decimal');
  const preview = page.getByRole('switch', { name: 'Order previews' });
  await preview.click();
  await expect(preview).toHaveAttribute('aria-checked', 'false');

  const notifications = page.getByRole('button', { name: 'Notifications', exact: true });
  await notifications.click();
  const drawer = page.getByRole('dialog', { name: 'Notification settings' });
  await expect(drawer).toBeVisible();
  const updates = drawer.getByRole('switch', { name: 'Order updates' });
  await updates.click();
  await expect(updates).toHaveAttribute('aria-checked', 'true');
  await drawer.getByRole('button', { name: 'Close drawer' }).click();
  await expect(drawer).toBeHidden();
  await expect(notifications).toBeFocused();
});

test('market card actions do not distort their button faces on selection', async ({
  page,
  colorScheme,
}) => {
  await holdMotion(page, [squish]);
  await openStory(page, 'primitives-all-primitives--outcomes-and-chips', colorScheme);
  const card = page.locator('.pk-fnd-card').filter({ hasText: 'Binary & Neutral Card Actions' });
  const actions = card.locator('.pk-story-row').first().getByRole('button');
  for (const index of [1, 2, 3, 0]) {
    await actions.nth(index).click();
    await expect(actions.nth(index)).toHaveAttribute('aria-pressed', 'true');
    expect(
      await actions.evaluateAll(
        (buttons, id) =>
          buttons.some((button) => button.getAnimations().some((motion) => motion.id === id)),
        squish,
      ),
    ).toBe(false);
  }
});

test('underline navigation slides both ways and preserves the outgoing panel as an inert layer', async ({
  page,
  colorScheme,
}) => {
  const enter = 'polyui-underline-panel-enter';
  const leave = 'polyui-underline-panel-leave';
  await holdMotion(page, [enter, leave]);
  await openStory(page, 'navigation-shell-navigation--header-navbar', colorScheme);
  const tabs = page.getByRole('tablist', { name: 'Categories' });
  const politics = tabs.getByRole('tab', { name: 'Politics' });
  const crypto = tabs.getByRole('tab', { name: 'Crypto' });
  const outgoing = page.locator('[role="tabpanel"][data-leaving]');
  await expect(page.getByRole('tabpanel', { name: 'Politics' })).toBeVisible();
  await politics.focus();
  await politics.press('ArrowRight');

  await expect(crypto).toBeFocused();
  const cryptoPanel = page.getByRole('tabpanel', { name: 'Crypto' });
  await expect(cryptoPanel).toBeAttached();
  const [start, middle, end] = await sampleMotion(cryptoPanel, enter, [0, 0.4, 0.99], 'translate');
  expect(start[0]).toBeGreaterThan(middle[0]);
  expect(middle[0]).toBeGreaterThan(end[0]);
  expect(end[0]).toBeLessThan(1);
  expect(await outgoing.evaluate((panel: HTMLElement) => panel.inert)).toBe(true);
  const [exit] = await sampleMotion(outgoing, leave, [0.65], 'translate');
  expect(exit[0]).toBeLessThan(0);
  await cryptoPanel.evaluate((panel, id) => {
    panel
      .getAnimations()
      .find((animation) => animation.id === id)!
      .finish();
  }, enter);
  await expect(outgoing).toHaveCount(0);

  await politics.click();
  const politicsPanel = page.getByRole('tabpanel', { name: 'Politics' });
  const [back] = await sampleMotion(politicsPanel, enter, [0], 'translate');
  expect(back[0]).toBeLessThan(0);
  await expect(politics).toHaveAttribute('aria-selected', 'true');
});

test('OrderBook uses a column table and selects a price for the active side at narrow width', async ({
  page,
  colorScheme,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openStory(page, 'data-tables-order-book--order-book-example', colorScheme);
  const yesTable = page.getByRole('table', { name: 'Order book · Trade Yes' });
  await expect(yesTable.getByRole('columnheader', { name: 'Shares' })).toBeVisible();
  await expect(yesTable.getByText('Spread: 1¢')).toBeVisible();
  await yesTable.getByRole('button', { name: 'Ask 38¢' }).press('Enter');
  await expect(page.getByRole('status')).toHaveText('Selected YES at 38¢');
  await page.getByRole('tab', { name: 'Trade No' }).click();
  const noTable = page.getByRole('table', { name: 'Order book · Trade No' });
  await noTable.getByRole('button', { name: 'Ask 62¢' }).click();
  await expect(page.getByRole('status')).toHaveText('Selected NO at 62¢');
  await expect(page.getByRole('tab', { name: 'Graph' })).toHaveCount(0);
});
