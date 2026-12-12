import { apps } from './apps.js';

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
  document.querySelectorAll('.lineup [data-reveal]').forEach(el => io.observe(el));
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
