import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

/** Browser UI tests use a same-origin Worker stand-in. The real Worker, RSA verification and Script C run in native-registration.test.ts; these are not live Google tests. */
const PAGE = '/events/freshers-party/register/';
type Sold = { early: number; regular: number };
type Year = 'first' | 'second';
let sold: Record<Year, Sold> = {
  first: { early: 0, regular: 0 },
  second: { early: 0, regular: 0 },
};
let up: boolean;
let paused = false;
let earlyClosed = false;
let preflights: number;
let posts: { contentType: string; body: any }[];
let registered: Map<string, any>;
const caps = { first: { early: 25, regular: 75 }, second: { early: 10, regular: 65 } };
const prices = { first: { early: 489, regular: 639 }, second: { early: 689, regular: 839 } };
const ranges = { first: [1613, 1852], second: [1401, 1612] };
const labels = { first: 'First Year', second: 'Second Year' };
const CONFIRMATION =
  'Your MAITRI registration request has been received. Your ticket will be confirmed after eligibility and offline payment verification by the organizers. Submission does not guarantee availability.';

function counts() {
  const years: Record<string, unknown> = {};
  for (const y of ['first', 'second'] as const) {
    const tier = (t: 'early' | 'regular') => ({
      price: prices[y][t],
      capacity: caps[y][t],
      sold: sold[y][t],
      remaining: caps[y][t] - sold[y][t],
    });
    const early = tier('early');
    const regular = tier('regular');
    const soldOut = early.remaining === 0 && regular.remaining === 0;
    years[y] = {
      label: labels[y],
      early,
      regular,
      earlySoldOut: earlyClosed || early.remaining === 0,
      soldOut,
      open: !soldOut && !paused,
    };
  }
  return {
    ok: true,
    event: 'RUBARU: MAITRI',
    updatedAt: new Date().toISOString(),
    deadline: '2026-10-21T23:59:00+05:30',
    years,
  };
}
function register(body: any) {
  const year = body.year.toLowerCase() as Year;
  const email = (() => {
    try {
      return JSON.parse(Buffer.from(String(body.idToken).split('.')[1], 'base64url').toString())
        .email;
    } catch {
      return '';
    }
  })();
  if (!email) return { ok: false, code: 'auth', message: 'Your Google sign-in has expired.' };
  if (!email.endsWith('@iiitkalyani.ac.in'))
    return {
      ok: false,
      code: 'not_college',
      message: 'Sign in with your @iiitkalyani.ac.in Google account.',
    };
  const a = body.answers;
  const n = Number(a.number);
  if (!/^\d{4}$/.test(a.number) || n < ranges[year][0] || n > ranges[year][1])
    return { ok: false, code: 'invalid', message: 'Registration number outside the year range' };
  if (paused) return { ok: false, code: 'closed', message: 'Registration is closed.' };
  if (registered.has(email))
    return {
      ok: false,
      code: 'ALREADY_REGISTERED',
      message: 'You have already registered for RUBARU: MAITRI.',
    };
  if (a.ticket === 'early' && sold[year].early >= caps[year].early)
    return {
      ok: false,
      code: 'early_sold_out',
      message: 'Early Bird sold out',
      regularPrice: prices[year].regular,
    };
  if (a.ticket === 'early' && earlyClosed)
    return {
      ok: false,
      code: 'early_sold_out',
      regularPrice: prices[year].regular,
      message: 'Early Bird sales have ended.',
    };
  const id =
    'MAITRI-' +
    (year === 'first' ? 'FY' : 'SY') +
    '-' +
    String(registered.size + 1).padStart(4, '0');
  const out = {
    ok: true,
    registrationId: id,
    status: 'ELIGIBILITY_PENDING',
    year: labels[year],
    ticket: a.ticket === 'early' ? 'Early Bird' : 'Regular',
    amount: prices[year][a.ticket as 'early' | 'regular'],
    message: CONFIRMATION,
  };
  registered.set(email, out);
  return out;
}
test.beforeEach(async ({ page }) => {
  sold = { first: { early: 0, regular: 0 }, second: { early: 0, regular: 0 } };
  up = true;
  paused = false;
  earlyClosed = false;
  preflights = 0;
  posts = [];
  registered = new Map();
  await page.route('**/api/**', async (route) => {
    if (!up) return route.fulfill({ status: 503, body: 'Unavailable' });
    const req = route.request();
    if (req.url().endsWith('/config'))
      return route.fulfill({
        json: { ok: true, mode: paused ? 'closed' : 'open', googleClientId: 'test-client' },
      });
    if (req.method() === 'POST') {
      const body = req.postDataJSON();
      posts.push({ contentType: req.headers()['content-type'], body });
      return route.fulfill({ json: register(body) });
    }
    return route.fulfill({ json: counts() });
  });
});
const card = (page: Page, year: Year) => page.locator(`[data-year="${year}"]`);
test('production form refreshes administrator state and counters without reloading', async ({
  page,
}) => {
  paused = true;
  await page.clock.install();
  await page.goto(
    new URL(PAGE, process.env.RUBARU_PRODUCTION_TEST_URL || 'http://127.0.0.1:4321').href,
  );
  await expect(
    card(page, 'first').getByRole('button', { name: 'Registration closed', exact: true }),
  ).toBeDisabled();
  paused = false;
  sold.first.early = 4;
  await page.clock.runFor(21000);
  await expect(
    card(page, 'first').getByRole('button', { name: /Register (?:now|for ₹\d+)/ }),
  ).toBeEnabled();
  await expect(card(page, 'first').locator('.maitri-counter').nth(0)).toContainText(
    '4 confirmed passes',
  );
  paused = true;
  await page.clock.runFor(21000);
  await expect(
    card(page, 'first').getByRole('button', { name: 'Registration closed', exact: true }),
  ).toBeDisabled();
});

