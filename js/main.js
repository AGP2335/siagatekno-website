const WHATSAPP = '6285959186987';
const INSTAGRAM_DM = 'https://ig.me/m/siagatekno.id';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const form = $('#form');

/* Form kontak */
form.addEventListener('submit', async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  const text = [`Halo SiagaTekno, saya ${d.nama}${d.usaha ? ` dari ${d.usaha}` : ''}.`, `Kebutuhan: ${d.butuh}`, d.pesan].join('\n');
  const status = $('.status', form);

  if (e.submitter?.value !== 'ig') {
    status.textContent = '';
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    return;
  }
  // Instagram tidak bisa diisi otomatis. Salin dulu (selagi masih ada gesture user), baru buka DM.
  const copied = navigator.clipboard?.writeText(text).then(() => true, () => false) ?? Promise.resolve(false);
  window.open(INSTAGRAM_DM, '_blank', 'noopener');
  status.textContent = (await copied)
    ? 'Pesan disalin. Tempel (Ctrl+V) di DM Instagram kami.'
    : `Salin pesan ini lalu kirim ke DM @siagatekno.id:\n\n${text}`;
});

/* Menu mobile */
const menuBtn = $('.menu-btn'), menu = $('#menu');
function setMenu(open) {
  menu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
}
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => e.target.closest('a') && setMenu(false));
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

/* Pantulan kaca mengikuti kursor */
addEventListener('pointermove', e => {
  const el = e.target.closest?.('.glass');
  if (!el) return;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
}, { passive: true });

/* Card 3D: ikut kursor ke segala arah, dan bergoyang pelan saat tidak disentuh */
if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const cards = $$('[data-tilt]').map(el => {
    const area = el.closest(el.dataset.tiltArea);
    const card = { el, x: 0, y: 0, pointer: null, visible: false };
    area.addEventListener('pointermove', e => {
      const r = area.getBoundingClientRect();
      card.pointer = [(e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5];
    });
    ['pointerleave', 'pointercancel', 'pointerup'].forEach(type =>
      area.addEventListener(type, e => { if (type !== 'pointerup' || e.pointerType !== 'mouse') card.pointer = null; }));
    new IntersectionObserver(([en]) => { card.visible = en.isIntersecting; }).observe(el);
    return card;
  });
  const tick = t => {
    cards.forEach(c => {
      if (!c.visible) return;
      const [tx, ty] = c.pointer ?? [Math.sin(t / 1900) * .3, Math.cos(t / 2600) * .22];
      // kejar target sedikit demi sedikit supaya gerakannya halus
      c.x += (tx - c.x) * .07;
      c.y += (ty - c.y) * .07;
      c.el.style.transform = `perspective(1100px) rotateY(${c.x * 14}deg) rotateX(${c.y * -12}deg)`;
    });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* Animasi muncul saat scroll, berurutan untuk yang muncul bersamaan */
const io = new IntersectionObserver(entries => {
  entries.filter(en => en.isIntersecting).forEach((en, i) => {
    en.target.style.setProperty('--stagger', `${Math.min(i, 5) * 80}ms`);
    en.target.classList.add('show');
    io.unobserve(en.target);
  });
}, { threshold: .08 });
$$('.reveal').forEach(el => io.observe(el));

/* Riak cahaya dari titik tekan */
if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  addEventListener('pointerdown', e => {
    const btn = e.target.closest?.('.btn, .wa-float');
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const dot = document.createElement('span');
    dot.className = 'ripple';
    dot.style.left = `${e.clientX - r.left}px`;
    dot.style.top = `${e.clientY - r.top}px`;
    dot.addEventListener('animationend', () => dot.remove());
    btn.append(dot);
  });
}

/* Tandai menu sesuai section yang sedang dilihat */
const spy = new IntersectionObserver(entries => entries.forEach(en => {
  const link = $(`#menu a:not(.btn)[href="#${en.target.id}"]`);
  if (!link) return;
  if (en.isIntersecting) link.setAttribute('aria-current', 'true');
  else link.removeAttribute('aria-current');
}), { rootMargin: '-45% 0px -54% 0px' });
$$('main section[id]').forEach(s => spy.observe(s));

$('#year').textContent = new Date().getFullYear();
