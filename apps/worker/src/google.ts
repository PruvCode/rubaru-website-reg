/**
 * Google ID token verification (RS256) following Google's requirements: signature against Google's
 * published keys, iss, aud = this site's OAuth client, exp, and a verified email.
 * https://developers.google.com/identity/gsi/web/guides/verify-google-id-token
 */
export const GOOGLE_JWKS = 'https://www.googleapis.com/oauth2/v3/certs';
const ISSUERS = new Set(['accounts.google.com', 'https://accounts.google.com']);
const SKEW_S = 60;

let cache: { url: string; keys: Map<string, CryptoKey>; expires: number } | null = null;

function b64url(part: string): Uint8Array<ArrayBuffer> {
  const b64 = part.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((part.length + 3) % 4);
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}
function json(part: string): any {
  return JSON.parse(new TextDecoder().decode(b64url(part)));
}

async function keys(url: string, now: number, refresh: boolean) {
  if (!refresh && cache && cache.url === url && cache.expires > now) return cache.keys;
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error('Google keys unavailable: ' + response.status);
  const body = (await response.json()) as { keys: (JsonWebKey & { kid: string })[] };
  const imported = new Map<string, CryptoKey>();
  for (const jwk of body.keys)
    if (jwk.kty === 'RSA' && jwk.kid)
      imported.set(
        jwk.kid,
        await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']),
      );
  const maxAge = Number(/max-age=(\d+)/.exec(response.headers.get('cache-control') || '')?.[1] || 3600);
  cache = { url, keys: imported, expires: now + Math.min(maxAge, 86400) * 1000 };
  return imported;
}

export interface GoogleIdentity {
  email: string;
  name: string;
}

/** Returns the verified identity, or null for any invalid, expired or foreign token. */
export async function verifyGoogleIdToken(
  token: unknown,
  clientId: string,
  options: { jwksUrl?: string; now?: number } = {},
): Promise<GoogleIdentity | null> {
  const now = options.now ?? Date.now();
  if (typeof token !== 'string' || token.length > 4096) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  let header: any;
  let claims: any;
  try {
    header = json(parts[0]);
    claims = json(parts[1]);
  } catch {
    return null;
  }
  if (!header || !claims || header.alg !== 'RS256' || typeof header.kid !== 'string') return null;
  const url = options.jwksUrl || GOOGLE_JWKS;
  let key = (await keys(url, now, false)).get(header.kid);
  if (!key) key = (await keys(url, now, true)).get(header.kid); // Google rotates keys.
  if (!key) return null;
  let valid = false;
  try { valid = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    b64url(parts[2]),
    new TextEncoder().encode(parts[0] + '.' + parts[1]),
  ); } catch { return null; }
  if (!valid) return null;
  const audience = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  const nowS = now / 1000;
  if (!ISSUERS.has(claims.iss)) return null;
  if (!clientId || !audience.includes(clientId)) return null;
  if ((audience.length > 1 || claims.azp !== undefined) && claims.azp !== clientId) return null;
  if (claims.hd !== 'iiitkalyani.ac.in' || typeof claims.sub !== 'string' || !claims.sub) return null;
  if (typeof claims.exp !== 'number' || claims.exp + SKEW_S < nowS) return null;
  if (typeof claims.iat === 'number' && claims.iat - SKEW_S > nowS) return null;
  if (claims.email_verified !== true && claims.email_verified !== 'true') return null;
  if (typeof claims.email !== 'string') return null;
  return { email: claims.email.trim().toLowerCase(), name: String(claims.name || '').slice(0, 120) };
}

/** Test hook: forget cached keys. */
export function resetGoogleKeys() {
  cache = null;
}
