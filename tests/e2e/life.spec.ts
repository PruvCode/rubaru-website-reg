import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { idle, open, state } from './helpers';

async function moved(page: import('@playwright/test').Page, x = 1200, y = 500) {
  await page.mouse.move(x, y);
  await expect(page.locator('html')).toHaveAttribute('data-pointer', 'on');
  await page.waitForTimeout(280);
}

test('cursor gives the held world depth without advancing the story', async ({ page }) => {
  await open(page, 0, true);
  const far = page.locator('.rb-world:not([hidden]) > [data-l="far"]');
  const original = await far.evaluate((e) => (e as HTMLElement).style.transform);
  await moved(page);
  await expect(page.locator('html')).toHaveAttribute('data-story-pointer', 'on');
  expect(await far.evaluate((e) => getComputedStyle(e).translate)).not.toBe('none');
  expect(await far.evaluate((e) => (e as HTMLElement).style.transform)).toBe(original);
  await page.waitForTimeout(700);
  expect((await state(page)).index).toBe(0);
  expect((await state(page)).phase).toBe('IDLE');
});

test('cursor resets during transitions and never queues narrative input', async ({ page }) => {
  await open(page, 0, true);
  await moved(page);
  // Keep the burst in one browser task; slow protocol replies can outlast the transition.
  const during = await page.evaluate(() => {
    const home = document.getElementById('home') as any;
    const vp = document.querySelector('.rb-vp')!;
    const down = () =>
      document.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowDown',
          bubbles: true,
          cancelable: true,
        }),
      );
    down();
    const phase = home.__rubaru.state();
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        clientX: 1000,
        clientY: 550,
        pointerType: 'mouse',
        bubbles: true,
      }),
    );
    vp.dispatchEvent(new WheelEvent('wheel', { deltaY: 150, bubbles: true, cancelable: true }));
    down();
    return phase;
  });
  expect(during).toBe('TRANSITIONING');
  await expect(page.locator('html')).not.toHaveAttribute('data-story-pointer', 'on');
  const layer = page.locator('.rb-world:not([hidden]) > [data-l="far"]');
  expect(await layer.evaluate((e) => getComputedStyle(e).translate)).toBe('none');
  await idle(page);
  await page.waitForTimeout(700);
  expect((await state(page)).index).toBe(1);
});

test('cards, controls and character gaze react to the real pointer and remain clickable', async ({
  page,
}) => {
  await page.goto('/events/');
  const card = page.locator('.rb-ecard').first();
  const box = (await card.boundingBox())!;
  await moved(page, box.x + box.width * 0.8, box.y + box.height * 0.4);
  await expect(card).toHaveAttribute('data-cursor', 'on');
  expect(await card.evaluate((e) => getComputedStyle(e).rotate)).not.toBe('none');
  const face = card.locator('[data-face]').first();
  expect(await face.evaluate((e) => getComputedStyle(e).translate)).not.toBe('none');
  const register = card.getByRole('link', { name: 'Register now', exact: true });
  await register.hover();
  await expect(register).toHaveAttribute('data-cursor', 'on');
  await register.click();
  await expect(page).toHaveURL(/freshers-party\/register\/$/);
  await expect(page.getByRole('heading', { name: 'FIRST YEAR REGISTRATION' })).toBeVisible();
});

test('pause propagates from events to home and registration, and resume restores feedback', async ({
  page,
}) => {
  await page.goto('/events/');
  await page.getByRole('button', { name: 'Reduce motion', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await page.goto('/');
  await page.waitForFunction(() => !!(document.getElementById('home') as any).__rubaru);
  expect(
    await page.evaluate(() => (document.getElementById('home') as any).__rubaru.reduced()),
  ).toBe(true);
  await page.goto('/events/freshers-party/register/');
  await expect(
    page.locator('.rb-footer').getByRole('button', { name: 'Motion on', exact: true }),
  ).toBeVisible();
  await page.locator('.rb-footer').getByRole('button', { name: 'Motion on', exact: true }).click();
  await moved(page);
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'on');
});

test('changing OS reduced motion clears pointer feedback immediately', async ({ page }) => {
  await page.goto('/events/freshers-party/');
  await moved(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).not.toHaveAttribute('data-pointer', 'on');
  await page.mouse.move(1100, 550);
  await expect(page.locator('html')).not.toHaveAttribute('data-pointer', 'on');
  expect(
    await page
      .locator('.rb-evp-art [data-face]')
      .first()
      .evaluate((e) => getComputedStyle(e).translate),
  ).toBe('none');
  await expect(page.locator('.rb-cursor-pixels')).toBeHidden();
});

test('keyboard focus gets feedback and clears magnetic cursor movement', async ({ page }) => {
  await page.goto('/events/');
  await moved(page, 470, 560);
  await page.keyboard.press('Tab');
  await expect(page.locator('html')).not.toHaveAttribute('data-pointer', 'on');
  await page
    .locator('.rb-ecard')
    .first()
    .getByRole('link', { name: 'Register now', exact: true })
    .focus();
  expect(
    await page
      .locator('.rb-ecard-px')
      .first()
      .evaluate((e) => getComputedStyle(e).opacity),
  ).toBe('1');
  await Promise.all([
    page.waitForURL(/freshers-party\/register/, { waitUntil: 'domcontentloaded', timeout: 30000 }),
    page.keyboard.press('Enter'),
  ]);
  await expect(page.getByRole('heading', { name: 'FIRST YEAR REGISTRATION' })).toBeVisible();
});

test('leaving the window clears the cursor and scenery offset', async ({ page }) => {
  await open(page, 0, true);
  await moved(page);
  await page.evaluate(() => document.dispatchEvent(new PointerEvent('pointerleave')));
  await expect(page.locator('html')).not.toHaveAttribute('data-pointer', 'on');
  await expect(page.locator('.rb-cursor-pixels')).toBeHidden();
  expect(
    await page
      .locator('.rb-world:not([hidden]) > [data-l="far"]')
      .evaluate((e) => getComputedStyle(e).translate),
  ).toBe('none');
});

for (const route of ['/', '/events/'])
  test(
    'native mobile menu traps focus, ignores story keys and restores focus ' + route,
    async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      if (route === '/') await open(page);
      else await page.goto(route);
      const trigger = page.getByRole('button', { name: 'Menu', exact: true });
      await trigger.click();
      const menu = page.getByRole('dialog', { name: 'Navigation' });
      await expect(menu).toBeVisible();
      expect(await menu.evaluate((e) => e.scrollWidth)).toBeLessThanOrEqual(390);
      const closeBox = (await menu.getByRole('button', { name: 'Close menu' }).boundingBox())!;
      expect(closeBox.x + closeBox.width).toBeLessThanOrEqual(390);
      await expect(menu.getByRole('link', { name: /About/i })).toBeFocused();
      for (let i = 0; i < 9; i++) {
        await page.keyboard.press('Tab');
        expect(await menu.evaluate((e) => e.contains(document.activeElement))).toBe(true);
      }
      await page.keyboard.press('ArrowDown');
      await page.mouse.wheel(0, 300);
      if (route === '/') expect((await state(page)).index).toBe(0);
      const axe = await new AxeBuilder({ page }).analyze();
      expect(
        axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
      ).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    },
  );

