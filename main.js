// The page arrives with every app already in the HTML (tools/build.mjs writes it from
// apps.js). This script only adds the motion: the intro, reveals, the close-up phone,
// the trail walk, the closing line and the pointer effects.
const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const esc = (t = '') => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

/* ── Up close: the step crossing the middle of the screen drives the phone ── */
const closeup = document.getElementById('closeup');
if (closeup) {
  const steps = [...closeup.querySelectorAll('.step')];
  const screens = [...closeup.querySelectorAll('#stage-phone img')];
  const dots = [...closeup.querySelectorAll('#stage-dots span')];
  const show = n => {
    steps.forEach((el, i) => el.classList.toggle('is-active', i === n));
    screens.forEach((el, i) => el.classList.toggle('is-on', i === n));
    dots.forEach((el, i) => el.classList.toggle('is-on', i === n));
  };
  const stepIO = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) show(+e.target.dataset.step);
  }, { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach(el => stepIO.observe(el));
}

/* ── The trail so far: light waypoints and run the fill to the latest ── */
const trailList = document.getElementById('trail-list');
if (trailList) {
  const track = trailList.parentElement;
  const stops = [...trailList.querySelectorAll('.trail-item:not(.trail-next)')];
  const wide = matchMedia('(min-width: 1024px)');
  track.style.setProperty('--n', trailList.children.length);
  const reach = n => {
    stops.forEach((el, i) => el.classList.toggle('reached', i < n));
    if (!n) return track.style.setProperty('--fill', 0);
    const line = track.querySelector('.trail-line').getBoundingClientRect();
    const node = stops[n - 1].querySelector('.trail-node').getBoundingClientRect();
    const f = wide.matches
      ? (node.left + node.width / 2 - line.left) / line.width
      : (node.top + node.height / 2 - line.top) / line.height;
    track.style.setProperty('--fill', Math.max(0, Math.min(1, f)).toFixed(3));
  };
  if (reduceMotion) {
    reach(stops.length);
  } else if (wide.matches) {
    // the whole trail is on screen at once: walk it waypoint by waypoint
    new IntersectionObserver(([e], obs) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      stops.forEach((_, i) => setTimeout(() => reach(i + 1), 250 + i * 420));
    }, { threshold: 0.45 }).observe(track);
  } else {
    // phones: a waypoint is reached once it passes 60% of the screen height
    const update = () => reach(stops.filter(el => el.getBoundingClientRect().top < innerHeight * 0.6).length);
    const trailIO = new IntersectionObserver(update, { rootMargin: '0px 0px -40% 0px' });
    stops.forEach(el => trailIO.observe(el));
  }
}

/* ── Headings rise out of a mask ────────────────────────────── */
document.querySelectorAll('h2.rise').forEach(h => {
  h.innerHTML = `<span class="rise-mask"><span class="rise-inner">${h.innerHTML}</span></span>`;
});

/* ── Closing line: one span per word, lit in reading order ──── */
const manifesto = document.getElementById('manifesto');
if (manifesto) {
  const HIGHLIGHT = new Set(['main', 'quest,']);
  manifesto.setAttribute('aria-label', manifesto.textContent);
  const sentences = manifesto.textContent.match(/[^.]+\./g).map(t => t.trim().split(' '));
  const total = sentences.flat().length;
  let k = 0;
  manifesto.innerHTML = sentences.map(sentence => `<span class="line">${sentence
    .map(w => `<span class="w${HIGHLIGHT.has(w) ? ' hl' : ''}" style="--p:${(k++ / (total - 1)).toFixed(3)}" aria-hidden="true">${esc(w)}</span>`)
    .join(' ')}</span>`).join(' ');
  const words = [...manifesto.querySelectorAll('.w')];
  if (reduceMotion) {
    words.forEach(w => w.classList.add('on'));
  } else if (!CSS.supports('animation-timeline: view()')) {
    new IntersectionObserver(([entry], obs) => {
      if (!entry.isIntersecting) return;
      words.forEach((w, i) => setTimeout(() => w.classList.add('on'), 120 + i * 70));
      obs.disconnect();
    }, { rootMargin: '0px 0px -30% 0px', threshold: 0.6 }).observe(manifesto);
  }
}

