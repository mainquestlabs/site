// Turns apps.js into HTML. Used by tools/build.mjs, which writes the result into
// index.html, so the apps are in the page itself: readable without JavaScript,
// by search engines, link previews and AI tools.

const TAGS = { iphone: 'iPhone app', web: 'Web app', soon: 'Coming soon' };
const ARROW = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const FLAG = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 21V4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M7 4.5 18 8l-11 3.5z" fill="currentColor"/></svg>';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const SITE = 'https://mainquestlabs.vercel.app';

export const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const external = url => /^https?:\/\//.test(url) && !url.startsWith(SITE);
const newTab = url => (external(url) ? ' target="_blank" rel="noopener"' : '');
const slug = app => app.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const accent = app => (app.color ? ` style="--accent:${esc(app.color)}"` : '');
const when = ym => { const [y, m] = ym.split('-'); return `${MONTHS[+m - 1]} ${y}`; };

const icon = (app, size) => app.icon
  ? `<img class="app-icon" src="${esc(app.icon)}" width="${size}" height="${size}" alt="" decoding="async">`
  : `<div class="app-icon letter" aria-hidden="true">${esc(app.name.charAt(0))}</div>`;

const meta = app => {
  const parts = [TAGS[app.tag], app.status].filter(Boolean);
  return `<p class="app-meta">${parts.map((p, i) => `${i ? '<span class="sep" aria-hidden="true"></span>' : ''}<span${i === 0 ? ' class="platform"' : ''}>${esc(p)}</span>`).join('')}</p>`;
};

const cta = (app, style, stretch = true) => {
  if (!app.link) return '';
  return `<a class="btn ${style}${stretch ? ' stretch' : ''}" href="${esc(app.link)}"${newTab(app.link)}>
            <span>${esc(app.cta || 'Open')}</span><span class="btn-icon" aria-hidden="true">${ARROW}</span>
            <span class="sr-only">${esc(app.name)}${external(app.link) ? ' (opens in a new tab)' : ''}</span>
          </a>`;
};

export const lead = apps => apps.find(a => a.featured) || null;

export function featured(app) {
  if (!app) return '';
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
          <div class="feature-actions">
            ${cta(app, 'btn-primary')}
            ${(app.more || []).map(m => cta({ ...app, ...m }, 'btn-primary', false)).join('')}
          </div>
        </div>
        ${stage}
      </div>
    </article>`;
}

export function cards(apps) {
  return apps.filter(a => a !== lead(apps)).map((app, i) => `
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
        ${app.shot ? `<div class="card-shot" aria-hidden="true"><div class="device"${accent(app)}><div class="screens"><img src="${esc(app.shot)}" alt="" width="393" height="852" loading="lazy" decoding="async"></div></div></div>` : ''}
      </article>
    </li>`).join('');
}

export function closeup(apps) {
  const app = lead(apps);
  const story = app?.story || [];
  if (!story.length) return '';
  const shot = (st, cls = '') => `<img src="${esc(st.shot)}" alt="" width="393" height="852" loading="lazy" decoding="async"${cls}>`;
  return `
    <section class="closeup" id="closeup" aria-labelledby="closeup-title"${accent(app)}>
      <div class="container">
        <header class="section-head" data-reveal>
          <h2 id="closeup-title" class="rise">${esc(app.name)}, up close.</h2>
          <p>${esc(app.description)}</p>
        </header>
      </div>
      <div class="container closeup-grid">
        <div class="closeup-steps">
          <ol class="steps" role="list">${story.map((st, i) => `
            <li class="step${i === 0 ? ' is-active' : ''}" data-step="${i}">
              <h3>${esc(st.title)}</h3>
              <p>${esc(st.text)}</p>
              <div class="step-phone" aria-hidden="true"><div class="device"${accent(app)}><div class="screens">${shot(st)}</div></div></div>
            </li>`).join('')}
          </ol>
        </div>
        <div class="closeup-stage" aria-hidden="true">
          <div class="phone phone-xl device" id="stage-phone"><div class="screens">${story.map((st, i) => shot(st, i === 0 ? ' class="is-on"' : '')).join('')}</div></div>
          <div class="stage-dots" id="stage-dots">${story.map((_, i) => `<span${i === 0 ? ' class="is-on"' : ''}></span>`).join('')}</div>
        </div>
      </div>
    </section>`;
}

export function trail(apps, studio) {
  const stops = [...apps.filter(a => a.started), ...studio]
    .map((a, order) => ({ ...a, order }))
    .sort((a, b) => a.started.localeCompare(b.started) || a.order - b.order);
  return stops.map(st => `
            <li class="trail-item"${st.color ? ` style="--accent:${esc(st.color)}"` : ''}>
              <span class="trail-node" aria-hidden="true"><img src="${esc(st.icon || 'assets/logo.svg')}" width="24" height="24" alt="" loading="lazy"></span>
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
}

export function footerApps(apps) {
  return apps.map(a => a.link
    ? `<li><a href="${esc(a.link)}"${newTab(a.link)}>${a.icon ? `<img src="${esc(a.icon)}" width="20" height="20" alt="" loading="lazy">` : ''}${esc(a.name)}</a></li>`
    : `<li><span>${esc(a.name)}</span></li>`).join('\n              ');
}

// Structured data: the studio and each app, for search engines and AI tools.
export function jsonLd(apps) {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Main Quest Labs', url: `${SITE}/`, logo: `${SITE}/assets/apple-touch-icon.png`, sameAs: ['https://github.com/mainquestlabs'] },
      { '@type': 'WebSite', name: 'Main Quest Labs', url: `${SITE}/`, publisher: { '@id': `${SITE}/#org` } },
      {
        '@type': 'ItemList',
        name: 'Main Quest Labs apps',
        itemListElement: apps.map((a, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': a.tag === 'iphone' ? 'MobileApplication' : 'WebApplication',
            name: a.name,
            description: a.description,
            ...(a.link ? { url: a.link } : {}),
            ...(a.icon ? { image: `${SITE}/${a.icon}` } : {}),
            operatingSystem: a.tag === 'iphone' ? 'iOS' : 'Any',
            applicationCategory: 'LifestyleApplication',
            author: { '@id': `${SITE}/#org` },
          },
        })),
      },
    ],
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

// Compact rows for the About page.
export function appRows(apps) {
  return apps.map(a => {
    const inner = `${icon(a, 48)}
              <span class="row-text"><span class="row-name">${esc(a.name)}</span><span class="row-desc">${esc(a.description)}</span></span>
              <span class="row-tag">${esc(TAGS[a.tag] || '')}</span>`;
    return a.link
      ? `<li${accent(a)}><a class="row" href="${esc(a.link)}"${newTab(a.link)}>${inner}</a></li>`
      : `<li${accent(a)}><div class="row">${inner}</div></li>`;
  }).join('\n            ');
}
