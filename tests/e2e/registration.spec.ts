import fs from 'node:fs';
import http from 'node:http';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

/**
 * MAITRI registration end to end against a local stand-in for the Apps Script web app.
 * :4331 plays script.google.com/macros/s/…/exec: GET and POST both answer with a cross-origin 302
 * (as Apps Script does) to :4332, which plays script.googleusercontent.com and returns the JSON with
 * Access-Control-Allow-Origin: *. The stand-in applies the same rules as Registrations.gs
 * (tests/unit/maitri-apps-script.test.ts runs the real script). The fixture build points the page
 * at it and uses the test Google sign-in (apps/web/src/lib/content.ts, withFixtureBackend).
 */
const PAGE = '/events/freshers-party/register/';
type Sold = { early: number; regular: number };
type Year = 'first' | 'second';
let sold: Record<Year, Sold> = {
  first: { early: 0, regular: 0 },
  second: { early: 0, regular: 0 },
};
let up: boolean;
let paused = false;
let preflights: number;
let posts: { contentType: string; body: any }[];
let registered: Map<string, any>;
const replies = new Map<string, string>();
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
      earlySoldOut: early.remaining === 0,
      soldOut,
      open: !soldOut && !paused,
    };
  }
  return {
    ok: true,
    event: 'RUBARU: MAITRI',
    updatedAt: new Date().toISOString(),
    deadline: '2026-10-23T23:59:00+05:30',
    years,
  };
}
function register(body: any) {
  const year = body.year as Year;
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
  if (registered.has(email)) return { ...registered.get(email), duplicate: true };
  if (a.ticket === 'early' && sold[year].early >= caps[year].early)
    return {
      ok: false,
      code: 'early_sold_out',
      message: 'Early Bird sold out',
      regularPrice: prices[year].regular,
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
const servers = [
  http.createServer((req, res) => {
    if (req.method === 'OPTIONS') {
      preflights++;
      return res.writeHead(405).end();
    }
    if (!up) return res.writeHead(500).end();
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      const key = String(Math.random()).slice(2);
      if (req.method === 'POST') {
        const body = JSON.parse(raw);
        posts.push({ contentType: String(req.headers['content-type']), body });
        replies.set(key, JSON.stringify(register(body)));
      } else replies.set(key, JSON.stringify(counts()));
      res
        .writeHead(302, {
          Location: 'http://127.0.0.1:4332/macros/echo?user_content_key=' + key,
          'Access-Control-Allow-Origin': '*',
        })
        .end();
    });
  }),
  http.createServer((req, res) => {
    const key = new URL(req.url || '', 'http://x').searchParams.get('user_content_key') || '';
    res
      .writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
      })
      .end(replies.get(key) || '{"ok":false}');
  }),
];
test.beforeAll(async () => {
  await Promise.all(
    servers.map((s, i) => new Promise<void>((r) => s.listen(4331 + i, '127.0.0.1', r))),
  );
});
test.afterAll(() => {
  for (const s of servers) s.close();
});
test.beforeEach(() => {
  sold = { first: { early: 0, regular: 0 }, second: { early: 0, regular: 0 } };
  up = true;
  paused = false;
  preflights = 0;
  posts = [];
  registered = new Map();
});
const card = (page: Page, year: Year) => page.locator(`[data-year="${year}"]`);
const form = (page: Page, year: Year) =>
  page.locator('.maitri-form').filter({ has: page.locator(`#maitri-${year}-title`) });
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
  await f.getByLabel('WhatsApp number *').fill('98765 43210');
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
  await card(page, 'first').getByRole('button', { name: 'Register now' }).click();
  const f = form(page, 'first');
  await expect(f.getByRole('heading', { name: 'FIRST YEAR REGISTRATION FORM' })).toBeFocused();
  await expect(page).toHaveURL(new RegExp(PAGE + '$'));
  await expect(f.getByLabel(/Early Bird · ₹489/)).toBeChecked();
  await f.getByRole('button', { name: 'Submit registration' }).click();
  const summary = f.getByRole('alert');
  await expect(summary).toContainText('Sign in with your college Google account.');
  await expect(summary).toContainText('Enter your First Year registration number (1613–1852).');
  await expect(summary).toContainText('Enter your 10-digit WhatsApp number');
  await expect(summary).toContainText('Accept the Terms & Conditions to register.');
  expect(posts).toHaveLength(0);
  await signIn(page, 'first');
  await expect(f).toContainText('Signed in as fresher@iiitkalyani.ac.in');
  await expect(f.getByLabel('Full name *')).toHaveValue('Test Student');
  await fill(page, 'first', '1500');
  await f.getByRole('button', { name: 'Submit registration' }).click();
  await expect(summary).toContainText('(1613–1852)');
  await f.getByLabel('Registration number *').fill('1650');
  await f.getByLabel(/I would like to be added to the RUBARU: MAITRI WhatsApp group/).check();
  await f.getByRole('button', { name: 'Submit registration' }).click();
  await expect(f.getByRole('heading', { name: 'MAITRI-FY-0001' })).toBeVisible();
  await expect(f).toContainText(CONFIRMATION);
  await expect(f).toContainText('Early Bird · ₹489');
  await expect(f).toContainText('Eligibility check pending');
  expect(posts).toHaveLength(1);
  expect(posts[0].contentType).toBe('text/plain;charset=utf-8');
  expect(posts[0].body).toMatchObject({
    action: 'register',
    year: 'first',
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
  expect(posts[0].body.submissionId).toMatch(/^[A-Za-z0-9-]{8,64}$/);
  expect(preflights).toBe(0);
  await expect(page).toHaveURL(new RegExp(PAGE + '$'));
  expect(requests.filter((r) => !/ http:\/\/127\.0\.0\.1:(4322|4331|4332)\//.test(r))).toEqual([]);
  await page.reload();
  await card(page, 'first').getByRole('button', { name: 'Register now' }).click();
  await signIn(page, 'first');
  await fill(page, 'first', '1651');
  await form(page, 'first').getByRole('button', { name: 'Submit registration' }).click();
  await expect(form(page, 'first')).toContainText(
    'You had already registered with this Google account.',
  );
  await expect(form(page, 'first').getByRole('heading', { name: 'MAITRI-FY-0001' })).toBeVisible();
});

test('only a college Google account can register', async ({ page }) => {
  await page.goto(PAGE);
  await card(page, 'second').getByRole('button', { name: 'Register now' }).click();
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
    await expect(c.locator('.maitri-counter').nth(0)).toContainText('Sold out');
    await c.getByRole('button', { name: 'Register now' }).click();
    const dialog = page.getByRole('dialog', { name: `${label} EARLY BIRD — SOLD OUT!` });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(
      `All ${cap} ${year === 'first' ? 'First' : 'Second'} Year Early Bird passes are sold out. You can still register for a Regular Pass at ${regular}.`,
    );
    expect((await new AxeBuilder({ page }).include('dialog').analyze()).violations).toEqual([]);
    await dialog.getByRole('button', { name: 'Go back' }).click();
    await expect(dialog).toBeHidden();
    await expect(c.getByRole('button', { name: 'Register now' })).toBeFocused();
    await expect(page.locator('.maitri-form')).toHaveCount(0);
    await c.getByRole('button', { name: 'Register now' }).click();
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
  await card(page, 'second').getByRole('button', { name: 'Register now' }).click();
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
  await expect(card(page, 'second').getByRole('button', { name: 'Sold out' })).toBeDisabled();
  await expect(card(page, 'first').getByRole('button', { name: 'Register now' })).toBeEnabled();
  paused = true;
  await page.reload();
  await expect(
    card(page, 'first').getByRole('button', { name: 'Registration closed' }),
  ).toBeDisabled();
});

test('when the backend is unreachable the page says so and keeps the answers', async ({ page }) => {
  up = false;
  await page.goto(PAGE);
  await expect(page.locator('.maitri-updated')).toContainText(
    'Live availability is temporarily unavailable',
  );
  await expect(card(page, 'first').locator('.maitri-counter').nth(0)).toContainText('– / 25 SOLD');
  await card(page, 'first').getByRole('button', { name: 'Register now' }).click();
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
  await expect(page.locator('[data-register-cta]')).toHaveCount(0);
});

for (const width of [375, 430, 768, 1024, 1440])
  test(`registration page and form at ${width}px: no overflow, accessible`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(PAGE);
    await expect(page.locator('.maitri-updated')).toContainText('updated');
    await card(page, 'first').getByRole('button', { name: 'Register now' }).click();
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
  await expect(page.getByText('MAITRI → Open admin dashboard')).toBeVisible();
  expect(await page.content()).not.toMatch(/@iiitkalyani\.ac\.in"|MAITRI-FY-/);
});

/* ── Apps Script dashboard (Admin.html) with a stubbed google.script.run ───────────────────── */

const adminHtml = fs.readFileSync('integrations/google-apps-script/Admin.html', 'utf8');
const inventory = counts();
const registration = (o: Record<string, unknown>) => ({
  id: 'MAITRI-FY-0001',
  year: 'First Year',
  name: 'Asha <b>Das</b>',
  email: 'asha@iiitkalyani.ac.in',
  number: '1650',
  branch: 'CSE',
  food: 'Vegetarian',
  residence: 'Hostel',
  requested: 'Early Bird',
  assigned: '',
  amount: 489,
  status: 'AWAITING_OFFLINE_PAYMENT',
  eligibility: 'APPROVED',
  payment: 'AWAITING',
  pass: 'NONE',
  whatsapp: 'Yes',
  phone: '+919876543210',
  submittedAt: '2026-10-14T05:00:00.000Z',
  confirmedAt: '',
  confirmedBy: '',
  notes: '',
  issues: '',
  ...o,
});
const snapshot = {
  me: 'iiitkalyanifreshers@gmail.com',
  paused: false,
  inventory,
  stats: {
    submitted: 3,
    confirmed: 0,
    firstYear: 2,
    secondYear: 1,
    eligibilityPending: 1,
    awaitingPayment: 1,
    rejected: 1,
    waitlisted: 0,
    cancelled: 0,
    whatsappOptIn: 1,
  },
  registrations: [
    registration({}),
    registration({
      id: 'MAITRI-FY-0002',
      name: 'Ravi Sen',
      email: 'ravi@iiitkalyani.ac.in',
      number: '1700',
      status: 'ELIGIBILITY_PENDING',
      eligibility: 'PENDING',
      whatsapp: 'No',
      phone: '',
      issues: 'Not found in the Students roster',
    }),
    registration({
      id: 'MAITRI-SY-0001',
      year: 'Second Year',
      name: 'Meera Roy',
      email: 'meera@iiitkalyani.ac.in',
      number: '1450',
      status: 'REJECTED',
      eligibility: 'REJECTED',
      whatsapp: 'No',
      phone: '',
    }),
  ],
  audit: [
    {
      at: '2026-10-14T05:00:00.000Z',
      actor: 'form',
      action: 'SUBMITTED',
      id: 'MAITRI-FY-0001',
      details: 'AWAITING_OFFLINE_PAYMENT',
    },
  ],
};
async function openAdmin(page: Page, mode: 'ok' | 'denied') {
  await page.addInitScript(
    ({ data, mode }) => {
      const w = window as any;
      w.__calls = [];
      const make = () => {
        let ok = (_: unknown) => {};
        let fail = (_: unknown) => {};
        const run: any = new Proxy(
          {},
          {
            get(_t, name: string) {
              if (name === 'withSuccessHandler')
                return (f: any) => {
                  ok = f;
                  return run;
                };
              if (name === 'withFailureHandler')
                return (f: any) => {
                  fail = f;
                  return run;
                };
              return (arg: unknown) => {
                w.__calls.push([name, arg]);
                setTimeout(() => {
                  if (mode === 'denied')
                    return fail(
                      new Error(
                        'Not authorized. Sign in with an organiser Google account listed by the primary administrator.',
                      ),
                    );
                  if (name === 'adminData') return ok(JSON.stringify(data));
                  const req = arg as any;
                  if (req.action === 'confirm' && !req.paymentVerified)
                    return fail(
                      new Error(
                        'Confirm that you verified the offline payment through the authorised collection process.',
                      ),
                    );
                  ok(JSON.stringify({ ok: true }));
                }, 10);
              };
            },
          },
        );
        return run;
      };
      w.google = {
        script: {
          get run() {
            return make();
          },
        },
      };
    },
    { data: snapshot, mode },
  );
  await page.route('http://admin.test/', (route) =>
    route.fulfill({ contentType: 'text/html', body: adminHtml }),
  );
  await page.goto('http://admin.test/');
}

test('admin dashboard: stats, search, filters, escaped student text and confirmation payloads', async ({
  page,
}) => {
  await openAdmin(page, 'ok');
  await expect(page.locator('#who')).toContainText('Signed in as iiitkalyanifreshers@gmail.com');
  await expect(page.locator('.stat').filter({ hasText: 'Submitted' })).toContainText('3');
  await expect(page.locator('.stat').filter({ hasText: 'FY Early Bird sold' })).toContainText(
    '0/25',
  );
  await expect(page.locator('.stat').filter({ hasText: 'WhatsApp group opt-ins' })).toContainText(
    '1',
  );
  await expect(page.locator('#rows tr')).toHaveCount(3);
  await page.getByLabel('Search registrations').fill('1700');
  await expect(page.locator('#rows tr')).toHaveCount(1);
  await page.getByLabel('Search registrations').fill('');
  await page.getByLabel('Year').selectOption('Second Year');
  await expect(page.locator('#rows tr')).toHaveCount(1);
  await page.getByLabel('Year').selectOption('');
  await page.getByLabel('Issues').selectOption('yes');
  await expect(page.locator('#rows tr')).toHaveCount(1);
  await page.getByLabel('Issues').selectOption('');
  await page.getByRole('columnheader', { name: 'Reg. no.' }).click();
  await expect(page.locator('#rows tr').first()).toContainText('1450');
  await page.locator('#rows tr', { hasText: 'MAITRI-FY-0001' }).click();
  await expect(page.locator('aside h2')).toHaveText('Asha <b>Das</b>');
  expect(await page.locator('aside h2 b').count()).toBe(0);
  await page.getByRole('button', { name: 'Confirm offline payment' }).click();
  await expect(page.locator('#toast')).toContainText(
    'Confirm that you verified the offline payment',
  );
  await page.getByLabel(/I verified this student/).check();
  await page.getByRole('button', { name: 'Confirm offline payment' }).click();
  await expect(page.locator('#toast')).toContainText('Saved: confirm MAITRI-FY-0001');
  const calls = await page.evaluate(() =>
    (window as any).__calls.filter((c: any) => c[0] === 'adminAction').map((c: any) => c[1]),
  );
  expect(calls.at(-1)).toMatchObject({
    action: 'confirm',
    id: 'MAITRI-FY-0001',
    tier: 'early',
    paymentVerified: true,
    studentAgreed: false,
  });
  expect(calls[0].opId).not.toBe(calls[1].opId);
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.filter((v) => v.impact === 'critical'),
  ).toEqual([]);
});

test('admin dashboard: an unauthorised account sees the refusal and no data', async ({ page }) => {
  await openAdmin(page, 'denied');
  await expect(page.locator('#who')).toContainText('Not authorized');
  await expect(page.locator('#rows tr')).toHaveCount(0);
});