/* ── Pointer motion (mouse only, never with reduce motion) ─── */
if (finePointer && !reduceMotion) {
  // spotlight on live cards
  document.querySelector('.lineup')?.addEventListener('pointermove', e => {
    const core = e.target.closest('.shell.is-live')?.querySelector('.core');
    if (!core) return;
    const r = core.getBoundingClientRect();
    core.style.setProperty('--mx', `${e.clientX - r.left}px`);
    core.style.setProperty('--my', `${e.clientY - r.top}px`);
  });

  // hero map parallax
  const hero = document.querySelector('.hero');
  const map = hero?.querySelector('.hero-map');
  if (map) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      map.style.setProperty('--px', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
      map.style.setProperty('--py', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
    });
    hero.addEventListener('pointerleave', () => { map.style.setProperty('--px', 0); map.style.setProperty('--py', 0); });
  }

  // magnetic buttons drift a little toward the cursor
  document.querySelectorAll('[data-magnetic]').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      btn.style.setProperty('--mgx', `${((e.clientX - r.left) / r.width - 0.5) * 12}px`);
      btn.style.setProperty('--mgy', `${((e.clientY - r.top) / r.height - 0.5) * 10}px`);
    });
    btn.addEventListener('pointerleave', () => { btn.style.setProperty('--mgx', '0px'); btn.style.setProperty('--mgy', '0px'); });
  });

  // cards lean toward the cursor
  document.querySelectorAll('.card .core').forEach(core => {
    core.addEventListener('pointermove', e => {
      const r = core.getBoundingClientRect();
      core.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 6}deg`);
      core.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -6}deg`);
    });
    core.addEventListener('pointerleave', () => { core.style.setProperty('--rx', '0deg'); core.style.setProperty('--ry', '0deg'); });
  });
}

/* ── Reveal ──────────────────────────────────────────────────── */
const io = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }
}, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });

function startPage() {
  document.querySelector('.hero')?.classList.add('live');
  document.querySelectorAll('.hero [data-reveal]').forEach(el => el.classList.add('in'));
  document.querySelectorAll('main [data-reveal]:not(.hero [data-reveal]), .footer-mark').forEach(el => io.observe(el));
}

/* ── Studio intro ────────────────────────────────────────────── */
const intro = document.getElementById('intro');

if (!intro || !root.classList.contains('intro-on')) {
  intro?.remove();
  root.classList.remove('intro-on');
  startPage();
} else {
  try { sessionStorage.setItem('mql-intro', '1'); } catch {}
  const tile = document.getElementById('intro-tile');
  const heroLogo = document.getElementById('hero-logo');
  const SKIP = ['pointerdown', 'wheel', 'touchstart', 'keydown'];
  let done = false;

  const cleanup = () => {
    root.classList.remove('intro-on');
    intro.remove();
  };

  const finish = (skipped) => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    SKIP.forEach(t => removeEventListener(t, onSkip));

    // stop the drawing where it is and settle every part at its final state
    tile.querySelectorAll('.intro-trail, .intro-flag, .intro-spark').forEach(el => {
      el.style.animation = 'none'; el.style.opacity = '1'; el.style.strokeDashoffset = '0'; el.style.transform = 'none';
    });
    // the hero logo receives the tile, so it must sit at its final spot (no reveal offset) when measured
    heroLogo.removeAttribute('data-reveal');

    if (reduceMotion) {
      intro.style.transition = 'opacity 0.4s linear';
      intro.style.opacity = '0';
      startPage();
      setTimeout(cleanup, 420);
      return;
    }

    // FLIP: fly the intro tile onto the hero logo, while the page fades up underneath
    const from = tile.getBoundingClientRect();
    const to = heroLogo.getBoundingClientRect();
    heroLogo.style.transition = 'none';
    heroLogo.style.opacity = '0';
    intro.classList.add('leaving');
    tile.style.animation = 'none';
    tile.style.opacity = '1';
    const fly = tile.animate([
      { transform: 'translate(0, 0) scale(1)' },
      { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})` },
    ], { duration: skipped ? 560 : 820, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'forwards' });

    startPage();
    fly.finished.then(() => {
      heroLogo.style.opacity = '1';
      heroLogo.classList.add('in');
      cleanup();
    });
  };

  const onSkip = () => finish(true);
  // ?intro=hold keeps the intro on screen until tapped (handy for checking the design)
  const hold = /[?&]intro=hold\b/.test(location.search);
  const timer = hold ? 0 : setTimeout(() => finish(false), reduceMotion ? 900 : 2500);
  SKIP.forEach(t => addEventListener(t, onSkip, { passive: true }));
}
