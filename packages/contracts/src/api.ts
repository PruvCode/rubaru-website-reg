/**
 * The registration + payment API contract. The browser and the server import these same schemas,
 * so a request the form accepts is a request the server accepts, and responses are checked on arrival.
 *
 *   POST /api/registrations                 CreateRegistrationRequest → CreateRegistrationResponse
 *   PATCH /api/registrations/:id           CreateRegistrationRequest → CreateRegistrationResponse
 *   POST /api/registrations/:id/orders     {}                        → CreateRegistrationResponse
 *   POST /api/payments/verify               VerifyPaymentRequest      → RegistrationStatus
 *   GET  /api/registrations/:id             –                         → RegistrationStatus
 *   POST /api/webhooks/razorpay             (Razorpay → server only; see docs/PAYMENTS.md)
 *
 * Every error is an ApiErrorBody with a stable `code`.
 */
import * as v from 'valibot';
import { EMAIL } from './fields';

/* ── primitives ─────────────────────────────────────────────────────────────────────────── */

export const Slug = v.pipe(
  v.string(),
  v.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid slug'),
  v.maxLength(48),
);

export const PersonName = v.pipe(
  v.string('Enter your name'),
  v.trim(),
  v.minLength(2, 'Enter your full name'),
  v.maxLength(80, 'Name: at most 80 characters'),
  v.regex(/^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u, 'Use letters, spaces, dots, apostrophes or hyphens'),
);

export const Email = v.pipe(
  v.string('Enter your email'),
  v.trim(),
  v.toLowerCase(),
  v.maxLength(254, 'Email: at most 254 characters'),
  v.regex(EMAIL, 'Enter a valid email address'),
);

/** Indian mobile number, normalised to E.164 (+91XXXXXXXXXX), which is what Razorpay prefill expects. */
export const IndianMobile = v.pipe(
  v.string('Enter your mobile number'),
  v.trim(),
  v.transform((s) => s.replace(/[\s()-]/g, '').replace(/^(?:\+?91|0)(?=\d{10}$)/, '')),
  v.regex(/^[6-9]\d{9}$/, 'Enter a 10-digit Indian mobile number'),
  v.transform((s) => `+91${s}`),
);
/** Contact number is optional; when given it must be a valid Indian mobile. */
export const OptionalIndianMobile = v.pipe(
  v.optional(v.string(), ''),
  v.trim(),
  v.union([v.literal(''), IndianMobile], 'Enter a 10-digit Indian mobile number'),
);

/** Amounts are integers in the smallest currency unit (paise), exactly like Razorpay. */
export const Paise = v.pipe(v.number(), v.integer(), v.minValue(0));
export const Currency = v.literal('INR');

export const Id = v.pipe(v.string(), v.regex(/^[A-Za-z0-9_-]{6,64}$/));

/* ── create a registration ───────────────────────────────────────────────────────────────── */

export const CreateRegistrationRequest = v.object({
  eventSlug: Slug,
  botToken: v.optional(v.pipe(v.string(), v.maxLength(2048))),
  /** Google Sign-In ID token. The server takes the college email from this, never from the form. */
  googleCredential: v.optional(v.pipe(v.string(), v.maxLength(4096))),
  name: PersonName,
  /** Display only in live mode: the verified Google email always wins on the server. */
  email: v.optional(Email),
  phone: OptionalIndianMobile,
  /** Event-specific answers; validated server-side against the event's own field list. */
  answers: v.record(
    v.pipe(v.string(), v.maxLength(40)),
    v.union([v.pipe(v.string(), v.maxLength(2000)), v.boolean()]),
  ),
  /** Acceptance of the event Terms & Conditions (including the fee and refund policy). */
  consent: v.literal(true, 'Please accept the Terms & Conditions to continue'),
  /** Optional: prefer not to be featured in publicly shared photos or videos. */
  mediaOptOut: v.optional(v.boolean(), false),
});
export type CreateRegistrationRequest = v.InferOutput<typeof CreateRegistrationRequest>;
export type CreateRegistrationInput = v.InferInput<typeof CreateRegistrationRequest>;

/** Everything Razorpay Checkout needs, decided by the server (never by the browser). */
export const RazorpayOrder = v.object({
  provider: v.literal('razorpay'),
  keyId: v.pipe(v.string(), v.regex(/^rzp_(test|live)_[A-Za-z0-9]+$/)),
  orderId: v.pipe(v.string(), v.startsWith('order_')),
  amount: Paise,
  currency: Currency,
  /** Shown in Checkout. */
  name: v.string(),
  description: v.string(),
  prefill: v.object({ name: v.string(), email: v.string(), contact: v.string() }),
  notes: v.optional(v.record(v.string(), v.string())),
  expiresAt: v.optional(v.pipe(v.string(), v.isoTimestamp())),
});
export type RazorpayOrder = v.InferOutput<typeof RazorpayOrder>;