test('production availability recovers from an outage without reloading or inventing counts', async ({
  page,
}) => {
  up = false;
  await page.clock.install();
  await page.goto(
    new URL(PAGE, process.env.RUBARU_PRODUCTION_TEST_URL || 'http://127.0.0.1:4321').href,
  );
  await expect(page.locator('.maitri-updated')).toContainText('temporarily unavailable');
  await expect(card(page, 'first').getByRole('button')).toBeDisabled();
  up = true;
  sold.first = { early: 25, regular: 30 };
  await page.clock.runFor(21000);
  await expect(card(page, 'first').locator('.maitri-counter').nth(0)).toContainText(
    '25 confirmed passes',
  );
  await expect(card(page, 'first').locator('.maitri-counter').nth(1)).toContainText('30 / 75 SOLD');
  await expect(
    card(page, 'first').getByRole('button', { name: 'Register for ₹639' }),
  ).toBeEnabled();
  await expect(page.locator('.maitri-updated')).not.toContainText('temporarily unavailable');
});

test('event details refresh and restore registration after an administrator change', async ({
  page,
}) => {
  paused = true;
  await page.clock.install();
  await page.goto('/events/freshers-party/');
  await expect(page.locator('[data-registration-pill]').first()).toHaveText('Registration closed');
  await expect(page.locator('[data-register-cta]')).toBeHidden();
  paused = false;
  await page.clock.runFor(21000);
  await expect(page.locator('[data-registration-pill]').first()).toHaveText('Registration open');
  await expect(page.locator('[data-register-cta]')).toBeVisible();
  paused = true;
  await page.clock.runFor(21000);
  await expect(page.locator('[data-register-cta]')).toBeHidden();
});
const form = (page: Page, year: Year) =>
  page.locator('.maitri-form').filter({ has: page.locator(`#maitri-${year}-title`) });
