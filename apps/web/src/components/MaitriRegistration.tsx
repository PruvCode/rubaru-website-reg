import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import maitri from '../../../../config/maitri.json';
import { type Counts, fetchCounts, type YearKey } from '../lib/counters';
import YearForm from './YearForm';

export interface YearOption {
  year: YearKey;
  label: string;
  numbers: [number, number];
  early: { price: number; capacity: number };
  regular: { price: number; capacity: number };
}

const REFRESH_MS = 20000;
const rupees = (n: number) => '₹' + n.toLocaleString('en-IN');
const updated = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  }) + ' IST';

function Counter({
  name,
  price,
  capacity,
  sold,
  salesClosed = false,
}: {
  name: string;
  price: number;
  capacity: number;
  sold: number | null;
  salesClosed?: boolean;
}) {
  const left = sold === null ? null : Math.max(capacity - sold, 0);
  return (
    <div class="maitri-counter" data-sold-out={salesClosed || left === 0 || undefined}>
      <div class="maitri-counter-head">
        <span class="meta">{name}</span>
        <span class="heading-sm">{rupees(price)}</span>
      </div>
      {salesClosed && <p class="meta maitri-tier-closed">SOLD OUT</p>}
      <p class="maitri-counter-sold">
        {sold === null ? (
          <span class="body-sm">Confirmed count temporarily unavailable</span>
        ) : (
          <>
            <strong>{sold}</strong> {salesClosed ? 'confirmed passes' : `/ ${capacity} SOLD`}
          </>
        )}
      </p>
      <div class="maitri-bar" aria-hidden="true">
        <span
          style={{
            width: sold === null ? '0%' : (Math.min(sold, capacity) / capacity) * 100 + '%',
          }}
        />
      </div>
      <p class="body-sm maitri-counter-left">
        {salesClosed
          ? 'Early Bird sales have ended. No more Early Bird passes are available.'
          : left === null
            ? 'Capacity: ' + capacity + ' passes'
            : left === 0
              ? 'Sold out'
              : sold + ' of ' + capacity + ' sold · ' + left + ' remaining'}
      </p>
    </div>
  );
}

/**
 * Year cards with live SOLD counters (organiser-confirmed passes only) and the on-page year
 * forms. Everything a student enters is posted to the organisers' Apps Script backend.
 */
