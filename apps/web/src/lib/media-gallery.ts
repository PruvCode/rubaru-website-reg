type Item = {
  id: string;
  event: string;
  eventTitle: string;
  kind: 'photo' | 'video';
  src: string;
  poster?: string;
  ratio: string;
  alt: string;
  caption?: string;
  credit?: string;
};
export function video(url: string) {
  const u = new URL(url, location.href);
  if (u.protocol !== 'https:' && u.origin !== location.origin) throw new Error('Use HTTPS media');
  const yt = ['www.youtube.com', 'youtube.com', 'youtu.be', 'www.youtube-nocookie.com'].includes(
    u.hostname,
  );
  if (yt) {
    const id =
      u.hostname === 'youtu.be'
        ? u.pathname.slice(1)
        : u.searchParams.get('v') || u.pathname.split('/').pop();
    if (!/^[\w-]{11}$/.test(id || '')) throw new Error('Invalid video ID');
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1';
    f.title = 'Event video';
    f.allow = 'autoplay; fullscreen';
    f.allowFullscreen = true;
    return f;
  }
  if (!/\.mp4$/i.test(u.pathname)) throw new Error('Use a YouTube link or MP4');
  const v = document.createElement('video');
  v.src = u.href;
  v.controls = true;
  v.autoplay = true;
  v.playsInline = true;
  return v;
}
export function mountMedia(root: HTMLElement) {
  const items: Item[] = JSON.parse(root.querySelector('[data-media-items]')?.textContent || '[]');
  const events: { slug: string; title: string }[] = JSON.parse(
    root.querySelector('[data-media-events]')!.textContent!,
  );
  const tiles = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-media-id]'));
  const dialog = root.querySelector<HTMLDialogElement>('dialog'),
    view = root.querySelector<HTMLElement>('[data-view]');
  let visible = items,
    index = 0,
    opener: HTMLElement | undefined,
    start = 0;
  const linkable = !root.hasAttribute('data-featured');
  const query = () => (linkable ? new URLSearchParams(location.search).get('event') || '' : '');
  function filter(value: string) {
    visible = items.filter((m) => !value || m.event === value);
    for (const t of tiles) t.hidden = !!value && t.dataset.event !== value;
    root.querySelectorAll<HTMLAnchorElement>('[data-filter]').forEach((t) => {
      if (t.dataset.filter === value) t.setAttribute('aria-current', 'page');
      else t.removeAttribute('aria-current');
    });
    const label = root.querySelector<HTMLElement>('[data-filter-label]')!;
    label.hidden = !value;
    label.textContent = events.find((e) => e.slug === value)?.title || 'Event media';
    root.querySelector<HTMLElement>('[data-filter-empty]')!.hidden = !(
      items.length && !visible.length
    );
  }
  filter(query());
  for (const a of root.querySelectorAll<HTMLAnchorElement>('[data-filter]'))
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const u = new URL(a.href);
      history.pushState(null, '', u.pathname + u.search);
      filter(a.dataset.filter || '');
    });
  function show(i: number) {
    if (!dialog || !view || !visible.length) return;
    index = (i + visible.length) % visible.length;
    const m = visible[index];
    const [w, h] = m.ratio.split('/').map(Number);
    dialog.querySelector<HTMLElement>('.rb-lb-card')!.style.setProperty('--ratio', String(w / h));
    view.replaceChildren();
    if (m.kind === 'photo') {
      const image = new Image();
      image.src = m.src;
      image.alt = m.alt;
      image.decoding = 'async';
      view.append(image);
    } else {
      const play = document.createElement('button');
      play.className = 'rb-btn rb-btn--primary';
      play.textContent = 'Play video';
      if (m.poster) {
        const image = new Image();
        image.src = m.poster;
        image.alt = m.alt;
        view.append(image);
      }
      play.onclick = () => {
        try {
          view.replaceChildren(video(m.src));
        } catch (e) {
          view.textContent = (e as Error).message;
        }
      };
      view.append(play);
    }
    root.querySelector('[data-caption]')!.textContent = [m.eventTitle, m.caption, m.credit]
      .filter(Boolean)
      .join(' · ');
    root.querySelector('[data-count]')!.textContent = index + 1 + ' / ' + visible.length;
    root.querySelector('[data-count]')!.setAttribute('aria-live', 'polite');
    if (linkable)
      history.replaceState(null, '', location.pathname + location.search + '#m-' + m.id);
    for (const k of [-1, 1]) {
      const n = visible[(index + k + visible.length) % visible.length];
      if (n !== m && n.kind === 'photo') new Image().src = n.src;
    }
  }
  function open(id: string, from?: HTMLElement) {
    const i = visible.findIndex((m) => m.id === id);
    if (i < 0 || !dialog) return;
    opener = from || tiles.find((t) => t.dataset.mediaId === id);
    show(i);
    if (!dialog.open) dialog.showModal();
  }
  for (const t of tiles) t.onclick = () => open(t.dataset.mediaId!, t);
  if (dialog) {
    root.querySelector<HTMLButtonElement>('[data-close]')!.onclick = () => dialog.close();
    root.querySelector<HTMLButtonElement>('[data-prev]')!.onclick = () => show(index - 1);
    root.querySelector<HTMLButtonElement>('[data-next]')!.onclick = () => show(index + 1);
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        const controls = Array.from(
          dialog!.querySelectorAll<HTMLElement>('button,a[href],video,iframe'),
        ).filter((n) => !n.hidden);
        const first = controls[0],
          last = controls.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        show(index + (e.key === 'ArrowRight' ? 1 : -1));
      }
    });
    dialog.addEventListener('close', () => {
      view!.replaceChildren();
      if (linkable) history.replaceState(null, '', location.pathname + location.search);
      opener?.focus();
    });
    dialog.addEventListener(
      'touchstart',
      (e) => {
        start = e.touches[0].clientX;
      },
      { passive: true },
    );
    dialog.addEventListener(
      'touchend',
      (e) => {
        const delta = e.changedTouches[0].clientX - start;
        if (Math.abs(delta) > 48) show(index + (delta < 0 ? 1 : -1));
      },
      { passive: true },
    );
  }
  function sync() {
    filter(query());
    const hash = location.hash.slice(3);
    if (location.hash.startsWith('#m-')) open(hash);
    else if (dialog?.open) dialog.close();
  }
  if (linkable) {
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    sync();
  }
}
