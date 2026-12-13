import { apps, studio } from './apps.js';

const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ── Render the lineup from apps.js ─────────────────────────── */
const TAGS = { iphone: 'iPhone app', web: 'Web app', soon: 'Coming soon' };
const ARROW_UP_RIGHT = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const isExternal = url => /^https?:\/\//.test(url) && !url.startsWith(location.origin);

const icon = (app, size) => app.icon
  ? `<img class="app-icon" src="${esc(app.icon)}" width="${size}" height="${size}" alt="" decoding="async">`
  : `<div class="app-icon letter" aria-hidden="true">${esc(app.name.charAt(0))}</div>`;

const meta = app => {
  const parts = [TAGS[app.tag], app.status].filter(Boolean);
  return `<p class="app-meta">${parts.map((p, i) => `${i ? '<span class="sep" aria-hidden="true"></span>' : ''}<span${i === 0 ? ' class="platform"' : ''}>${esc(p)}</span>`).join('')}</p>`;
};

const cta = (app, style) => {
  if (!app.link) return '';
  const ext = isExternal(app.link);
  const label = app.cta || 'Open';
  return `<a class="btn ${style} stretch" href="${esc(app.link)}"${ext ? ' target="_blank" rel="noopener"' : ''}>
      <span>${esc(label)}</span><span class="btn-icon" aria-hidden="true">${ARROW_UP_RIGHT}</span>
      <span class="sr-only">${esc(app.name)}${ext ? ' (opens in a new tab)' : ''}</span>
    </a>`;
};

const accent = app => (app.color ? ` style="--accent:${esc(app.color)}"` : '');

function featured(app) {
  const [front, back] = app.shots || [];
  const stage = front
    ? `<div class="stage" aria-hidden="true">
        ${back ? `<div class="phone phone-back"><img src="${esc(back)}" alt="" width="393" height="852" loading="lazy" decoding="async"></div>` : ''}
        <div class="phone phone-front"><img src="${esc(front)}" alt="" width="393" height="852" loading="lazy" decoding="async"></div>
      </div>`
    : `<div class="stage stage-icon" aria-hidden="true">${icon(app, 160)}</div>`;
  return `
    <article class="shell feature${app.link ? ' is-live' : ''}" data-reveal${accent(app)} aria-labelledby="app-${slug(app)}">
      <div class="core">
        <div class="feature-copy">
          ${icon(app, 80)}
          <h3 class="app-name" id="app-${slug(app)}">${esc(app.name)}</h3>
          <p class="app-desc">${esc(app.description)}</p>
          ${meta(app)}
          ${cta(app, 'btn-primary')}
        </div>
        ${stage}
      </div>
    </article>`;
}

function card(app, i) {
  return `
    <li class="shell card${app.link ? ' is-live' : ''}" data-reveal style="--i:${i % 2}${app.color ? `;--accent:${esc(app.color)}` : ''}">
      <article class="core" aria-labelledby="app-${slug(app)}">
        <div class="card-head">
          ${icon(app, 64)}
          <div>
            <h3 class="app-name" id="app-${slug(app)}">${esc(app.name)}</h3>
            ${meta(app)}
          </div>
        </div>
        <p class="app-desc">${esc(app.description)}</p>
        ${cta(app, 'btn-quiet')}
      </article>
    </li>`;
}

