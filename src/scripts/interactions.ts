// Page interactions: project filters, the photo lightbox and the phone menu.

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function withTransition(update: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition && !reduceMotion()) doc.startViewTransition(update);
  else update();
}

function initFilters() {
  const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-filter]'));
  if (!chips.length) return;
  const rows = Array.from(document.querySelectorAll<HTMLElement>('[data-category]'));
  const empty = document.querySelector<HTMLElement>('[data-empty]');
  const status = document.querySelector<HTMLElement>('[data-filter-status]');

  const apply = (id: string) => {
    let shown = 0;
    rows.forEach((r) => {
      const show = id === 'all' || r.dataset.category === id;
      r.hidden = !show;
      if (show) shown++;
    });
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === id)));
    if (empty) empty.hidden = shown > 0;
    if (status) status.textContent = `Showing ${shown} ${shown === 1 ? 'project' : 'projects'}`;
    const url = new URL(location.href);
    if (id === 'all') url.searchParams.delete('type');
    else url.searchParams.set('type', id);
    history.replaceState(history.state, '', url);
  };

  chips.forEach((chip) => chip.addEventListener('click', () => withTransition(() => apply(chip.dataset.filter || 'all'))));
  const initial = new URL(location.href).searchParams.get('type');
  if (initial && chips.some((c) => c.dataset.filter === initial)) apply(initial);
}

function initLightbox() {
  const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox-dialog]');
  if (!dialog) return;
  const frame = dialog.querySelector<HTMLElement>('[data-lightbox-frame]')!;
  const close = dialog.querySelector<HTMLButtonElement>('[data-lightbox-close]')!;
  let opener: HTMLElement | null = null;

  document.querySelectorAll<HTMLElement>('[data-lightbox]').forEach((item) => {
    item.addEventListener('click', () => {
      opener = item;
      if (item.dataset.full) {
        const img = new Image();
        img.src = item.dataset.full;
        img.alt = item.dataset.alt ?? '';
        if (item.dataset.w) img.width = Number(item.dataset.w);
        if (item.dataset.h) img.height = Number(item.dataset.h);
        frame.replaceChildren(img);
      } else {
        frame.replaceChildren(...Array.from(item.children).map((c) => c.cloneNode(true)));
      }
      dialog.showModal();
    });
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => opener?.focus());
}

function initMenu() {
  const nav = document.querySelector<HTMLElement>('.nav');
  const toggle = nav?.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  if (!nav || !toggle) return;
  const set = (open: boolean) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.documentElement.classList.toggle('menu-open', open);
    // The sheet covers the page: keep focus inside it while it is open
    document.querySelectorAll<HTMLElement>('main, footer, .skip').forEach((el) => { el.inert = open; });
  };
  toggle.addEventListener('click', () => set(!nav.classList.contains('is-open')));
  nav.querySelectorAll('.nav__links a').forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      set(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 761px)').addEventListener('change', (e) => { if (e.matches) set(false); });
}

initFilters();
initLightbox();
initMenu();