export const REGISTRATION_STATES = [
  'pending_payment',
  'confirmed',
  'payment_failed',
  'expired',
  'cancelled',
  /** A captured payment that could not be fulfilled automatically; organisers resolve it. */
  'payment_review',
] as const;
export type RegistrationState = (typeof REGISTRATION_STATES)[number];

export const CreateRegistrationResponse = v.object({
  registrationId: Id,
  status: v.picklist(REGISTRATION_STATES),
  accessToken: v.optional(v.pipe(v.string(), v.regex(/^[a-f0-9]{64}$/))),
  /** Present when a payable order is ready. An ambiguous order keeps a saved pending registration. */
  payment: v.optional(RazorpayOrder),
});
export type CreateRegistrationResponse = v.InferOutput<typeof CreateRegistrationResponse>;

/** 202: the student's eligibility awaits organiser verification. No seat, price or order exists yet. */
export const EligibilityPendingResponse = v.object({
  eligibility: v.literal('pending'),
  message: v.string(),
});
export type EligibilityPendingResponse = v.InferOutput<typeof EligibilityPendingResponse>;

/* ── verify a payment (after Checkout's success handler) ───────────────────────────────────── */

export const VerifyPaymentRequest = v.object({
  registrationId: Id,
  razorpay_payment_id: v.pipe(v.string(), v.startsWith('pay_'), v.maxLength(64)),
  razorpay_order_id: v.pipe(v.string(), v.startsWith('order_'), v.maxLength(64)),
  razorpay_signature: v.pipe(v.string(), v.regex(/^[a-f0-9]{64}$/)),
});
export type VerifyPaymentRequest = v.InferOutput<typeof VerifyPaymentRequest>;

/* ── status (verify response, status page, polling) ──────────────────────────────────────── */

export const RegistrationStatus = v.object({
  registrationId: Id,
  eventSlug: Slug,
  status: v.picklist(REGISTRATION_STATES),
  /** Shown on the status page and in the confirmation email. */
  ticket: v.optional(v.object({ code: v.pipe(v.string(), v.maxLength(32)) })),
  amount: v.optional(Paise),
  currency: v.optional(Currency),
  paidAt: v.optional(v.pipe(v.string(), v.isoTimestamp())),
  paymentAvailability: v.optional(v.picklist(['disabled', 'available'])),
  /** When an unpaid seat hold is released. */
  holdExpiresAt: v.optional(v.pipe(v.string(), v.isoTimestamp())),
  /** The payer-facing reason when payment failed (Razorpay's error description). */
  reason: v.optional(v.string()),
  payment: v.optional(RazorpayOrder),
  /** Private pending-registration details for authenticated resume/edit. */
  attendee: v.optional(CreateRegistrationRequest),
});
export type RegistrationStatus = v.InferOutput<typeof RegistrationStatus>;

/* ── errors ───────────────────────────────────────────────────────────────────────────── */

export const ERROR_CODES = [
  'invalid_request', // 400: failed validation (see `field`)
  'event_not_found', // 404
  'registration_closed', // 409: the event is not open (status, deadline or capacity)
  'already_registered', // 409: this student or registration number already has a registration
  'fee_not_configured', // 409: the organisers have not set the fee yet
  'payment_verification_failed', // 400: signature mismatch
  'not_found', // 404: unknown registration id
  'rate_limited', // 429
  'upstream_unavailable', // 502/503: Razorpay or storage is down
  'internal', // 500
  'unauthorized',
  'forbidden',
  'configuration_required',
  'conflict',
] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];

export const ApiErrorBody = v.object({
  error: v.object({
    code: v.picklist(ERROR_CODES),
    message: v.string(),
    /** The request field the error is about, when it is about one. */
    field: v.optional(v.string()),
    /** Correlates with server logs. */
    requestId: v.optional(v.string()),
  }),
});
export type ApiErrorBody = v.InferOutput<typeof ApiErrorBody>;

/** Request headers both sides agree on. */
export const HEADERS = {
  /** Lets the server return the same registration if the visitor double-submits. */
  idempotency: 'Idempotency-Key',
  requestId: 'X-Request-Id',
} as const;
