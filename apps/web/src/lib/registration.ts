import type { YearKey } from './counters';

/** What the student enters. The Apps Script backend re-validates every field. */
export interface Answers {
  name: string;
  number: string;
  branch: string;
  food: string;
  residence: string;
  ticket: 'early' | 'regular' | '';
  phone: string;
  whatsapp: boolean;
  terms: boolean;
  privacy: boolean;
}
export type RegisterResult =
  | {
      ok: true;
      registrationId: string;
      status: string;
      year: string;
      ticket: string;
      amount: number | string;
      message?: string;
      duplicate?: boolean;
    }
  | {
      ok: false;
      code:
        | 'invalid'
        | 'auth'
        | 'not_college'
        | 'not_eligible'
        | 'already_registered'
        | 'number_registered'
        | 'idempotency_conflict'
        | 'unavailable'
        | 'rate_limited'
        | 'closed'
        | 'sold_out'
        | 'early_sold_out'
        | 'error'
        | 'network';
      message: string;
      regularPrice?: number;
    };

export interface GoogleIdentity {
  credential: string;
  email: string;
  name: string;
}
/** Display-only read of a Google ID token. Only the server's verification is trusted. */
export function readCredential(credential: string): GoogleIdentity | null {
  try {
    const payload = credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const claims = JSON.parse(decodeURIComponent(escape(atob(payload))));
    return typeof claims.email === 'string'
      ? { credential, email: claims.email.toLowerCase(), name: String(claims.name || '') }
      : null;
  } catch {
    return null;
  }
}

/**
 * Same-origin Worker verifies Google identity and signs the server-to-server intake request.
 */
export async function submitRegistration(
  endpoint: string,
  body: {
    year: YearKey;
    submissionId: string;
    idToken: string;
    answers: Answers;
    website: string;
  },
): Promise<RegisterResult> {
  try {
    const response = await fetch(endpoint + '/registrations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...body,
        requestId: body.submissionId,
        year: body.year.toUpperCase(),
      }),
      credentials: 'omit',
      signal: AbortSignal.timeout(45000),
    });
    const data = await response.json();
    if (data && typeof data.ok === 'boolean') {
      if (!data.ok) data.code = String(data.code || 'error').toLowerCase();
      return data as RegisterResult;
    }
  } catch {
    // Fall through: unreachable, timed out or not JSON.
  }
  return {
    ok: false,
    code: 'network',
    message:
      'We could not reach the registration server. Your answers are still here; please try again.',
  };
}

const GIS = 'https://accounts.google.com/gsi/client';
let gisLoading: Promise<void> | null = null;
/** Loads Google Identity Services once. */
export function loadGoogle(): Promise<void> {
  if ((window as any).google?.accounts?.id) return Promise.resolve();
  gisLoading ||= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = GIS;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gisLoading = null;
      reject(new Error('Google sign-in could not load'));
    };
    document.head.appendChild(script);
  });
  return gisLoading;
}