export default function MaitriRegistration({
  years,
  endpoint,
  googleClientId,
  termsHref,
  deadline,
}: {
  years: YearOption[];
  endpoint: string | null;
  googleClientId: string | null;
  termsHref: string;
  /** ISO time registration closes (IST offset); the Worker and Script C enforce the same time. */
  deadline?: string;
}) {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [failed, setFailed] = useState(false);
  const [clientId, setClientId] = useState(googleClientId);
  const [enabled, setEnabled] = useState(__RUBARU_FIXTURES__);
  const [open, setOpen] = useState<{ year: YearKey; ticket: 'early' | 'regular' } | null>(null);
  const [soldOut, setSoldOut] = useState<YearOption | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const formSlot = useRef<HTMLDivElement>(null);
  const pastDeadline = !!deadline && Date.now() > Date.parse(deadline);
  const ready = !!endpoint && !!clientId && enabled && !pastDeadline;

  const refresh = useCallback(async () => {
    if (!endpoint) return;
    const [next, config] = await Promise.all([
      fetchCounts(endpoint),
      __RUBARU_FIXTURES__
        ? null
        : fetch(endpoint + '/config', {
            cache: 'no-store',
            credentials: 'omit',
            signal: AbortSignal.timeout(30000),
          })
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null),
    ]);
    if (!__RUBARU_FIXTURES__) {
      setClientId(
        config?.ok === true && typeof config.googleClientId === 'string'
          ? config.googleClientId
          : null,
      );
      setEnabled(config?.ok === true && (config.mode === 'staging' || config.mode === 'open'));
    }
    setCounts(next);
    setFailed(!next || (!__RUBARU_FIXTURES__ && config?.ok !== true));
  }, [endpoint]);

  useEffect(() => {
    if (!endpoint) return;
    let timer = 0;
    let stopped = false;
    const load = async () => {
      window.clearTimeout(timer);
      await refresh();
      if (!stopped && document.visibilityState === 'visible')
        timer = window.setTimeout(load, REFRESH_MS);
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') load();
      else window.clearTimeout(timer);
    };
    load();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [endpoint, refresh]);

  useLayoutEffect(() => {
    const d = dialog.current;
    if (soldOut && d && !d.open) d.showModal();
  }, [soldOut]);

  const show = (year: YearKey, ticket: 'early' | 'regular') => {
    setOpen({ year, ticket });
    requestAnimationFrame(() => formSlot.current?.scrollIntoView({ block: 'start' }));
  };
  const close = () => dialog.current?.close();
  const active = open && years.find((y) => y.year === open.year);

  return (
    <section class="maitri-reg" aria-label="Choose your registration">
      {maitri.earlyBirdSalesClosed && !__RUBARU_FIXTURES__ && (
        <aside class="maitri-note maitri-sales-announcement" aria-label="Ticket sales update">
          <h2 class="heading-sm">EARLY BIRD? YOU MISSED IT. 👀</h2>
          <p>Both First Year and Second Year Early Bird passes are sold out.</p>
          <p class="meta">
            {ready &&
            counts &&
            Object.values(counts.years).some(
              (y) => y.open && y.regular.salesOpen !== false && y.regular.remaining > 0,
            )
              ? 'REGULAR REGISTRATIONS ARE NOW OPEN.'
              : counts && Object.values(counts.years).every((y) => !y.open)
                ? 'REGISTRATIONS CURRENTLY CLOSED.'
                : failed
                  ? 'Regular availability is temporarily unavailable.'
                  : 'Checking Regular pass availability…'}
          </p>
        </aside>
      )}
      <p class="maitri-note body-sm" role="note">
        Registration is completed online. Payments are coordinated separately by authorized event
        organizers. No payment is collected on this website.
      </p>
      {pastDeadline && (
        <div class="maitri-closed rb-glass rb-glass--strong" role="status">
          <h2 class="heading-md">REGISTRATIONS CLOSED</h2>
          <p class="body-lg">
            Registration for RUBARU: MAITRI closed on 23 October 2026 at 11:59 PM IST.
          </p>
        </div>
      )}
      <div class="maitri-years">
        {years.map((y) => {
          const live = counts?.years[y.year];
          const closed = live ? !live.open : false;
          const state = pastDeadline
            ? 'Registrations closed'
            : !live && !__RUBARU_FIXTURES__
              ? failed
                ? 'Availability unavailable'
                : 'Checking availability'
              : live?.soldOut
                ? 'Registrations sold out'
                : closed
                  ? 'Registration closed'
                  : !ready
                    ? 'Opening soon'
                    : live?.earlySoldOut
                      ? 'Early Bird sold out'
                      : null;
          const usable =
            ready &&
            !live?.soldOut &&
            !closed &&
            (__RUBARU_FIXTURES__ ||
              (!!live && live.regular.salesOpen !== false && live.regular.remaining > 0));
          return (
            <article
              key={y.year}
              class="maitri-card rb-glass rb-glass--strong"
              aria-labelledby={'maitri-card-' + y.year}
              data-year={y.year}
            >
              <p class="meta rb-eyebrow">
                Registration numbers {y.numbers[0]}–{y.numbers[1]}
              </p>
              <h2 class="heading-md" id={'maitri-card-' + y.year}>
                {y.label.toUpperCase()} REGISTRATION
              </h2>
              {state && (
                <span
                  class={
                    'rb-pill rb-pill--' + (state === 'Early Bird sold out' ? 'closing' : 'soon')
                  }
                >
                  <span>{state}</span>
                </span>
              )}
              <div class="maitri-counters">
                <Counter
                  name={y.label + ' Early Bird'}
                  price={live?.early.price ?? y.early.price}
                  capacity={live?.early.capacity ?? y.early.capacity}
                  sold={live ? live.early.sold : null}
                  salesClosed={
                    (maitri.earlyBirdSalesClosed && !__RUBARU_FIXTURES__) || live?.earlySoldOut
                  }
                />
                <Counter
                  name={y.label + ' Regular'}
                  price={live?.regular.price ?? y.regular.price}
                  capacity={live?.regular.capacity ?? y.regular.capacity}
                  sold={live ? live.regular.sold : null}
                />
              </div>
              {usable && maitri.earlyBirdSalesClosed && !__RUBARU_FIXTURES__ && (
                <p class="meta">REGULAR PASSES AVAILABLE</p>
              )}
              <button
                type="button"
                class="rb-btn rb-btn--accent rb-btn--block"
                disabled={!usable}
                aria-expanded={open?.year === y.year}
                aria-controls="maitri-form-slot"
                onClick={(e) => {
                  if (maitri.earlyBirdSalesClosed && !__RUBARU_FIXTURES__) {
                    show(y.year, 'regular');
                  } else if (live?.earlySoldOut) {
                    opener.current = e.currentTarget;
                    setSoldOut(y);
                  } else show(y.year, 'early');
                }}
              >
                <span>
                  {usable
                    ? maitri.earlyBirdSalesClosed && !__RUBARU_FIXTURES__
                      ? 'Register for ' + rupees(live?.regular.price ?? y.regular.price)
                      : 'Register now'
                    : state || 'Register now'}
                </span>
              </button>
            </article>
          );
        })}
      </div>
      <p class="body-sm maitri-updated" aria-live="polite">
        {!endpoint
          ? 'Live pass counts appear here once registration opens.'
          : counts
            ? 'Live availability · updated ' +
              updated(counts.updatedAt) +
              (failed ? ' (reconnecting…)' : '') +
              '.'
            : failed
              ? 'Live availability is temporarily unavailable.'
              : 'Checking live availability…'}{' '}
        A pass counts as sold only after the organizers confirm your offline payment.
      </p>
      <div id="maitri-form-slot" ref={formSlot}>
        {active && endpoint && clientId && (
          <YearForm
            key={active.year}
            option={active}
            live={counts?.years[active.year]}
            endpoint={endpoint}
            googleClientId={clientId}
            termsHref={termsHref}
            ticket={open!.ticket}
            onEarlySoldOut={() => setSoldOut(active)}
            onRefresh={refresh}
            onClose={() => setOpen(null)}
          />
        )}
      </div>
      <dialog
        ref={dialog}
        class="maitri-dialog rb-glass rb-glass--strong"
        aria-labelledby="maitri-soldout-title"
        onClose={() => {
          setSoldOut(null);
          opener.current?.focus();
          opener.current = null;
        }}
      >
        {soldOut && (
          <>
            <h2 class="heading-md" id="maitri-soldout-title">
              {soldOut.label.toUpperCase()} EARLY BIRD — SOLD OUT!
            </h2>
            <p class="body-lg">
              All {counts?.years[soldOut.year].early.capacity ?? soldOut.early.capacity}{' '}
              {soldOut.label} Early Bird passes are sold out. You can continue with a Regular Pass
              for {rupees(counts?.years[soldOut.year].regular.price ?? soldOut.regular.price)}.
            </p>
            <div class="maitri-dialog-actions">
              <button
                type="button"
                class="rb-btn rb-btn--accent"
                onClick={() => {
                  const year = soldOut.year;
                  opener.current = null;
                  close();
                  show(year, 'regular');
                }}
              >
                <span>Continue with Regular Pass</span>
              </button>
              <button type="button" class="rb-btn rb-btn--outline" onClick={close}>
                <span>Go back</span>
              </button>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