function slug(app) { return app.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'); }

const lead = apps.find(a => a.featured) || null;
const rest = apps.filter(a => a !== lead);
document.getElementById('featured').innerHTML = lead ? featured(lead) : '';
document.getElementById('rest').innerHTML = rest.map(card).join('');
document.getElementById('year').textContent = new Date().getFullYear();
document.getElementById('footer-apps').innerHTML = apps.map(a => a.link
  ? `<li><a href="${esc(a.link)}"${isExternal(a.link) ? ' target="_blank" rel="noopener"' : ''}>${a.icon ? `<img src="${esc(a.icon)}" width="20" height="20" alt="" loading="lazy">` : ''}${esc(a.name)}</a></li>`
  : `<li><span>${esc(a.name)}</span></li>`).join('');

/* ── Up close: the featured app's story ─────────────────────── */
const story = lead?.story || [];
if (story.length) {
  const section = document.getElementById('closeup');
  section.hidden = false;
  section.style.setProperty('--accent', lead.color || '');
  document.getElementById('closeup-title').textContent = `${lead.name}, up close.`;
  document.getElementById('closeup-sub').textContent = lead.description;
  document.getElementById('steps').innerHTML = story.map((st, i) => `
    <li class="step${i === 0 ? ' is-active' : ''}" data-step="${i}">
      <h3>${esc(st.title)}</h3>
      <p>${esc(st.text)}</p>
      <div class="step-phone" aria-hidden="true"><div class="device"${accent(lead)}><div class="screens">
        <img src="${esc(st.shot)}" alt="" width="393" height="852" loading="lazy" decoding="async"></div></div></div>
    </li>`).join('');
  document.getElementById('stage-phone').classList.add('device');
  document.getElementById('stage-phone').innerHTML = `<div class="screens">${story.map((st, i) =>
    `<img src="${esc(st.shot)}" alt="" width="393" height="852" loading="lazy" decoding="async"${i === 0 ? ' class="is-on"' : ''}>`).join('')}</div>`;
  document.getElementById('stage-dots').innerHTML = story.map((_, i) => `<span${i === 0 ? ' class="is-on"' : ''}></span>`).join('');

  // the step crossing the middle of the screen drives the phone
  const steps = [...section.querySelectorAll('.step')];
  const screens = [...section.querySelectorAll('#stage-phone img')];
  const dots = [...section.querySelectorAll('#stage-dots span')];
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

/* ── The trail so far ───────────────────────────────────────── */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const when = ym => { const [y, m] = ym.split('-'); return `${MONTHS[+m - 1]} ${y}`; };
const stops = [...apps.filter(a => a.started), ...studio]
  .map((a, order) => ({ ...a, order }))
  .sort((a, b) => a.started.localeCompare(b.started) || a.order - b.order);
const FLAG = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 21V4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M7 4.5 18 8l-11 3.5z" fill="currentColor"/></svg>';
const trailList = document.getElementById('trail-list');
trailList.innerHTML = stops.map(st => `
  <li class="trail-item"${st.color ? ` style="--accent:${esc(st.color)}"` : ''}>
    <span class="trail-node" aria-hidden="true">${st.icon ? `<img src="${esc(st.icon)}" width="24" height="24" alt="" loading="lazy">` : '<img src="assets/logo.svg" width="24" height="24" alt="">'}</span>
    <div class="trail-body">
      <p class="trail-date"><time datetime="${esc(st.started)}">${when(st.started)}</time></p>
      <h3 class="trail-name">${esc(st.name)}</h3>
      <p class="trail-text">${esc(st.milestone || '')}</p>
    </div>
  </li>`).join('') + `
  <li class="trail-item trail-next">
    <span class="trail-node" aria-hidden="true">${FLAG}</span>
    <div class="trail-body">
      <p class="trail-date">Next</p>
      <h3 class="trail-name">The next quest</h3>
      <p class="trail-text">More apps are already on the trail.</p>
    </div>
  </li>`;
const track = trailList.parentElement;
const stopsEls = [...trailList.querySelectorAll('.trail-item:not(.trail-next)')];
track.style.setProperty('--n', stops.length + 1);
const wide = matchMedia('(min-width: 1024px)');
// light waypoints up to n, and run the trail fill to the n-th node
function reach(n) {
  stopsEls.forEach((el, i) => el.classList.toggle('reached', i < n));
  const line = track.querySelector('.trail-line').getBoundingClientRect();
  if (!n) return track.style.setProperty('--fill', 0);
  const node = stopsEls[n - 1].querySelector('.trail-node').getBoundingClientRect();
  const f = wide.matches
    ? (node.left + node.width / 2 - line.left) / line.width
    : (node.top + node.height / 2 - line.top) / line.height;
  track.style.setProperty('--fill', Math.max(0, Math.min(1, f)).toFixed(3));
}
if (reduceMotion) {
  reach(stopsEls.length);
} else if (wide.matches) {
  // the whole trail is on screen at once: walk it waypoint by waypoint
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting) return;
    obs.disconnect();
    stopsEls.forEach((_, i) => setTimeout(() => reach(i + 1), 250 + i * 420));
  }, { threshold: 0.45 }).observe(track);
} else {
  // phones: a waypoint is reached once it passes 60% of the screen height
  const update = () => reach(stopsEls.filter(el => el.getBoundingClientRect().top < innerHeight * 0.6).length);
  const trailIO = new IntersectionObserver(update, { rootMargin: '0px 0px -40% 0px' });
  stopsEls.forEach(el => trailIO.observe(el));
}

