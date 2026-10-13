import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Counts } from '../lib/counters';
import {
  type Answers,
  type GoogleIdentity,
  loadGoogle,
  type RegisterResult,
  readCredential,
  submitRegistration,
} from '../lib/registration';
import type { YearOption } from './MaitriRegistration';

const DOMAIN = 'iiitkalyani.ac.in';
export const CONFIRMATION =
  'Your MAITRI registration request has been received. Your ticket will be confirmed after eligibility and offline payment verification by the organizers. Submission does not guarantee availability.';
const WHATSAPP_GROUP =
  'I would like to be added to the RUBARU: MAITRI WhatsApp group. I understand that other group members may be able to view my phone number.';

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': 1.6,
  'stroke-linecap': 'round' as const,
  'stroke-linejoin': 'round' as const,
};
const ICONS: Record<string, ComponentChildren> = {
  Vegetarian: (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
      <path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z" />
      <path d="M5 19l8-8" />
    </svg>
  ),
  'Non-vegetarian': (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
      <path d="M4 12h16a8 8 0 0 1-16 0Z" />
      <path d="M9 8c0-1.2 1-1.8 1-3M14 8c0-1.2 1-1.8 1-3" />
    </svg>
  ),
  Hostel: (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
      <rect x="5" y="3" width="14" height="18" rx="1.5" />
      <path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4" />
    </svg>
  ),
  'Day scholar': (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
      <path d="M4 11l8-7 8 7" />
      <path d="M6 10v10h12V10" />
      <path d="M10 20v-5h4v5" />
    </svg>
  ),
};

/** Native radios inside a fieldset, shown as selection cards (keyboard arrows stay native). */
function Choices({
  id,
  label,
  value,
  options,
  error,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: { value: string; text: string; note?: string; disabled?: boolean }[];
  error?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div class="rb-field">
      <fieldset
        id={id}
        class="rb-choice-group"
        tabIndex={-1}
        aria-describedby={error ? id + '-error' : undefined}
      >
        <legend class="rb-field-label">{label} *</legend>
        <div class="rb-choices">
          {options.map((o, i) => (
            <label class="rb-choice" key={o.value}>
              {ICONS[o.value] && <span class="rb-choice-icon">{ICONS[o.value]}</span>}
              <span class="rb-choice-text">
                {o.text}
                {o.note && <small class="maitri-choice-note">{o.note}</small>}
              </span>
              <input
                class="rb-choice-input"
                type="radio"
                id={id + '-' + i}
                name={id}
                value={o.value}
                checked={value === o.value}
                disabled={o.disabled}
                aria-invalid={error ? 'true' : undefined}
                onChange={() => onChange(o.value)}
              />
            </label>
          ))}
        </div>
      </fieldset>
      {error && (
        <p class="rb-error" id={id + '-error'}>
          {error}
        </p>
      )}
    </div>
  );
}

function Text({
  id,
  label,
  value,
  error,
  hint,
  optional,
  onInput,
  ...rest
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  onInput: (v: string) => void;
  [key: string]: unknown;
}) {
  const described = [hint ? id + '-hint' : '', error ? id + '-error' : '']
    .filter(Boolean)
    .join(' ');
  return (
    <div class="rb-field">
      <label class="rb-field-label" for={id}>
        {label}
        {optional ? ' (optional)' : ' *'}
      </label>
      <input
        id={id}
        value={value}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={described || undefined}
        onInput={(e) => onInput(e.currentTarget.value)}
        {...rest}
      />
      {hint && <small id={id + '-hint'}>{hint}</small>}
      {error && (
        <p class="rb-error" id={id + '-error'}>
          {error}
        </p>
      )}
    </div>
  );
}

const blank: Answers = {
  name: '',
  number: '',
  branch: '',
  food: '',
  residence: '',
  ticket: '',
  phone: '',
  whatsapp: false,
  terms: false,
  privacy: false,
};
const randomId = () => crypto.randomUUID();