for (const width of [390, 1440])
  test(`production Early Bird closure and Regular defaults at ${width}px`, async ({ page }) => {
    sold.first.early = 24;
    sold.second.early = 10;
    await page.setViewportSize({ width, height: 900 });
    await page.goto(
      new URL(PAGE, process.env.RUBARU_PRODUCTION_TEST_URL || 'http://127.0.0.1:4321').href,
    );
    await expect(
      page.getByRole('heading', { name: 'EARLY BIRD? YOU MISSED IT. 👀' }),
    ).toBeVisible();
    await expect(
      page.getByText('REGULAR REGISTRATIONS ARE NOW OPEN.', { exact: true }),
    ).toBeVisible();
    for (const y of ['first', 'second'] as const) {
      const c = card(page, y);
      await expect(c.locator('.maitri-tier-closed')).toHaveText('SOLD OUT');
      const early = c.locator('.maitri-counter').nth(0);
      await expect(early).toContainText(`${sold[y].early} confirmed passes`);
      await expect(early).not.toContainText(`/ ${caps[y].early} SOLD`);
      await expect(early).toContainText('No more Early Bird passes are available.');
      await c.getByRole('button', { name: `Register for ₹${prices[y].regular}` }).click();
      const f = form(page, y);
      await expect(f.getByRole('radio', { name: /Early Bird/ })).toBeDisabled();
      await expect(
        f.getByRole('radio', { name: new RegExp('Regular · ₹' + prices[y].regular) }),
      ).toBeChecked();
      await expect(f.getByLabel(/WhatsApp number/)).toBeVisible();
      await expect(f.locator('input[type="checkbox"]').first()).not.toBeChecked();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    expect(
      (
        await new AxeBuilder({ page })
          .include('.maitri-reg')
          .exclude('iframe[src^="https://accounts.google.com/"]')
          .analyze()
      ).violations,
    ).toEqual([]);
  });
test('production Early Bird stays sold out during unavailable counts without fabricated quantities', async ({
  page,
}) => {
  up = false;
  await page.goto(
    new URL(PAGE, process.env.RUBARU_PRODUCTION_TEST_URL || 'http://127.0.0.1:4321').href,
  );
  await expect(page.locator('.maitri-updated')).toContainText('temporarily unavailable');
  await expect(page.locator('.maitri-tier-closed')).toHaveCount(2);
  await expect(page.locator('.maitri-counter-sold').first()).toContainText(
    'Confirmed count temporarily unavailable',
  );
  await expect(card(page, 'first').getByRole('button')).toBeDisabled();
  await expect(page.getByText('REGULAR REGISTRATIONS ARE NOW OPEN.', { exact: true })).toHaveCount(
    0,
  );
});
test('an old Early Bird form switches to Regular after backend closure without losing answers', async ({
  page,
}) => {
  await page.goto(PAGE);
  await card(page, 'first')
    .getByRole('button', { name: /Register now/ })
    .click();
  await signIn(page, 'first');
  await fill(page, 'first', '1700');
  earlyClosed = true;
  await form(page, 'first').getByRole('button', { name: 'Submit registration' }).click();
  await page.getByRole('button', { name: /Continue with Regular/ }).click();
  await expect(form(page, 'first').getByLabel('Registration number *')).toHaveValue('1700');
  await expect(form(page, 'first').getByRole('radio', { name: /Regular · ₹639/ })).toBeChecked();
  await expect(form(page, 'first').getByRole('radio', { name: /Early Bird/ })).toBeDisabled();
});
async function signIn(page: Page, year: Year, email = 'fresher@iiitkalyani.ac.in') {
  await page.evaluate((e) => {
    (window as any).__MAITRI_TEST_EMAIL = e;
  }, email);
  await form(page, year).getByRole('button', { name: 'Continue with Google (test)' }).click();
}
async function fill(page: Page, year: Year, number: string) {
  const f = form(page, year);
  await f.getByLabel('Full name *').fill('Asha Das');
  await f.getByLabel('Registration number *').fill(number);
  await f.getByLabel('Branch / department *').fill('CSE');
  await f.getByLabel('Non-Vegetarian', { exact: true }).check();
  await f.getByLabel('Day Scholar', { exact: true }).check();
  await f.getByLabel(/WhatsApp number/).fill('98765 43210');
  await f.getByLabel(/I have read and agree to the/).check();
  await f.getByLabel(/I have read the Privacy Policy/).check();
}

test('year cards show prices and live SOLD counters; no online payment anywhere', async ({
  page,
}) => {
  sold.first.early = 3;
  sold.second.regular = 12;
  await page.goto(PAGE);
  await expect(
    page.getByText(
      'Registration is completed online. Payments are coordinated separately by authorized event organizers. No payment is collected on this website.',
    ),
  ).toBeVisible();
  const first = card(page, 'first');
  const second = card(page, 'second');
  await expect(first.getByRole('heading', { name: 'FIRST YEAR REGISTRATION' })).toBeVisible();
  await expect(second.getByRole('heading', { name: 'SECOND YEAR REGISTRATION' })).toBeVisible();
  await expect(first).toContainText('Registration numbers 1613–1852');
  await expect(second).toContainText('Registration numbers 1401–1612');
  await expect(first.locator('.maitri-counter').nth(0)).toContainText('3 / 25 SOLD');
  await expect(first.locator('.maitri-counter').nth(0)).toContainText('₹489');
  await expect(first.locator('.maitri-counter').nth(0)).toContainText(
    '3 of 25 sold · 22 remaining',
  );
  await expect(first.locator('.maitri-counter').nth(1)).toContainText('₹639');
  await expect(first.locator('.maitri-counter').nth(1)).toContainText('0 / 75 SOLD');
  await expect(second.locator('.maitri-counter').nth(0)).toContainText('₹689');
  await expect(second.locator('.maitri-counter').nth(0)).toContainText('0 / 10 SOLD');
  await expect(second.locator('.maitri-counter').nth(1)).toContainText('₹839');
  await expect(second.locator('.maitri-counter').nth(1)).toContainText(
    '12 of 65 sold · 53 remaining',
  );
  await expect(page.locator('.maitri-updated')).toContainText(/Live availability · updated \d/);
  const html = (await page.content()).toLowerCase();
  for (const word of [
    'razorpay',
    'cashfree',
    'checkout',
    'pay now',
    'upi://',
    'docs.google.com/forms',
  ])
    expect(html).not.toContain(word);
});

test('a student registers on the page itself: sign in, fill, submit, see the registration ID', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.method() + ' ' + r.url()));
  await page.goto(PAGE);
  await card(page, 'first')
    .getByRole('button', { name: /Register (?:now|for ₹\d+)/ })
    .click();
  const f = form(page, 'first');
  await expect(f.getByRole('heading', { name: 'FIRST YEAR REGISTRATION FORM' })).toBeFocused();
  await expect(page).toHaveURL(new RegExp(PAGE + '$'));
  await expect(f.getByLabel(/Early Bird · ₹489/)).toBeChecked();
  await f.getByRole('button', { name: 'Submit registration' }).click();
  const summary = f.getByRole('alert');
  await expect(summary).toContainText('Sign in with your college Google account.');
  await expect(summary).toContainText('Enter your First Year registration number (1613–1852).');
  await expect(summary).toContainText('Please enter a valid 10-digit WhatsApp number.');
  await expect(f.getByLabel(/I agree to be added to the MAITRI WhatsApp group/)).not.toBeChecked();
  await expect(summary).toContainText('Accept the Terms & Conditions to register.');
  expect(posts).toHaveLength(0);
  await signIn(page, 'first');
  await expect(f).toContainText('Signed in as fresher@iiitkalyani.ac.in');
  await expect(f.getByLabel('Full name *')).toHaveValue('Test Student');
  await fill(page, 'first', '1500');
  await f.getByRole('button', { name: 'Submit registration' }).click();
  await expect(summary).toContainText('(1613–1852)');
  await f.getByLabel('Registration number *').press('ControlOrMeta+A');
  await f.getByLabel('Registration number *').pressSequentially('1650');
  await f.getByLabel(/I agree to be added to the MAITRI WhatsApp group/).check();
  await expect(f.getByLabel('Registration number *')).toHaveValue('1650');
  await f.getByRole('button', { name: 'Submit registration' }).click();
  await expect(f.getByRole('heading', { name: 'MAITRI-FY-0001' })).toBeVisible();
  await expect(f).toContainText(CONFIRMATION);
  await expect(f).toContainText('Early Bird · ₹489');
  await expect(f).toContainText('Eligibility check pending');
  expect(posts).toHaveLength(1);
  expect(posts[0].contentType).toBe('application/json');
  expect(posts[0].body).toMatchObject({
    year: 'FIRST',
    website: '',
    answers: {
      name: 'Asha Das',
      number: '1650',
      branch: 'CSE',
      food: 'Non-vegetarian',
      residence: 'Day scholar',
      ticket: 'early',
      phone: '98765 43210',
      whatsapp: true,
      terms: true,
      privacy: true,
    },
  });
  expect(posts[0].body.requestId).toMatch(/^[A-Za-z0-9-]{8,64}$/);
  expect(preflights).toBe(0);
  await expect(page).toHaveURL(new RegExp(PAGE + '$'));
  const pageOrigin = new URL(page.url()).origin;
  expect(
    requests.filter((r) => new URL(r.slice(r.indexOf(' ') + 1)).origin !== pageOrigin),
  ).toEqual([]);
  await page.reload();
  await card(page, 'first')
    .getByRole('button', { name: /Register (?:now|for ₹\d+)/ })
    .click();
  await signIn(page, 'first');
  await fill(page, 'first', '1651');
  await form(page, 'first').getByRole('button', { name: 'Submit registration' }).click();
  await expect(form(page, 'first')).toContainText(
    'You have already registered for RUBARU: MAITRI.',
  );
  expect(registered.size).toBe(1);
});

