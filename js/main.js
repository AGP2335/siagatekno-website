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
    new IntersectionObserver(entries => { card.visible = entries.at(-1).isIntersecting; }).observe(el);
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

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Ornamen 3D: logo berlapis (punya ketebalan) di tengah bola titik dan cincin orbit */
{
  const scene = $('.scene'), canvas = $('canvas', scene), logo = $('.logo3d', scene);
  const ctx = canvas.getContext('2d');
  const LAYERS = 16;
  for (let i = LAYERS - 1; i >= 0; i--) {
    const img = new Image();
    img.src = 'assets/logo-light.svg';
    img.alt = '';
    img.style.transform = `translateZ(${(LAYERS / 2 - i) * 2}px)`;
    if (i) img.style.filter = `brightness(${.62 - i * .02})`;
    logo.append(img);
  }

  // titik tersebar rata di permukaan bola (spiral Fibonacci)
  const N = 320;
  const dots = Array.from({ length: N }, (_, i) => {
    const y = 1 - (i + .5) * 2 / N, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
  const rings = [{ tiltX: 1.15, tiltZ: .35, radius: 1.28, speed: .0005 }, { tiltX: 1.35, tiltZ: -.6, radius: 1.12, speed: -.0007 }];

  let size = 0, px = 0, py = 0, tx = 0, ty = 0, visible = true;
  const resize = () => {
    size = scene.clientWidth;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const rotX = ([x, y, z], a) => [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
  const rotY = ([x, y, z], a) => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
  const rotZ = ([x, y, z], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z];
  const project = ([x, y, z]) => {
    const k = 3.2 / (3.2 - z), R = size * .33;
    return [size / 2 + x * R * k, size / 2 + y * R * k, z];
  };
  const dot = (p, radius, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p[0], p[1], radius, 0, Math.PI * 2);
    ctx.fill();
  };

  const draw = t => {
    px += (tx - px) * .05;
    py += (ty - py) * .05;
    ctx.clearRect(0, 0, size, size);
    dots.forEach(d => {
      const p = project(rotX(rotY(d, t * .00018 + px), -.35 + py));
      dot(p, 1 + (p[2] + 1) * .6, `rgba(170,200,215,${.12 + (p[2] + 1) * .28})`);
    });
    rings.forEach(ring => {
      const at = a => project(rotX(rotZ(rotX([Math.cos(a) * ring.radius, 0, Math.sin(a) * ring.radius], ring.tiltX - 1.2), ring.tiltZ + px * .4), -.3 + py));
      ctx.strokeStyle = 'rgba(212,216,221,.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const p = at(i / 72 * Math.PI * 2);
        i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
      }
      ctx.stroke();
      [0, 2.3, 4.2].forEach(offset => dot(at(t * ring.speed + offset), 3.5, '#8fe3c0'));
    });
    logo.style.transform = `rotateY(${Math.sin(t * .0007) * 34 + px * 40}deg) rotateX(${-py * 40}deg)`;
  };

  new ResizeObserver(() => { resize(); draw(calm ? 0 : performance.now()); }).observe(scene);
  if (!calm) {
    new IntersectionObserver(entries => { visible = entries.at(-1).isIntersecting; }).observe(scene);
    addEventListener('pointermove', e => {
      if (!visible) return;
      tx = (e.clientX / innerWidth - .5) * .8;
      ty = (e.clientY / innerHeight - .5) * .5;
    }, { passive: true });
    const loop = t => { if (visible) draw(t); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
}

/* Cerita cara kerja: ganti sendiri tiap bar penuh, bisa diklik */
{
  const story = $('.story'), tabs = $$('[role=tab]', story), panels = $$('.panel', story);
  let current = 0;
  const show = i => {
    current = (i + tabs.length) % tabs.length;
    tabs.forEach((tab, n) => {
      tab.setAttribute('aria-selected', n === current);
      tab.tabIndex = n === current ? 0 : -1;
    });
    panels.forEach((panel, n) => panel.classList.toggle('on', n === current));
  };
  show(0);
  tabs.forEach((tab, n) => tab.addEventListener('click', () => show(n)));
  story.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    show(current + step);
    tabs[current].focus();
  });
  if (!calm) {
    story.addEventListener('animationend', e => { if (e.animationName === 'fill') show(current + 1); });
    ['pointerenter', 'focusin'].forEach(type => story.addEventListener(type, () => story.classList.add('paused')));
    ['pointerleave', 'focusout'].forEach(type => story.addEventListener(type, () => story.classList.remove('paused')));
    new IntersectionObserver(entries => story.classList.toggle('playing', entries.at(-1).isIntersecting), { threshold: .4 }).observe(story);
  }
}

$('#year').textContent = new Date().getFullYear();