test('mobile homepage menu jumps to the live events chapter, then opens registration', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page
    .locator('#site-menu')
    .getByRole('link', { name: /Events/i })
    .click();
  await idle(page);
  expect((await state(page)).index).toBe(7);
  await page
    .locator('.rb-world:not([hidden])')
    .getByRole('link', { name: 'Register now', exact: true })
    .click();
  await expect(page).toHaveURL(/freshers-party\/register/);
  await page.goBack();
  await page.waitForFunction(
    () => (document.getElementById('home') as any)?.__rubaru?.index() === 7,
  );
  await page.locator('.rb-world:not([hidden]) .rb-carousel-archive').click();
  await expect(page.getByRole('heading', { name: /THE STORIES STAY/ })).toBeVisible();
});

test('homepage media chapter opens the dedicated galleries and back restores the stop', async ({
  page,
}) => {
  await open(page, 9);
  await page
    .locator('.rb-world:not([hidden])')
    .getByRole('link', { name: 'View galleries' })
    .click();
  await expect(page).toHaveURL(/\/media\/$/);
  for (const id of ['maitri', 'jamming-session', 'sports-event'])
    await expect(page.locator('#gallery-' + id)).toBeVisible();
  await page.goBack();
  await page.waitForFunction(
    () => (document.getElementById('home') as any)?.__rubaru?.index() === 9,
  );
});

test.describe('touch input', () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
  test('does not create a fake cursor or magnetic targets', async ({ page }) => {
    await page.goto('/events/');
    await page.mouse.move(220, 420);
    await page.waitForTimeout(150);
    await expect(page.locator('.rb-cursor-pixels')).toHaveCount(0);
    await expect(page.locator('[data-cursor]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Menu', exact: true }).tap();
    await expect(page.getByRole('dialog', { name: 'Navigation' })).toBeVisible();
  });
});

for (const [label, stop] of [
  ['About', 3],
  ['Media', 9],
  ['Community', 10],
] as const)
  test(
    'homepage menu preserves the approved ' + label + ' chapter destination',
    async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await open(page);
      await page.getByRole('button', { name: 'Menu', exact: true }).click();
      const link = page.locator('#site-menu').getByRole('link', { name: new RegExp(label, 'i') });
      await link.click();
      await idle(page);
      expect((await state(page)).index).toBe(stop);
    },
  );

test('homepage mobile Join opens the organizing-team recruitment page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.locator('#site-menu').getByRole('link', { name: 'Join Rubaru', exact: true }).click();
  await expect(page).toHaveURL(/\/join\/$/);
  await expect(page.getByRole('heading', { name: 'APPLICATIONS OPENING SOON.' })).toBeVisible();
});
for (const [label, route, heading] of [
  ['About', '/about/', 'A WAY IN.'],
  ['Community', '/team/', 'STUDENT RUN.'],
  ['Join Rubaru', '/join/', 'APPLICATIONS OPENING SOON.'],
] as const)
  test('navigation from another page opens the ' + label + ' public page', async ({ page }) => {
    await page.goto('/events/');
    await page.locator('.desktop-nav').getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(route + '$'));
    await expect(page.getByRole('heading', { name: heading })).toBeVisible();
  });

for (const label of ['Join the Rubaru community', 'Follow Rubaru on Instagram'])
  test('community link ' + label + ' uses the official Instagram safely', async ({ page }) => {
    await open(page, 10);
    const link = page.getByRole('link', { name: label, exact: true });
    await expect(link).toHaveAttribute('href', 'https://www.instagram.com/rubaru_iiitkalyani/');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect((await state(page)).index).toBe(10);
  });