test('the WhatsApp number is required in both year forms; group consent stays optional', async ({
  page,
}) => {
  for (const [year, number] of [
    ['first', '1700'],
    ['second', '1450'],
  ] as const) {
    await page.goto(PAGE);
    await card(page, year)
      .getByRole('button', { name: /Register (?:now|for ₹\d+)/ })
      .click();
    const f = form(page, year);
    await signIn(
      page,
      year,
      year === 'first' ? 'fresher26101@iiitkalyani.ac.in' : 'senior25101@iiitkalyani.ac.in',
    );
    await fill(page, year, number);
    for (const bad of ['', '12345', '5876543210']) {
      await f.getByLabel(/WhatsApp number/).fill(bad);
      await f.getByRole('button', { name: 'Submit registration' }).click();
      await expect(f.getByRole('alert')).toContainText(
        'Please enter a valid 10-digit WhatsApp number.',
      );
    }
    expect(posts).toHaveLength(0);
    await expect(f.getByLabel(/WhatsApp group/)).not.toBeChecked();
    await f.getByLabel(/WhatsApp number/).fill('+91 98765 43210');
    await f.getByRole('button', { name: 'Submit registration' }).click();
    await expect(f.getByRole('heading', { name: /^MAI/ })).toBeVisible();
    expect(posts.at(-1)?.body.answers).toMatchObject({ phone: '+91 98765 43210', whatsapp: false });
    posts = [];
  }
});