/* ── Headings rise out of a mask ────────────────────────────── */
document.querySelectorAll('h2.rise').forEach(h => {
  h.innerHTML = `<span class="rise-mask"><span class="rise-inner">${h.innerHTML}</span></span>`;
});

/* ── Pointer motion (mouse only, never with reduce motion) ─── */
if (finePointer && !reduceMotion) {
  // hero map parallax
  const hero = document.querySelector('.hero');
  const map = hero.querySelector('.hero-map');
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    map.style.setProperty('--px', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
    map.style.setProperty('--py', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
  });
  hero.addEventListener('pointerleave', () => { map.style.setProperty('--px', 0); map.style.setProperty('--py', 0); });

  // magnetic buttons: drift a little toward the cursor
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

// pointer spotlight on live cards (mouse only)
if (finePointer && !reduceMotion) {
  document.querySelector('.lineup').addEventListener('pointermove', e => {
    const core = e.target.closest('.shell.is-live')?.querySelector('.core');
    if (!core) return;
    const r = core.getBoundingClientRect();
    core.style.setProperty('--mx', `${e.clientX - r.left}px`);
    core.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
}

/* ── Manifesto: split into words; light them in reading order ─ */
const manifesto = document.getElementById('manifesto');
const HIGHLIGHT = new Set(['main', 'quest,']);
manifesto.setAttribute('aria-label', manifesto.textContent);
// one line per sentence, one span per word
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
  // No scroll timelines here: light the words one after another once the line is well in view.
  new IntersectionObserver(([entry], obs) => {
    if (!entry.isIntersecting) return;
    words.forEach((w, i) => setTimeout(() => w.classList.add('on'), 120 + i * 70));
    obs.disconnect();
  }, { rootMargin: '0px 0px -30% 0px', threshold: 0.6 }).observe(manifesto);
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
  document.querySelector('.hero').classList.add('live');
  document.querySelectorAll('.hero [data-reveal]').forEach(el => el.classList.add('in'));
  document.querySelectorAll('main [data-reveal]:not(.hero [data-reveal]), .footer-mark').forEach(el => io.observe(el));
}

/* ── Studio intro ────────────────────────────────────────────── */
const intro = document.getElementById('intro');

if (!root.classList.contains('intro-on')) {
  intro.remove();
  startPage();
} else {
  try { sessionStorage.setItem('mql-intro', '1'); } catch {}
  const tile = document.getElementById('intro-tile');
  const heroLogo = document.getElementById('hero-logo');
  const SKIP = ['pointerdown', 'wheel', 'touchstart', 'keydown'];
  let done = false;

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
    const dur = skipped ? 560 : 820;
    heroLogo.style.transition = 'none';
    heroLogo.style.opacity = '0';
    intro.classList.add('leaving');
    tile.style.animation = 'none';
    tile.style.opacity = '1';
    const fly = tile.animate([
      { transform: 'translate(0, 0) scale(1)' },
      { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})` },
    ], { duration: dur, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'forwards' });

    startPage();
    fly.finished.then(() => {
      heroLogo.style.opacity = '1';
      heroLogo.classList.add('in');
      cleanup();
    });
  };

  const cleanup = () => {
    root.classList.remove('intro-on');
    intro.remove();
  };

  const onSkip = () => finish(true);
  // ?intro=hold keeps the intro on screen until tapped (handy for checking the design)
  const hold = /[?&]intro=hold\b/.test(location.search);
  const timer = hold ? 0 : setTimeout(() => finish(false), reduceMotion ? 900 : 2500);
  SKIP.forEach(t => addEventListener(t, onSkip, { passive: true }));
}
