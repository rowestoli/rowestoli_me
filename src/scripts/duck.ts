// Duck eyes: every pupil follows the pointer (up to 4 fine pixels sideways, 3 up or down), blinks now
// and then, and glances around when idle. The hero duck quacks when clicked. A small follower duck
// trails the pointer on mouse and trackpad devices, turning to face it.

const MAX = 4; // max sideways pupil travel, in fine pixels
const MAX_Y = 3; // max vertical travel (the eye is a little wider than tall)
const QUACKS = ['Quack!', 'Quack quack.', 'Hi there.', 'Try QuackLog.', 'Okay, that tickles.'];

let pointer: { x: number; y: number } | null = null;
let lastMove = 0;
let frame = 0;
let quackCount = 0;

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const ducks = () => Array.from(document.querySelectorAll<HTMLElement>('[data-duck]'));

function setPupils(duck: HTMLElement, ox: number, oy: number) {
  const pupils = duck.querySelector<SVGGElement>('[data-pupils]');
  // A mirrored duck sees the world mirrored, so its pupil moves the other way in its own drawing
  if (pupils) pupils.style.transform = `translate(${duck.dataset.flip ? -ox : ox}px, ${oy}px)`;
}

function look(duck: HTMLElement, tx: number, ty: number) {
  const r = duck.getBoundingClientRect();
  if (!r.width) return;
  // Aim from the eye itself, wherever it sits in this crop of the duck
  const eye = duck.querySelector('[data-eye]')?.getBoundingClientRect();
  const cx = eye && eye.width ? eye.left + eye.width / 2 : r.left + r.width / 2;
  const cy = eye && eye.width ? eye.top + eye.height / 2 : r.top + r.height / 3;
  const dx = tx - cx;
  const dy = ty - cy;
  const dist = Math.hypot(dx, dy) || 1;
  // Reach full travel once the pointer is a little way off, so small ducks still look clearly
  const reach = Math.min(1, dist / Math.max(24, r.width * 0.5));
  setPupils(duck, Math.round((dx / dist) * MAX * reach), Math.round((dy / dist) * MAX_Y * reach));
}

/* ---- the follower ---- */
const follower = () => document.querySelector<HTMLElement>('.follower');
const pos = { x: -100, y: -100 };
let followRaf = 0;

function follow() {
  followRaf = 0;
  const f = follower();
  if (!f || !pointer) return;
  // Sits below and to the right of the pointer, catching up with a short lag
  const tx = pointer.x + 18;
  const ty = pointer.y + 22;
  pos.x += (tx - pos.x) * 0.18;
  pos.y += (ty - pos.y) * 0.18;
  // The drawing faces left; flip it when the pointer is to its right
  const flip = pointer.x > pos.x + 19 + 4;
  if (flip) f.dataset.flip = '1';
  else delete f.dataset.flip;
  f.style.transform = `translate3d(${Math.round(pos.x)}px, ${Math.round(pos.y)}px, 0)${flip ? ' scaleX(-1)' : ''}`;
  look(f, pointer.x, pointer.y);
  if (Math.abs(tx - pos.x) + Math.abs(ty - pos.y) > 0.5) followRaf = requestAnimationFrame(follow);
}

function update() {
  frame = 0;
  if (!pointer) return;
  for (const d of ducks()) if (!d.classList.contains('follower')) look(d, pointer.x, pointer.y);
}
const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };

function onMove(e: PointerEvent) {
  pointer = { x: e.clientX, y: e.clientY };
  lastMove = performance.now();
  schedule();
  const f = follower();
  if (f && e.pointerType === 'mouse' && finePointer() && !reduceMotion()) {
    if (!f.classList.contains('is-on')) { pos.x = pointer.x + 18; pos.y = pointer.y + 22; }
    f.classList.add('is-on');
    if (!followRaf) followRaf = requestAnimationFrame(follow);
  }
}

function blink() {
  for (const d of ducks()) {
    d.classList.add('is-blinking');
    window.setTimeout(() => d.classList.remove('is-blinking'), 120);
  }
  window.setTimeout(blink, 2500 + Math.random() * 4000);
}

function idle() {
  if (performance.now() - lastMove > 4000) {
    const ox = Math.round(Math.random() * 2 * MAX - MAX);
    const oy = Math.round(Math.random() * 2 * MAX_Y - MAX_Y);
    for (const d of ducks()) setPupils(d, ox, oy);
  }
  window.setTimeout(idle, 1800 + Math.random() * 2200);
}

function quack(duck: HTMLElement) {
  const bubble = duck.querySelector<HTMLElement>('[data-bubble]');
  duck.classList.remove('is-quacking');
  void duck.offsetWidth;
  duck.classList.add('is-quacking');
  if (bubble) {
    bubble.textContent = QUACKS[Math.min(quackCount, QUACKS.length - 1)];
    bubble.classList.add('is-on');
    window.clearTimeout(Number(bubble.dataset.t));
    bubble.dataset.t = String(window.setTimeout(() => bubble.classList.remove('is-on'), 1400));
  }
  quackCount++;
}

document.querySelectorAll<HTMLElement>('.duck--interactive').forEach((d) => {
  d.addEventListener('click', () => quack(d));
  d.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      quack(d);
    }
  });
});
window.addEventListener('pointermove', onMove, { passive: true });
window.addEventListener('pointerdown', onMove, { passive: true });
document.documentElement.addEventListener('pointerleave', () => follower()?.classList.remove('is-on'));
window.addEventListener('blur', () => follower()?.classList.remove('is-on'));
if (!reduceMotion()) {
  window.setTimeout(blink, 2000);
  window.setTimeout(idle, 3000);
}