test('only a college Google account can register', async ({ page }) => {
  await page.goto(PAGE);
  await card(page, 'second')
    .getByRole('button', { name: /Register (?:now|for ₹\d+)/ })
    .click();
  await signIn(page, 'second', 'someone@gmail.com');
  await expect(form(page, 'second')).toContainText(
    'Sign in with your @iiitkalyani.ac.in Google account, not someone@gmail.com.',
  );
  await expect(
    form(page, 'second').getByRole('button', { name: 'Continue with Google (test)' }),
  ).toBeVisible();
});

for (const [year, label, cap, regular] of [
  ['first', 'FIRST YEAR', 25, '₹639'],
  ['second', 'SECOND YEAR', 10, '₹839'],
] as const)
  test(`${label} Early Bird ${cap}/${cap}: sold-out popup, then the Regular pass on the same page`, async ({
    page,
  }) => {
    sold[year].early = cap;
    await page.goto(PAGE);
    const c = card(page, year);
    await expect(c.locator('.rb-pill')).toHaveText('Early Bird sold out');
    await expect(c.locator('.maitri-counter').nth(0)).toContainText('SOLD OUT');
    await c.getByRole('button', { name: /Register (?:now|for ₹\d+)/ }).click();
    const dialog = page.getByRole('dialog', { name: `${label} EARLY BIRD — SOLD OUT!` });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(
      `All ${cap} ${year === 'first' ? 'First' : 'Second'} Year Early Bird passes are sold out. You can continue with a Regular Pass for ${regular}.`,
    );
    expect((await new AxeBuilder({ page }).include('dialog').analyze()).violations).toEqual([]);
    await dialog.getByRole('button', { name: 'Go back' }).click();
    await expect(dialog).toBeHidden();
    await expect(c.getByRole('button', { name: /Register (?:now|for ₹\d+)/ })).toBeFocused();
    await expect(page.locator('.maitri-form')).toHaveCount(0);
    await c.getByRole('button', { name: /Register (?:now|for ₹\d+)/ }).click();
    await dialog.getByRole('button', { name: 'Continue with Regular Pass' }).click();
    await expect(dialog).toBeHidden();
    const f = form(page, year);
    await expect(f.getByLabel(new RegExp('Regular · ' + regular))).toBeChecked();
    await expect(f.getByLabel(/Early Bird ·/)).toBeDisabled();
    await expect(page).toHaveURL(new RegExp(PAGE + '$'));
  });

