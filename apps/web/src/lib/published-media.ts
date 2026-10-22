export async function loadPublishedMedia(root: HTMLElement) {
  try {
    const response = await fetch('/api/media.json', {
      credentials: 'same-origin',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return;
    const data = await response.json();
    if (!Array.isArray(data.items) || !data.items.length) return;
    const items = data.items
      .filter(
        (m: any) =>
          /^med_[a-f0-9]{32}$/.test(m.id) &&
          ['photo', 'video'].includes(m.kind) &&
          m.src === '/api/media/' + m.id + (m.kind === 'video' ? '.mp4' : '') &&
          typeof m.alt === 'string' &&
          typeof m.caption === 'string' &&
          typeof m.event === 'string' &&
          typeof m.eventTitle === 'string' &&
          /^\d+\/\d+$/.test(m.ratio) &&
          m.ratio.split('/').every((n: string) => +n > 0),
      )
      .slice(0, 200);
    const selected = root.hasAttribute('data-featured')
      ? items.filter((m: any) => m.featured && m.kind === 'photo').slice(0, 6)
      : items;
    if (root.hasAttribute('data-featured') && selected.length < 3) return;
    if (!selected.length) return;
    const wall = document.createElement('div');
    wall.className = 'real-media-wall';
    for (const item of selected) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'media-tile';
      button.dataset.mediaId = item.id;
      button.dataset.event = item.event;
      button.setAttribute('aria-label', 'Open ' + item.caption);
      const figure = document.createElement('figure');
      figure.className = 'rb-media';
      figure.style.setProperty('--ratio', item.ratio);
      const frame = document.createElement('div');
      frame.className = 'rb-media-img';
      if (item.kind === 'photo') {
        const img = new Image();
        img.src = item.src;
        img.alt = item.alt;
        img.loading = 'lazy';
        img.decoding = 'async';
        frame.append(img);
      } else {
        const label = document.createElement('span');
        label.className = 'rb-media-soon meta';
        label.textContent = 'Play video';
        frame.append(label);
      }
      const caption = document.createElement('figcaption');
      const title = document.createElement('span');
      title.className = 'rb-media-title';
      title.textContent = item.caption;
      caption.append(title);
      figure.append(frame, caption);
      button.append(figure);
      wall.append(button);
    }
    const empty = root.querySelector('.media-empty');
    if (empty) empty.replaceWith(wall);
    // The media page hides the generic empty state (it shows its own intro), so add the wall itself.
    else if (!root.querySelector('.real-media-wall'))
      root.querySelector('[data-filter-empty]')?.before(wall);
    document.querySelector('.media-empty-intro')?.setAttribute('hidden', '');
    const script = root.querySelector('[data-media-items]');
    if (script) script.textContent = JSON.stringify(selected);
    const events = Array.from(new Set<string>(items.map((m: any) => m.event))).map((slug) => ({
      slug,
      title: items.find((m: any) => m.event === slug).eventTitle,
    }));
    root.querySelector('[data-media-events]')!.textContent = JSON.stringify(events);
    const nav = root.querySelector('.media-filters');
    for (const event of events) {
      const link = document.createElement('a');
      link.href = '/media/?event=' + encodeURIComponent(event.slug);
      link.dataset.filter = event.slug;
      link.className = 'rb-chip';
      link.textContent = event.title;
      nav?.append(link);
    }
    return true;
  } catch {
    /* The static approved-media snapshot remains usable during an API outage. */
  }
}
