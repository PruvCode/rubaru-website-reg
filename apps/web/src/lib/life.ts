/** App-level feedback: cached, non-inherited compositor properties; the director stays untouched. */
interface Story {
  state(): string;
  owns(): boolean;
  modal(): boolean;
  reduced(): boolean;
  ambient(): boolean;
  motion(on?: boolean): boolean;
}
export function initLife() {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let cursor: HTMLSpanElement | null = null;
  let target: HTMLElement | null = null;
  let bounds: DOMRect | null = null;
  let world: HTMLElement | null = null;
  let layers: Array<{ el: HTMLElement; x: number; y: number }> = [];
  let faces: SVGElement[] | null = null;
  let frame = 0;
  let point: { x: number; y: number; element: Element } | null = null;
  const surfaces =
    '.rb-btn,.rb-iconbtn,.rb-ecard,.media-tile,.rb-memcard[tabindex="0"],.rb-gcard,.rb-node-disc,.rb-nav-brand,.rb-nav-links a,.rb-rail button,.rb-evp-art,.media-photographer,.payment-cast';
  function story(): Story | undefined {
    return (document.getElementById('home') as (HTMLElement & { __rubaru?: Story }) | null)
      ?.__rubaru;
  }
  function clearTarget() {
    target?.removeAttribute('data-cursor');
    target?.style.removeProperty('translate');
    target?.style.removeProperty('rotate');
    target = null;
    bounds = null;
  }
  function reset() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    point = null;
    clearTarget();
    if (root.dataset.pointer) delete root.dataset.pointer;
    if (root.dataset.storyPointer) delete root.dataset.storyPointer;
    for (const l of layers) l.el.style.removeProperty('translate');
    for (const face of faces || []) face.style.removeProperty('translate');
    layers = [];
    world = null;
    if (cursor) cursor.hidden = true;
  }
  function enabled() {
    return fine.matches && !reduced.matches && root.dataset.motion !== 'off' && !document.hidden;
  }
  function preference() {
    document.querySelectorAll<HTMLButtonElement>('[data-rb-motion-toggle]').forEach((motion) => {
      motion.hidden = false;
      const off = root.dataset.motion === 'off';
      motion.setAttribute('aria-pressed', String(off));
      motion.textContent = off ? 'Motion on' : 'Reduce motion';
    });
    if (!enabled()) reset();
  }
  try {
    root.dataset.motion = localStorage.getItem('rubaru:motion') === 'off' ? 'off' : 'on';
  } catch {}
  preference();
  function setMotion(off: boolean) {
    const h = story();
    if (h)
      h.motion(!off); // The preserved stage API accepts whether motion is on.
    else {
      // Keep the existing payment-screen control synchronized with its new footer peer.
      const payment = document.querySelector<HTMLButtonElement>('.payment-motion');
      if (payment && payment.getAttribute('aria-pressed') !== String(off)) payment.click();
      root.dataset.motion = off ? 'off' : 'on';
      try {
        localStorage.setItem('rubaru:motion', off ? 'off' : 'on');
      } catch {}
    }
    preference();
  }
  document.addEventListener('click', (e) => {
    const motion = (e.target as Element).closest('[data-rb-motion-toggle]');
    if (!motion) return;
    e.preventDefault();
    setMotion(root.dataset.motion !== 'off');
  });
  const home = document.getElementById('home');
  if (home) new MutationObserver(preference).observe(home, { childList: true });
  new MutationObserver(preference).observe(root, {
    attributes: true,
    attributeFilter: ['data-motion'],
  });
  addEventListener('storage', (e) => {
    if (e.key === 'rubaru:motion') setMotion(e.newValue === 'off');
  });
  reduced.addEventListener('change', preference);
  fine.addEventListener('change', preference);
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  const shift = (e: HTMLElement | SVGElement, x: number, y: number) => {
    e.style.translate = x.toFixed(2) + 'px ' + y.toFixed(2) + 'px';
  };
  function render() {
    frame = 0;
    if (!point || !enabled()) return reset();
    const h = story();
    const scene =
      h &&
      h.state() === 'IDLE' &&
      h.owns() &&
      !h.modal() &&
      !h.reduced() &&
      h.ambient() &&
      !document.querySelector('dialog[open]');
    if (h && !scene && point.element.closest('#home')) return reset();
    if (!root.dataset.pointer) root.dataset.pointer = 'on';
    const x = clamp((point.x / innerWidth) * 2 - 1),
      y = clamp((point.y / innerHeight) * 2 - 1);
    if (scene) {
      if (!root.dataset.storyPointer) root.dataset.storyPointer = 'on';
      if (!world || world.hidden) {
        world = document.querySelector<HTMLElement>('.rb-world:not([hidden])');
        layers = Array.from(
          world?.querySelectorAll<HTMLElement>(
            ':scope > .rb-l-sky,:scope > [data-l="far"],:scope > [data-l="mid"],:scope > .rb-l-hero',
          ) || [],
        ).map((el) => ({
          el,
          x: el.classList.contains('rb-l-sky') ? -3 : el.classList.contains('rb-l-hero') ? -1.5 : 4,
          y: el.classList.contains('rb-l-sky') ? -2 : el.classList.contains('rb-l-hero') ? -1 : 2,
        }));
      }
      for (const l of layers) shift(l.el, x * l.x, y * l.y);
    } else if (!h) {
      if (faces?.length && !faces[0].isConnected) faces = null;
      faces ||= Array.from(
        document.querySelectorAll<SVGElement>(
          '.site-content .rb-ecard [data-face],.rb-evp-art [data-face],.media-photographer [data-face],.payment-cast [data-face]',
        ),
      );
      for (const face of faces) shift(face, x * 1.8, y);
    }
    if (!scene && layers.length) {
      for (const l of layers) l.el.style.removeProperty('translate');
      layers = [];
      world = null;
      delete root.dataset.storyPointer;
    }
    const next = point.element.closest<HTMLElement>(surfaces);
    if (next !== target) {
      clearTarget();
      target = next;
    }
    if (target) {
      bounds ||= target.getBoundingClientRect();
      if (!target.dataset.cursor) target.dataset.cursor = 'on';
      const tx = clamp(((point.x - bounds.left) / bounds.width) * 2 - 1),
        ty = clamp(((point.y - bounds.top) / bounds.height) * 2 - 1);
      if (target.matches('.rb-ecard,.media-tile,.rb-gcard')) {
        shift(target, tx * 3, ty * 3);
        target.style.rotate = (tx * 0.65).toFixed(2) + 'deg';
      } else if (target.matches('.rb-btn,.rb-iconbtn,.rb-nav-brand,.rb-node-disc'))
        shift(target, tx * 2, ty * 2);
      if (!cursor) {
        cursor = document.createElement('span');
        cursor.className = 'rb-cursor-pixels';
        cursor.setAttribute('aria-hidden', 'true');
        document.body.append(cursor);
      }
      cursor.hidden = false;
      cursor.style.transform = 'translate(' + (point.x + 18) + 'px,' + (point.y + 18) + 'px)';
    } else if (cursor) cursor.hidden = true;
  }
  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse' || !enabled()) return;
      point = { x: e.clientX, y: e.clientY, element: e.target as Element };
      if (!frame) frame = requestAnimationFrame(render);
    },
    { passive: true },
  );
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') reset();
  });
  document.addEventListener('pointerleave', reset);
  document.addEventListener('keydown', reset);
  document.addEventListener('visibilitychange', reset);
  addEventListener('blur', reset);
  addEventListener('resize', reset);
  for (const event of ['transition', 'commit', 'lightbox', 'resize'])
    document.addEventListener('rubaru:' + event, reset, true);
  document.addEventListener(
    'scroll',
    () => {
      bounds = null;
      if (!point) return;
      point.element = document.elementFromPoint(point.x, point.y) || point.element;
      if (!frame) frame = requestAnimationFrame(render);
    },
    { capture: true, passive: true },
  );
}