test('an Early Bird sell-out between page load and submit asks before switching to Regular', async ({
  page,
}) => {
  await page.goto(PAGE);
  await card(page, 'second')
    .getByRole('button', { name: /Register (?:now|for ₹\d+)/ })
    .click();
  await signIn(page, 'second');
  await fill(page, 'second', '1450');
  sold.second.early = 10;
  await form(page, 'second').getByRole('button', { name: 'Submit registration' }).click();
  const dialog = page.getByRole('dialog', { name: 'SECOND YEAR EARLY BIRD — SOLD OUT!' });
  await expect(dialog).toBeVisible();
  expect(registered.size).toBe(0);
  await dialog.getByRole('button', { name: 'Continue with Regular Pass' }).click();
  const f = form(page, 'second');
  await expect(f.getByLabel(/Regular · ₹839/)).toBeChecked();
  await expect(f.getByLabel('Registration number *')).toHaveValue('1450');
  await f.getByRole('button', { name: 'Submit registration' }).click();
  await expect(f.getByRole('heading', { name: 'MAITRI-SY-0001' })).toBeVisible();
  await expect(f).toContainText('Regular · ₹839');
});

test('a full year or paused registration disables only the right years', async ({ page }) => {
  sold.second = { early: 10, regular: 65 };
  await page.goto(PAGE);
  await expect(
    card(page, 'second').getByRole('button', { name: 'Registrations sold out' }),
  ).toBeDisabled();
  await expect(
    card(page, 'first').getByRole('button', { name: /Register (?:now|for ₹\d+)/ }),
  ).toBeEnabled();
  paused = true;
  await page.reload();
  await expect(
    card(page, 'first').getByRole('button', { name: 'Registration closed' }),
  ).toBeDisabled();
});