/** One year's registration form. The answers go to the Apps Script backend, never anywhere else. */
export default function YearForm({
  option,
  live,
  endpoint,
  googleClientId,
  termsHref,
  ticket,
  onEarlySoldOut,
  onRefresh,
  onClose,
}: {
  option: YearOption;
  live: Counts['years'][keyof Counts['years']] | undefined;
  endpoint: string;
  googleClientId: string;
  termsHref: string;
  ticket: 'early' | 'regular';
  onEarlySoldOut: () => void;
  onRefresh: () => void;
  onClose: () => void;
}) {
  const id = 'maitri-' + option.year;
  const [identity, setIdentity] = useState<GoogleIdentity | null>(null);
  const [values, setValues] = useState<Answers>({ ...blank, ticket });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Extract<RegisterResult, { ok: true }> | null>(null);
  const submissionId = useRef(randomId());
  const googleButton = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const [min, max] = option.numbers;
  const testSignIn = __RUBARU_FIXTURES__ && googleClientId === 'test-client';
  const earlyGone = !!live?.earlySoldOut;
  const set = <K extends keyof Answers>(key: K, value: Answers[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  useEffect(() => setValues((v) => ({ ...v, ticket })), [ticket]);
  useEffect(() => {
    if (earlyGone && values.ticket === 'early') set('ticket', '');
  }, [earlyGone]);
  useEffect(() => heading.current?.focus(), [option.year, done]);

  const accept = (next: GoogleIdentity | null) => {
    if (!next) return setNotice('Google sign-in did not return an account. Please try again.');
    if (!next.email.endsWith('@' + DOMAIN))
      return setNotice('Sign in with your @' + DOMAIN + ' Google account, not ' + next.email + '.');
    setNotice('');
    setIdentity(next);
    setValues((v) => (v.name ? v : { ...v, name: next.name }));
  };
  useEffect(() => {
    if (identity || testSignIn || done) return;
    let cancelled = false;
    loadGoogle()
      .then(() => {
        const gid = (window as any).google.accounts.id;
        if (cancelled || !googleButton.current) return;
        gid.initialize({
          client_id: googleClientId,
          callback: (r: { credential: string }) => accept(readCredential(r.credential)),
          hd: DOMAIN,
          ux_mode: 'popup',
        });
        gid.renderButton(googleButton.current, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: 'continue_with',
          width: Math.min(320, googleButton.current.clientWidth || 320),
        });
      })
      .catch(() => setNotice('Google sign-in could not load. Check your connection and reload.'));
    return () => {
      cancelled = true;
    };
  }, [identity, done]);

  function validate() {
    const e: Record<string, string> = {};
    if (!identity) e.signin = 'Sign in with your college Google account.';
    if (!values.name.trim()) e.name = 'Enter your full name.';
    if (!/^\d{4}$/.test(values.number) || +values.number < min || +values.number > max)
      e.number = `Enter your ${option.label} registration number (${min}–${max}).`;
    if (!values.branch.trim()) e.branch = 'Enter your branch or department.';
    if (!values.food) e.food = 'Choose a food preference.';
    if (!values.residence) e.residence = 'Choose hostel or day scholar.';
    if (!values.ticket) e.ticket = 'Choose a pass.';
    const phone = values.phone.replace(/[\s()-]/g, '');
    if (values.whatsapp && !/^(?:\+?91|0)?[6-9]\d{9}$/.test(phone))
      e.phone = 'Enter your 10-digit WhatsApp number, with or without +91.';
    if (!values.terms) e.terms = 'Accept the Terms & Conditions to register.';
    if (!values.privacy) e.privacy = 'Accept the privacy notice to register.';
    return e;
  }

  async function submit(event: Event) {
    event.preventDefault();
    if (busy) return;
    const found = validate();
    setErrors(found);
    setNotice('');
    if (Object.keys(found).length) {
      requestAnimationFrame(() => summary.current?.focus());
      return;
    }
    setBusy(true);
    const honeypot = (event.currentTarget as HTMLFormElement).elements.namedItem(
      'website',
    ) as HTMLInputElement | null;
    const result = await submitRegistration(endpoint, {
      year: option.year,
      submissionId: submissionId.current,
      idToken: identity!.credential,
      answers: {
        ...values,
        phone: values.whatsapp ? values.phone : '',
        name: values.name.trim(),
        branch: values.branch.trim(),
      },
      website: honeypot?.value || '',
    });
    setBusy(false);
    if (result.ok) {
      setDone(result);
      onRefresh();
      return;
    }
    if (result.code === 'early_sold_out') {
      onRefresh();
      onEarlySoldOut();
      return;
    }
    if (result.code === 'auth') setIdentity(null);
    if (result.code === 'sold_out' || result.code === 'closed') onRefresh();
    setNotice(result.message);
  }

  if (done)
    return (
      <section class="maitri-form rb-glass rb-glass--strong" aria-labelledby={id + '-title'}>
        <p class="meta rb-eyebrow">{option.label} · Registration ID</p>
        <h2 class="heading-lg" id={id + '-title'} tabIndex={-1} ref={heading}>
          {done.registrationId}
        </h2>
        <p class="body-lg" role="status">
          {done.duplicate
            ? 'You had already registered with this Google account. Your existing request is below.'
            : CONFIRMATION}
        </p>
        <dl class="maitri-summary">
          <div>
            <dt class="meta">Year</dt>
            <dd>{done.year}</dd>
          </div>
          <div>
            <dt class="meta">Pass requested</dt>
            <dd>
              {done.ticket}
              {done.amount ? ' · ₹' + done.amount : ''}
            </dd>
          </div>
          <div>
            <dt class="meta">Status</dt>
            <dd>
              {done.status === 'AWAITING_OFFLINE_PAYMENT'
                ? 'Eligible · awaiting offline payment'
                : done.status === 'PAID_CONFIRMED'
                  ? 'Confirmed'
                  : 'Eligibility check pending'}
            </dd>
          </div>
        </dl>
        <p class="body-sm">
          Next: the organisers verify your eligibility, then coordinate your offline payment through
          the official event channels. Keep your registration ID. Never share OTPs, UPI PINs or
          passwords with anyone.
        </p>
        <button type="button" class="rb-btn rb-btn--outline" onClick={onClose}>
          <span>Done</span>
        </button>
      </section>
    );

  const errorList = Object.entries(errors);
  return (
    <section class="maitri-form rb-glass rb-glass--strong" aria-labelledby={id + '-title'}>
      <div class="maitri-form-head">
        <div>
          <p class="meta rb-eyebrow">
            Registration numbers {min}–{max}
          </p>
          <h2 class="heading-md" id={id + '-title'} tabIndex={-1} ref={heading}>
            {option.label.toUpperCase()} REGISTRATION FORM
          </h2>
        </div>
        <button type="button" class="payment-edit" onClick={onClose}>
          Change year
        </button>
      </div>
      <form class="rb-form" noValidate onSubmit={submit} aria-describedby={id + '-note'}>
        <p class="body-sm" id={id + '-note'}>
          No payment is collected here. Fields marked * are required.
        </p>
        {errorList.length > 0 && (
          <div class="rb-notice rb-error" role="alert" tabIndex={-1} ref={summary}>
            <p>Check these details:</p>
            <ul>
              {errorList.map(([field, text]) => (
                <li key={field}>
                  <a href={'#' + id + '-' + field}>{text}</a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div class="rb-field" id={id + '-signin'} tabIndex={-1}>
          <span class="rb-field-label">College Google account *</span>
          {identity ? (
            <p class="body-sm maitri-signed-in">
              Signed in as <strong>{identity.email}</strong>{' '}
              <button type="button" class="payment-edit" onClick={() => setIdentity(null)}>
                Use another account
              </button>
            </p>
          ) : testSignIn ? (
            <button
              type="button"
              class="rb-btn rb-btn--outline"
              onClick={() => {
                const email = (window as any).__MAITRI_TEST_EMAIL || 'fresher@' + DOMAIN;
                const payload = btoa(JSON.stringify({ email, name: 'Test Student' }))
                  .replace(/\+/g, '-')
                  .replace(/\//g, '_')
                  .replace(/=+$/, '');
                accept(readCredential('test.' + payload + '.sig'));
              }}
            >
              <span>Continue with Google (test)</span>
            </button>
          ) : (
            <div ref={googleButton} class="maitri-google" />
          )}
          <small>
            Use your @{DOMAIN} account. We use it to verify that you are an IIIT Kalyani student.
          </small>
          {errors.signin && <p class="rb-error">{errors.signin}</p>}
        </div>
        <Text
          id={id + '-name'}
          label="Full name"
          value={values.name}
          error={errors.name}
          onInput={(v) => set('name', v)}
          autoComplete="name"
          maxLength={120}
          required
        />
        <Text
          id={id + '-number'}
          label="Registration number"
          value={values.number}
          error={errors.number}
          hint={`Your 4-digit college registration number (${min}–${max}).`}
          onInput={(v) => set('number', v.replace(/\D/g, '').slice(0, 4))}
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          required
        />
        <Text
          id={id + '-branch'}
          label="Branch / department"
          value={values.branch}
          error={errors.branch}
          onInput={(v) => set('branch', v)}
          maxLength={80}
          required
        />
        <Choices
          id={id + '-food'}
          label="Food preference"
          value={values.food}
          error={errors.food}
          onChange={(v) => set('food', v)}
          options={[
            { value: 'Vegetarian', text: 'Vegetarian' },
            { value: 'Non-vegetarian', text: 'Non-Vegetarian' },
          ]}
        />
        <Choices
          id={id + '-residence'}
          label="Hostel / day scholar"
          value={values.residence}
          error={errors.residence}
          onChange={(v) => set('residence', v)}
          options={[
            { value: 'Hostel', text: 'Hostel' },
            { value: 'Day scholar', text: 'Day Scholar' },
          ]}
        />
        <Choices
          id={id + '-ticket'}
          label="Pass"
          value={values.ticket}
          error={errors.ticket}
          onChange={(v) => set('ticket', v as Answers['ticket'])}
          options={[
            {
              value: 'early',
              text: `Early Bird · ₹${live?.early.price ?? option.early.price}`,
              note: earlyGone
                ? 'Sold out'
                : live
                  ? live.early.remaining + ' of ' + live.early.capacity + ' left'
                  : option.early.capacity + ' passes',
              disabled: earlyGone,
            },
            {
              value: 'regular',
              text: `Regular · ₹${live?.regular.price ?? option.regular.price}`,
              note: live
                ? live.regular.remaining + ' of ' + live.regular.capacity + ' left'
                : option.regular.capacity + ' passes',
            },
          ]}
        />
        <Text
          id={id + '-phone'}
          label="WhatsApp number"
          value={values.phone}
          error={errors.phone}
          hint="Only needed if you opt into the WhatsApp group. Otherwise, updates go to your college email."
          optional={!values.whatsapp}
          required={values.whatsapp}
          onInput={(v) => set('phone', v)}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={16}
        />
        <div class="rb-field">
          <label class="rb-check rb-check-optional" for={id + '-whatsapp'}>
            <input
              id={id + '-whatsapp'}
              type="checkbox"
              checked={values.whatsapp}
              onChange={(e) => set('whatsapp', e.currentTarget.checked)}
            />
            <span>
              {WHATSAPP_GROUP} (Optional. You can register without joining; you will still be
              contacted by email about your payment.)
            </span>
          </label>
          <small>
            To opt out later, email{' '}
            <a href="mailto:iiitkalyanifreshers@gmail.com?subject=MAITRI%20WhatsApp%20opt-out">
              iiitkalyanifreshers@gmail.com
            </a>{' '}
            with your registration ID.
          </small>
        </div>
        <div class="rb-field">
          <label class="rb-check rb-check-required" for={id + '-terms'}>
            <input
              id={id + '-terms'}
              type="checkbox"
              checked={values.terms}
              aria-invalid={errors.terms ? 'true' : undefined}
              onChange={(e) => set('terms', e.currentTarget.checked)}
            />
            <span>
              I have read and agree to the{' '}
              <a href={termsHref} target="_blank" rel="noopener">
                RUBARU: MAITRI Terms &amp; Conditions
              </a>
              . *
            </span>
          </label>
          {errors.terms && <p class="rb-error">{errors.terms}</p>}
        </div>
        <div class="rb-field">
          <label class="rb-check rb-check-required" for={id + '-privacy'}>
            <input
              id={id + '-privacy'}
              type="checkbox"
              checked={values.privacy}
              aria-invalid={errors.privacy ? 'true' : undefined}
              onChange={(e) => set('privacy', e.currentTarget.checked)}
            />
            <span>
              I have read the{' '}
              <a href="/privacy-policy/" target="_blank" rel="noopener">
                Privacy Policy
              </a>{' '}
              and agree that the organisers may use these details to verify my eligibility and
              manage my registration. *
            </span>
          </label>
          {errors.privacy && <p class="rb-error">{errors.privacy}</p>}
        </div>
        <div class="maitri-hp" aria-hidden="true">
          <label>
            Leave this empty
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        {notice && (
          <p class="rb-notice rb-error" role="alert">
            {notice}
          </p>
        )}
        <button
          type="submit"
          class="rb-btn rb-btn--accent rb-submit"
          disabled={busy}
          aria-busy={busy || undefined}
        >
          <span>{busy ? 'Submitting…' : 'Submit registration'}</span>
        </button>
      </form>
    </section>
  );
}