test('after 21 October 2026, 11:59 PM IST the page shows REGISTRATIONS CLOSED and keeps live counts', async ({
  page,
}) => {
  sold.first.early = 4;
  await page.clock.install({ time: new Date('2026-10-21T23:59:30+05:30') });
  await page.goto(PAGE);
  await expect(page.getByRole('heading', { name: 'REGISTRATIONS CLOSED' })).toBeVisible();
  await expect(
    page.getByText('Registration for RUBARU: MAITRI closed on 21 October 2026 at 11:59 PM IST.'),
  ).toBeVisible();
  for (const year of ['first', 'second'] as const)
    await expect(
      card(page, year).getByRole('button', { name: 'Registrations closed' }),
    ).toBeDisabled();
  await expect(card(page, 'first').locator('.maitri-counter').nth(0)).toContainText('4 / 25 SOLD');
});

test('one minute before the deadline registration is still open', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-10-21T23:58:00+05:30') });
  await page.goto(PAGE);
  await expect(page.getByRole('heading', { name: 'REGISTRATIONS CLOSED' })).toHaveCount(0);
  await expect(
    card(page, 'first').getByRole('button', { name: /Register (?:now|for ₹\d+)/ }),
  ).toBeEnabled();
});

test('when the backend is unreachable the page says so and keeps the answers', async ({ page }) => {
  up = false;
  await page.goto(PAGE);
  await expect(page.locator('.maitri-updated')).toContainText(
    'Live availability is temporarily unavailable',
  );
  await expect(card(page, 'first').locator('.maitri-counter').nth(0)).toContainText(
    'Confirmed count temporarily unavailable',
  );
  await card(page, 'first')
    .getByRole('button', { name: /Register (?:now|for ₹\d+)/ })
    .click();
  await signIn(page, 'first');
  await fill(page, 'first', '1700');
  await form(page, 'first').getByRole('button', { name: 'Submit registration' }).click();
  await expect(form(page, 'first').getByRole('alert')).toContainText(
    'We could not reach the registration server',
  );
  await expect(form(page, 'first').getByLabel('Registration number *')).toHaveValue('1700');
  up = true;
  await form(page, 'first').getByRole('button', { name: 'Submit registration' }).click();
  await expect(form(page, 'first').getByRole('heading', { name: 'MAITRI-FY-0001' })).toBeVisible();
});

test('the event page follows live inventory: all passes allocated closes registration', async ({
  page,
}) => {
  await page.goto('/events/freshers-party/');
  await expect(page.locator('[data-register-cta]').first()).toBeVisible();
  sold.first = { early: 25, regular: 75 };
  sold.second = { early: 10, regular: 65 };
  await page.reload();
  await expect(page.locator('[data-registration-pill]').first()).toHaveText('Sold out');
  await expect(page.locator('[data-register-cta]')).toBeHidden();
});

for (const width of [375, 430, 768, 1024, 1440])
  test(`registration page and form at ${width}px: no overflow, accessible`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(PAGE);
    await expect(page.locator('.maitri-updated')).toContainText('updated');
    await card(page, 'first')
      .getByRole('button', { name: /Register (?:now|for ₹\d+)/ })
      .click();
    await signIn(page, 'first');
    await form(page, 'first').getByRole('button', { name: 'Submit registration' }).click();
    await expect(form(page, 'first').getByRole('alert')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    const results = await new AxeBuilder({ page }).analyze();
    expect(
      results.violations.filter((v) => ['serious', 'critical'].includes(v.impact || '')),
    ).toEqual([]);
    await page.screenshot({ path: `test-results/registration-${width}.png`, fullPage: true });
  });

test('the admin route hands organisers to the protected Google dashboard', async ({ page }) => {
  await page.goto('/admin/');
  await expect(page).toHaveURL(/\/admin\/registrations\/$/);
  await expect(page.getByRole('heading', { name: 'REGISTRATIONS DESK.' })).toBeVisible();
  await expect(page.getByText('MAITRI Admin → View Dashboard')).toBeVisible();
  expect(await page.content()).not.toMatch(/@iiitkalyani\.ac\.in"|MAITRI-FY-/);
});
