// ==========================================================================
// DigiBenis Horizon — سازنده‌ی سایت استاتیک
// اجرا:  node scripts/build.mjs
// خروجی: پوشه‌ی dist/  (آماده برای Cloudflare Pages)
// بدون هیچ وابستگی خارجی؛ فقط Node.js نسخه‌ی ۱۸ یا بالاتر.
// ==========================================================================

import { mkdir, writeFile, cp, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  site,
  topics,
  personas,
  principles,
  notHere,
  hereInstead,
  archiveFilters,
  disclaimer,
} from '../src/data/site.mjs';
import { issues } from '../src/data/issues.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const LAST_MOD = '2026-12-23';
const OG_IMAGE = `${site.url}/assets/img/og-cover.jpg`;

/* ---------- آیکون‌ها ---------- */
const ICONS = {
  arrowLeft: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
  arrowUpRight: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  filter: '<path d="M3 5h18l-7 8v5l-4 2v-7L3 5z"/>',
  shield: '<path d="M12 3l7 3v6c0 4.2-2.8 7.3-7 9-4.2-1.7-7-4.8-7-9V6l7-3z"/><path d="m9 12 2 2 4-4"/>',
  sprout: '<path d="M12 21v-9"/><path d="M12 12c0-4 3-7 8-7 0 4-3 7-8 7z"/><path d="M12 15c0-3-2.2-5.5-6-5.5 0 3 2.2 5.5 6 5.5z"/>',
  scale: '<path d="M12 3v18"/><path d="M5 7h14"/><path d="m5 7-2.5 6h5L5 7z"/><path d="m19 7-2.5 6h5L19 7z"/><path d="M8 21h8"/>',
  home: '<path d="m3 11 9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-.9.7-1.5 1.1-1.5 2"/><path d="M12 17h.01"/>',
  send: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
  list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
  message: '<path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.5 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.7A8.4 8.4 0 1 1 21 11.5z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/>',
};

function icon(name, cls = '') {
  return `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
}

const STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/></svg>';

/* ---------- نمادهای SVG مشترک ---------- */
const SVG_DEFS = `
<svg class="svg-defs" aria-hidden="true" focusable="false" width="0" height="0">
  <defs>
    <linearGradient id="g-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffe9bd"/><stop offset=".45" stop-color="#f6b94a"/><stop offset="1" stop-color="#ff7a2e"/>
    </linearGradient>
    <linearGradient id="g-sun" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff3d0"/><stop offset=".5" stop-color="#ffc96a"/><stop offset="1" stop-color="#ff8a3d"/>
    </linearGradient>
    <linearGradient id="g-dune-back" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a2612"/><stop offset=".55" stop-color="#23130c"/><stop offset="1" stop-color="#0d0908"/>
    </linearGradient>
    <linearGradient id="g-dune-mid" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2a1810"/><stop offset="1" stop-color="#0a0808"/>
    </linearGradient>
    <linearGradient id="g-dune-front" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b0b11"/><stop offset="1" stop-color="#06070b"/>
    </linearGradient>
    <linearGradient id="g-horizon" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#f6b94a" stop-opacity="0"/><stop offset=".28" stop-color="#ffb35a" stop-opacity=".7"/><stop offset=".5" stop-color="#ffe1a6"/><stop offset=".72" stop-color="#ff9a45" stop-opacity=".8"/><stop offset="1" stop-color="#f6b94a" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="g-glow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffb45a" stop-opacity=".55"/><stop offset=".55" stop-color="#ff7a2e" stop-opacity=".18"/><stop offset="1" stop-color="#ff7a2e" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <symbol id="logo-mark" viewBox="0 0 48 48">
    <circle cx="24" cy="24" r="22" fill="rgba(8,9,13,.55)" stroke="url(#g-gold)" stroke-width="1.6"/>
    <path d="M14.5 27.5a9.5 9.5 0 0 1 19 0z" fill="url(#g-sun)"/>
    <path d="M9 27.5h30" stroke="url(#g-gold)" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M15.5 33.5h17" stroke="url(#g-gold)" stroke-width="1.3" stroke-linecap="round" opacity=".55"/>
  </symbol>
  <symbol id="horizon-scene" viewBox="0 0 1440 340">
    <ellipse cx="720" cy="250" rx="440" ry="95" fill="url(#g-glow)"/>
    <path d="M0 168 C 140 140 260 196 420 184 C 560 174 650 142 790 158 C 910 172 1000 196 1130 184 C 1260 172 1350 150 1440 160 L1440 340 L0 340 Z" fill="url(#g-dune-back)"/>
    <path d="M0 168 C 140 140 260 196 420 184 C 560 174 650 142 790 158 C 910 172 1000 196 1130 184 C 1260 172 1350 150 1440 160" fill="none" stroke="url(#g-horizon)" stroke-width="2.6"/>
    <path d="M0 216 C 180 190 340 232 520 222 C 700 212 830 186 1010 204 C 1170 220 1300 230 1440 206 L1440 340 L0 340 Z" fill="url(#g-dune-mid)"/>
    <path d="M0 216 C 180 190 340 232 520 222 C 700 212 830 186 1010 204 C 1170 220 1300 230 1440 206" fill="none" stroke="url(#g-horizon)" stroke-width="1.2" opacity=".55"/>
    <path d="M0 268 C 220 246 420 282 660 272 C 900 262 1060 244 1240 262 C 1330 271 1390 274 1440 268 L1440 340 L0 340 Z" fill="url(#g-dune-front)"/>
  </symbol>
</svg>`;

const HORIZON_SVG = `<svg viewBox="0 0 1440 340" preserveAspectRatio="none" aria-hidden="true" focusable="false"><use href="#horizon-scene"></use></svg>`;
const LOGO_SVG = `<svg class="brand-mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="#logo-mark"></use></svg>`;

/* ---------- هدر ---------- */
const NAV = [
  { key: 'home', label: 'خانه', href: (p) => p || './' },
  { key: 'issues', label: 'شماره‌ها', href: (p) => `${p}issues/` },
  { key: 'topics', label: 'محورها', href: (p) => `${p}#topics` },
  { key: 'about', label: 'درباره‌ی Horizon', href: (p) => `${p}about/` },
];

function header(active, p) {
  const desktop = NAV.map((n) => {
    const isActive = active === n.key;
    return `<a href="${n.href(p)}"${isActive ? ' class="is-active" aria-current="page"' : ''}>${n.label}</a>`;
  }).join('');
  const mobile = NAV.map((n) => {
    const isActive = active === n.key;
    return `<a href="${n.href(p)}"${isActive ? ' class="is-active" aria-current="page"' : ''}>${n.label}${icon('chevronLeft')}</a>`;
  }).join('');
  return `
<header class="site-header" id="site-header">
  <div class="container header-inner">
    <a class="brand" href="${p || './'}" aria-label="DigiBenis Horizon — صفحه‌ی اصلی">
      ${LOGO_SVG}
      <span class="brand-text"><span class="brand-name">DigiBenis</span><em class="brand-h">Horizon</em></span>
    </a>
    <nav class="main-nav" aria-label="ناوبری اصلی">${desktop}</nav>
    <div class="header-actions">
      <a class="btn btn-sm btn-primary header-cta" href="${p}ask/">سؤالت را بفرست ${icon('send')}</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-menu" aria-label="باز کردن منو">
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>
  <nav class="mobile-menu" id="site-menu" aria-label="ناوبری موبایل" hidden>
    ${mobile}
    <a class="btn btn-primary" href="${p}ask/">سؤالت را بفرست ${icon('send')}</a>
  </nav>
</header>`;
}

/* ---------- فوتر ---------- */
function footer(p) {
  const phones = site.phones
    .map((ph) => {
      const intl = `+98${ph.raw.slice(1)}`;
      return `<a class="contact-line" href="tel:${intl}">${icon('phone')}<span class="ltr">${ph.display}</span></a>`;
    })
    .join('');
  const topicLinks = topics.map((t) => `<a href="${p}#topics">${t.title}</a>`).join('');
  return `
<footer class="site-footer">
  <div class="footer-horizon" aria-hidden="true">${HORIZON_SVG}</div>
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a class="brand" href="${p || './'}" aria-label="DigiBenis Horizon — صفحه‌ی اصلی">
          ${LOGO_SVG}
          <span class="brand-text"><span class="brand-name">DigiBenis</span><em class="brand-h">Horizon</em></span>
        </a>
        <p class="footer-slogan">${site.slogan}</p>
        <p class="footer-about">Horizon بخشی از برند DigiBenis است؛ مسیری برای فهم بهتر پول و زندگی اقتصادی، با زبان آدم‌های معمولی. اینجا به جای نسخه‌ی آماده، سؤال‌های درست را کنار هم می‌گذاریم.</p>
      </div>
      <div class="footer-col">
        <h3 class="footer-title">صفحه‌ها</h3>
        <nav class="footer-links" aria-label="صفحه‌های سایت">
          <a href="${p || './'}">خانه</a>
          <a href="${p}issues/">آرشیو شماره‌ها</a>
          <a href="${p}about/">درباره‌ی Horizon</a>
          <a href="${p}ask/">سؤالت را بفرست</a>
          <a href="${site.brandUrl}" target="_blank" rel="noopener">digibenis.ir</a>
        </nav>
      </div>
      <div class="footer-col footer-col--topics">
        <h3 class="footer-title">محورهای موضوعی</h3>
        <nav class="footer-links" aria-label="محورهای موضوعی">${topicLinks}</nav>
      </div>
      <div class="footer-col">
        <h3 class="footer-title">تماس با ما</h3>
        <div class="footer-contact">
          <a class="contact-line" href="mailto:${site.email}">${icon('mail')}<span class="ltr">${site.email}</span></a>
          ${phones}
          <a class="contact-line" href="${site.brandUrl}" target="_blank" rel="noopener">${icon('globe')}<span class="ltr">digibenis.ir</span></a>
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© ۱۴۰۵ DigiBenis Horizon — پروژه‌ی ${site.owner}. همه‌ی حقوق محفوظ است.</p>
      <p class="made">${icon('sun')} ساخته‌شده با نگاه به افق</p>
    </div>
  </div>
</footer>`;
}

/* ---------- قالب کلی صفحه ---------- */
function layout({
  title,
  description,
  canonicalPath,
  active = '',
  prefix = '',
  body = '',
  jsonLd = null,
  ogType = 'website',
  noindex = false,
}) {
  const fullTitle = title === site.name ? `${site.name} — ${site.slogan}` : `${title} | ${site.name}`;
  const canonical = `${site.url}/${canonicalPath}`;
  const jsonLdTag = jsonLd
    ? `\n<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`
    : '';
  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${fullTitle}</title>
  <meta name="description" content="${description}">
  <meta name="author" content="${site.owner}">
  <meta name="theme-color" content="#06070b">
  <meta name="color-scheme" content="dark">
  ${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:locale" content="fa_IR">
  <meta property="og:site_name" content="${site.name}">
  <meta property="og:title" content="${fullTitle}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${OG_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="DigiBenis Horizon — ${site.slogan}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${fullTitle}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${OG_IMAGE}">
  <link rel="icon" href="${prefix}assets/img/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${prefix}assets/img/apple-touch-icon.png">
  <link rel="preload" href="${prefix}assets/fonts/Vazirmatn-Variable.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${prefix}assets/fonts/CormorantGaramond-Italic.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${prefix}assets/css/style.css">
  <script>document.documentElement.classList.add('js');</script>${jsonLdTag}
</head>
<body>
  <a class="skip-link" href="#main">رفتن به محتوای اصلی</a>
  ${SVG_DEFS}
  ${header(active, prefix)}
  <main id="main">
${body}
  </main>
  ${footer(prefix)}
  <script src="${prefix}assets/js/main.js" defer></script>
</body>
</html>
`;
}

/* ---------- اجزای مشترک ---------- */
function sectionHead({ num, eyebrow, title, sub = '', center = false }) {
  return `
      <div class="section-head${center ? ' section-head--center' : ''}" data-reveal>
        <p class="eyebrow"><span class="eyebrow-num">${num}</span><span class="eyebrow-line"></span>${eyebrow}</p>
        <h2 class="section-title">${title}</h2>
        ${sub ? `<p class="section-sub">${sub}</p>` : ''}
      </div>`;
}

function issueCard(issue, p, { delay = '0s', featured = false, reveal = true } = {}) {
  const href = `${p}issues/${issue.slug}/`;
  const cls = featured ? 'issue-card issue-card--featured glass is-featured-flag' : 'issue-card glass';
  return `
        <article class="${cls}" data-filters="${issue.filters.join(' ')}"${reveal ? ` data-reveal style="--d:${delay}"` : ''}>
          <a class="issue-cover" href="${href}" aria-label="خواندن شماره‌ی ${issue.number}: ${issue.title}" tabindex="-1">
            <img src="${p}${issue.cover}" alt="${issue.coverAlt}" width="1200" height="675" loading="lazy" decoding="async">
            <span class="issue-num">شماره‌ی <b>${issue.number}</b></span>
            <span class="issue-cat">${issue.category}</span>
          </a>
          <div class="issue-body">
            <div class="issue-meta"><span>${issue.readTime} مطالعه</span><span class="dot"></span><span>${issue.date}</span></div>
            <h3 class="issue-title"><a href="${href}">${issue.title}</a></h3>
            <p class="issue-excerpt">${issue.excerpt}</p>
            <a class="read-link" href="${href}">خواندن شماره ${icon('arrowLeft')}</a>
          </div>
        </article>`;
}

function breadcrumb(items) {
  return `<nav class="breadcrumb" aria-label="مسیر صفحه">${items
    .map((item, i) => {
      const sep = i > 0 ? icon('chevronLeft') : '';
      const node = item.href
        ? `<a href="${item.href}">${item.label}</a>`
        : `<span class="current" aria-current="page">${item.label}</span>`;
      return `${sep}${node}`;
    })
    .join('')}</nav>`;
}

function pageHero({ crumbs, eyebrow, title, lead, extra = '' }) {
  return `
    <section class="page-hero">
      <div class="page-hero-bg" aria-hidden="true">
        <div class="page-hero-glow"></div>
      </div>
      <div class="page-hero-horizon" aria-hidden="true">${HORIZON_SVG}</div>
      <div class="container">
        <div class="page-hero-inner">
          ${breadcrumb(crumbs)}
          <p class="eyebrow"><span class="eyebrow-line"></span>${eyebrow}</p>
          <h1>${title}</h1>
          <p class="page-lead">${lead}</p>
          ${extra}
        </div>
      </div>
    </section>`;
}

/* ---------- صفحه‌ی اصلی ---------- */
function homePage() {
  const p = '';
  const tickerItems = [
    ...topics.map((t) => t.title),
    'تکرار و زمان',
    'بدون نسخه‌ی آماده',
    'برای آدم‌های معمولی',
  ];
  const tickerGroup = tickerItems
    .map((t) => `<span class="ticker-item">${t} ${STAR}</span>`)
    .join('');
  const ticker = `
  <div class="ticker" id="ticker" aria-hidden="true">
    <div class="ticker-track">
      <div class="ticker-group">${tickerGroup}</div>
      <div class="ticker-group">${tickerGroup}</div>
    </div>
  </div>`;

  const topicCards = topics
    .map(
      (t, i) => `
          <article class="topic-card glass" data-reveal style="--d:${(i * 0.05).toFixed(2)}s">
            <span class="topic-icon">${icon(t.icon)}</span>
            <h3 class="topic-title">${t.title}</h3>
            <p class="topic-desc">${t.desc}</p>
            <span class="topic-line" aria-hidden="true"></span>
          </article>`
    )
    .join('');

  const personaItems = personas
    .map(
      (x) => `
            <div class="persona">
              <span class="persona-dot" aria-hidden="true"></span>
              <span><span class="persona-title">${x.title}</span><span class="persona-desc">${x.desc}</span></span>
            </div>`
    )
    .join('');

  const principleCards = principles
    .map(
      (x, i) => `
          <article class="principle-card glass" data-reveal style="--d:${(i * 0.05).toFixed(2)}s">
            <span class="principle-num">${x.num}</span>
            <h3>${x.title}</h3>
            <p>${x.text}</p>
          </article>`
    )
    .join('');

  const body = `
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-bg" aria-hidden="true">
        <div class="hero-stars"></div>
        <div class="hero-glow"></div>
        <div class="hero-sun"></div>
        <div class="hero-flare"></div>
        <div class="hero-horizon">${HORIZON_SVG}</div>
      </div>
      <div class="container hero-inner">
        <div class="hero-content">
          <p class="hero-badge"><span class="pulse-dot" aria-hidden="true"></span> شماره‌ی ۰۱ منتشر شد <span class="sep">·</span> <b>از پیک موتوری تا ساختن دارایی</b></p>
          <h1 class="hero-title" id="hero-title"><span class="line-1">DigiBenis</span> <span class="line-2">Horizon</span></h1>
          <p class="hero-slogan">هنوز یک <span class="hl">سؤال</span> است،<br> نه یک پاسخ.</p>
          <p class="hero-desc">Horizon یک مسیر محتوا، تحقیق و آموزش درباره‌ی سواد مالی است؛ برای این‌که رابطه‌ات با پول و زندگی اقتصادی‌ات را بهتر بفهمی. اینجا به جای نسخه‌ی آماده، سؤال‌های درست را کنارت می‌گذاریم.</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="issues/">دیدن شماره‌ها ${icon('arrowLeft')}</a>
            <a class="btn btn-ghost" href="ask/">سؤالت را بفرست ${icon('send')}</a>
          </div>
          <div class="hero-meta">
            <span>${icon('users')} برای آدم‌های معمولی</span>
            <span>${icon('message')} پرسش‌محور و بدون نسخه‌ی آماده</span>
            <span>${icon('sun')} از پیک موتوری تا صاحب کسب‌وکار کوچک</span>
          </div>
        </div>
      </div>
      <a class="hero-scroll" href="#ticker" aria-label="رفتن به بخش بعدی"><span class="mouse" aria-hidden="true"></span> ادامه</a>
    </section>
    ${ticker}

    <section class="section" id="what">
      <div class="container">
        <div class="intro-grid">
          <div class="intro-copy" data-reveal>
            ${sectionHead({
              num: '۰۱',
              eyebrow: 'افق چیست؟',
              title: 'پاسخ آماده نمی‌سازیم؛ یاد می‌گیریم <span class="text-grad">درست‌تر سؤال کنیم.</span>',
            })}
            <p>Horizon از یک سؤال ساده شروع شد: چرا خیلی از ما، با این‌که کار می‌کنیم و درآمد داریم، از رابطه‌مان با پول و زندگی اقتصادی راضی نیستیم؟ جواب‌ها آن‌قدرها هم ساده نیستند که در یک فرمول خلاصه شوند.</p>
            <p>پس اینجا به جای «چطور پولدار شویم؟»، سؤال‌های نزدیک‌تری را کنار هم می‌گذاریم: <strong>درآمدم را چطور بیشتر کنم؟ کجاهای هزینه‌هایم را نمی‌بینم؟ پولم چه‌قدر ارزشش را از دست می‌دهد؟ چطور بدون ترس پس‌انداز کنم؟ قسطی که می‌گیرم فردا چه باری روی دوشم می‌گذارد؟</strong></p>
            <p>اسمش را گذاشته‌ایم Horizon، چون افق جایی است که هم پایانِ دیدن است، هم شروعِ دیدن. آنجا می‌ایستیم، به مسیر نگاه می‌کنیم و قدم بعدی را انتخاب می‌کنیم.</p>
            <a class="read-link" href="about/">درباره‌ی Horizon و چرایی‌اش ${icon('arrowLeft')}</a>
          </div>
          <aside class="glance-card glass" data-reveal style="--d:.12s" aria-label="Horizon در یک نگاه">
            <div class="glance-art" aria-hidden="true">
              <span class="mini-sun"></span>
              ${HORIZON_SVG}
            </div>
            <div class="glance-list">
              <div class="glance-row"><span class="glance-label">محور موضوعی</span><span class="glance-num">۶ <small>محور</small></span></div>
              <div class="glance-row"><span class="glance-label">شماره‌ی منتشرشده</span><span class="glance-num">${issues.length.toLocaleString('fa-IR')} <small>شماره</small></span></div>
              <div class="glance-row"><span class="glance-label">اولین قدم</span><span class="glance-num glance-num--text">یک عادت کوچک</span></div>
            </div>
            <p class="glance-note">هر شماره یک موضوع را از چند زاویه نگاه می‌کند: یک ایده‌ی محوری، چند سؤال برای فکر کردن و یک قدم کوچک برای همین هفته.</p>
          </aside>
        </div>
      </div>
    </section>

    <section class="section section--alt" id="issues">
      <div class="container">
        ${sectionHead({
          num: '۰۲',
          eyebrow: 'شماره‌ها',
          title: 'تازه‌ترین شماره‌ها',
          sub: 'از یک موتور و یک کیف پول تا سه ظرف هزینه، تورم و اقساط. هر شماره را می‌توانی در چند دقیقه بخوانی و همان روز یک قدم کوچک برداری.',
        })}
        <div class="issues-grid issues-grid--featured">
          ${issueCard(issues[0], p, { featured: true, delay: '0s' })}
          ${issues
            .slice(1)
            .map((issue, i) => issueCard(issue, p, { delay: `${(0.06 + i * 0.06).toFixed(2)}s` }))
            .join('')}
        </div>
        <div class="section-foot" data-reveal>
          <a class="btn btn-ghost" href="issues/">همه‌ی شماره‌ها در آرشیو ${icon('arrowLeft')}</a>
        </div>
      </div>
    </section>

    <section class="section" id="topics">
      <div class="container">
        ${sectionHead({
          num: '۰۳',
          eyebrow: 'محورهای موضوعی',
          title: 'شش محور، یک نگاه واحد به زندگی اقتصادی',
          sub: 'این محورها از هم جدا نیستند؛ پولی که امروز خرج می‌کنی، فردایی را می‌سازد که پس‌انداز می‌کنی. هر شماره، یکی از این محورها را برمی‌دارد و با بقیه 연결 می‌کند.',
        })}
        <div class="topics-grid">${topicCards}</div>
      </div>
    </section>

    <section class="section section--alt" id="for-who">
      <div class="container">
        <div class="audience-grid">
          <div class="audience-copy" data-reveal>
            ${sectionHead({
              num: '۰۴',
              eyebrow: 'برای چه کسی؟',
              title: 'برای آدم‌های معمولی؛ نه فقط برای اهل بازار.',
              sub: 'Horizon برای کسی نوشته می‌شود که شاید هیچ‌وقت کتاب اقتصاد نخوانده باشد. برای کسی که درآمدش ثابت نیست، از این ماه به آن ماه فرق می‌کند و می‌خواهد بدون شرم یا اضطراب، تصمیم‌های بهتری بگیرد.',
            })}
            <div class="persona-grid">${personaItems}</div>
          </div>
          <aside class="quote-card glass" data-reveal style="--d:.12s">
            <span class="quote-mark" aria-hidden="true">”</span>
            <p class="quote-text">یک عادت کوچک و یک مبلغ کوچک، اگر با <span class="text-grad">تکرار و زمان</span> همراه شود، می‌تواند مسیر مالی آدم را عوض کند.</p>
            <div class="quote-foot">
              <span>ایده‌ی محوری شماره‌ی ۰۱</span>
              <a class="read-link" href="issues/${issues[0].slug}/">خواندن «${issues[0].title}» ${icon('arrowLeft')}</a>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <section class="section" id="approach">
      <div class="container">
        ${sectionHead({
          num: '۰۵',
          eyebrow: 'رویکرد ما',
          title: 'لحن ما: انسانی، پرسش‌محور، بدون نسخه‌ی آماده.',
          sub: 'ما باور داریم آدم‌ها با نصیحت عوض نمی‌شوند؛ با دیدن و پرسیدن عوض می‌شوند. این چهار اصل، راهنمای نوشتن هر شماره است.',
        })}
        <div class="principles-grid">${principleCards}</div>
        <div class="approach-lists">
          <div class="list-panel list-panel--not" data-reveal>
            <h3>${icon('x')} چه چیزهایی اینجا پیدا نمی‌کنی</h3>
            <ul>${notHere.map((x) => `<li>${x}</li>`).join('')}</ul>
          </div>
          <div class="list-panel list-panel--yes glass" data-reveal style="--d:.08s">
            <h3>${icon('check')} در عوض، این‌ها را پیدا می‌کنی</h3>
            <ul>${hereInstead.map((x) => `<li>${x}</li>`).join('')}</ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tight" id="ask">
      <div class="container">
        <div class="ask-panel glass" data-reveal>
          <p class="eyebrow"><span class="eyebrow-num">۰۶</span><span class="eyebrow-line"></span>سؤالت را بفرست</p>
          <div class="ask-panel-inner">
            <h2 class="ask-title">سؤال تو، شماره‌ی بعدی را می‌سازد.</h2>
            <p class="ask-text">اگر در زندگی اقتصادی‌ات به چیزی برخورده‌ای که جواب روشنی برایش پیدا نکرده‌ای، برای ما بنویس. شاید سؤال تو، شروع شماره‌ی بعدی باشد. لازم نیست سؤالت کامل یا تخصصی باشد؛ همان شکلی که در ذهنت هست بنویس.</p>
            <div class="ask-actions">
              <a class="btn btn-primary" href="ask/">فرستادن سؤال ${icon('arrowLeft')}</a>
              <a class="btn btn-ghost" href="mailto:${site.email}">ایمیل مستقیم ${icon('mail')}</a>
            </div>
            <p class="ask-note">فرم ساده است؛ بدون ثبت‌نام و بدون ذخیره‌ی اطلاعات. اگر ایمیل نداری، می‌توانی متن سؤال را کپی کنی یا به شماره‌های تماس پیام بدهی.</p>
          </div>
          <div class="ask-art" aria-hidden="true">${HORIZON_SVG}</div>
        </div>
      </div>
    </section>

    <div class="container">
      <div class="family-band glass" data-reveal>
        <p class="family-text">${LOGO_SVG}<span><b>DigiBenis Horizon</b> بخشی از برند <b>DigiBenis</b> است؛ برای آشنایی با دیگر کارهای دیجی‌بنیس به خانه‌ی اصلی آن سر بزن.</span></p>
        <a class="family-link" href="${site.brandUrl}" target="_blank" rel="noopener">digibenis.ir ${icon('arrowUpRight')}</a>
      </div>
    </div>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${site.url}/#website`,
        url: `${site.url}/`,
        name: site.name,
        description: site.description,
        inLanguage: 'fa-IR',
        publisher: { '@id': `${site.url}/#organization` },
      },
      {
        '@type': 'Organization',
        '@id': `${site.url}/#organization`,
        name: site.name,
        url: `${site.url}/`,
        logo: `${site.url}/assets/img/apple-touch-icon.png`,
        email: site.email,
        founder: { '@type': 'Person', name: site.owner },
        parentOrganization: { '@type': 'Organization', name: site.brand, url: site.brandUrl },
        sameAs: [site.brandUrl],
      },
    ],
  };

  return layout({
    title: site.name,
    description: site.description,
    canonicalPath: '',
    active: 'home',
    prefix: p,
    body,
    jsonLd,
  });
}

/* ---------- آرشیو شماره‌ها ---------- */
function archivePage() {
  const p = '../';
  const filters = archiveFilters
    .map(
      (f, i) =>
        `<button class="filter-btn${i === 0 ? ' is-selected' : ''}" type="button" data-filter="${f.key}" aria-pressed="${i === 0 ? 'true' : 'false'}">${f.label}</button>`
    )
    .join('');
  const cards = issues.map((issue, i) => issueCard(issue, p, { delay: `${(i * 0.05).toFixed(2)}s` })).join('');
  const body = `
    ${pageHero({
      crumbs: [{ label: 'خانه', href: p }, { label: 'آرشیو شماره‌ها' }],
      eyebrow: 'آرشیو شماره‌ها',
      title: 'آرشیو شماره‌ها',
      lead: 'همه‌ی شماره‌های Horizon، به ترتیب تازگی. هر شماره یک موضوع را با یک ایده‌ی محوری، چند پرسش برای فکر کردن و یک قدم کوچک دنبال می‌کند. با دکمه‌های زیر می‌توانی شماره‌ها را بر اساس محور دلخواهت ببینی.',
    })}
    <section class="section section--tight">
      <div class="container">
        <div class="filter-bar" role="group" aria-label="فیلتر شماره‌ها بر اساس محور">${filters}</div>
        <p class="filter-count" id="filter-count" aria-live="polite">نمایش ${issues.length.toLocaleString('fa-IR')} شماره</p>
        <div class="archive-grid" id="archive-grid">
          ${cards}
          <p class="filter-empty" id="filter-empty" hidden>برای این محور هنوز شماره‌ای منتشر نشده است؛ اما می‌توانی سؤالت را درباره‌ی همین موضوع برای ما بفرستی.</p>
        </div>
        <div class="ask-panel glass" data-reveal style="margin-top:clamp(2.5rem,6vw,4.5rem)">
          <p class="eyebrow"><span class="eyebrow-line"></span>سؤالت را بفرست</p>
          <div class="ask-panel-inner">
            <h2 class="ask-title">موضوعی که دنبالش هستی پیدا نشد؟</h2>
            <p class="ask-text">شماره‌های بعدی را سؤال‌های شما می‌سازند. اگر درباره‌ی یکی از محورها سؤالی داری، برای ما بنویس تا در برنامه‌ی شماره‌های بعدی به آن فکر کنیم.</p>
            <div class="ask-actions">
              <a class="btn btn-primary" href="${p}ask/">فرستادن سؤال ${icon('arrowLeft')}</a>
              <a class="btn btn-ghost" href="${p}">بازگشت به خانه</a>
            </div>
          </div>
          <div class="ask-art" aria-hidden="true">${HORIZON_SVG}</div>
        </div>
      </div>
    </section>`;

  return layout({
    title: 'آرشیو شماره‌ها',
    description:
      'همه‌ی شماره‌های DigiBenis Horizon در یک نگاه: از پیک موتوری تا ساختن دارایی، سه ظرف پول، تورم و حفظ ارزش پول، و قسط و بدهی.',
    canonicalPath: 'issues/',
    active: 'issues',
    prefix: p,
    body,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'آرشیو شماره‌های DigiBenis Horizon',
      url: `${site.url}/issues/`,
      inLanguage: 'fa-IR',
      isPartOf: { '@id': `${site.url}/#website` },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: issues.map((issue, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: issue.title,
          url: `${site.url}/issues/${issue.slug}/`,
        })),
      },
    },
  });
}

/* ---------- صفحه‌ی هر شماره ---------- */
function issuePage(issue, index) {
  const p = '../../';
  const prev = issues[index - 1];
  const next = issues[index + 1];
  const toc = issue.sections
    .map(
      (s, i) => `<a href="#${s.id}"${i === 0 ? ' class="is-current" aria-current="true"' : ''}>${s.heading}</a>`
    )
    .join('');
  const sections = issue.sections
    .map((s) => `<section aria-labelledby="${s.id}"><h2 id="${s.id}">${s.heading}</h2>${s.html}</section>`)
    .join('\n');
  const questions = issue.questions.map((q) => `<li>${q}</li>`).join('');
  const canUrl = `${site.url}/issues/${issue.slug}/`;

  const prevCard = prev
    ? `<a class="post-card glass" href="${p}issues/${prev.slug}/"><span class="post-label">${icon('arrowLeft')} شماره‌ی قبلی · ${prev.number}</span><span class="post-title">${prev.title}</span></a>`
    : `<span class="post-card post-card--empty" aria-hidden="true"></span>`;
  const nextCard = next
    ? `<a class="post-card glass is-next" href="${p}issues/${next.slug}/"><span class="post-label">شماره‌ی بعدی · ${next.number} ${icon('arrowLeft')}</span><span class="post-title">${next.title}</span></a>`
    : `<span class="post-card post-card--empty" aria-hidden="true"></span>`;

  const body = `
    <div class="progress-bar" aria-hidden="true"><span id="reading-progress"></span></div>
    <article>
      <header class="article-hero">
        <div class="article-hero-bg" aria-hidden="true"></div>
        <div class="container">
          <div class="article-hero-inner">
            ${breadcrumb([{ label: 'خانه', href: p }, { label: 'شماره‌ها', href: `${p}issues/` }, { label: `شماره‌ی ${issue.number}` }])}
            <div class="article-meta">
              <span class="meta-num">شماره‌ی <b>${issue.number}</b></span>
              <span>${issue.category}</span>
              <span class="dot" aria-hidden="true"></span>
              <span>${issue.readTime} مطالعه</span>
              <span class="dot" aria-hidden="true"></span>
              <span>${issue.date}</span>
            </div>
            <h1 class="article-title">${issue.title}</h1>
            <p class="article-lead">${issue.lead}</p>
          </div>
          <figure class="article-cover" data-reveal>
            <img src="${p}${issue.cover}" alt="${issue.coverAlt}" width="1200" height="675" fetchpriority="high" decoding="async">
            <figcaption>تصویرسازی اختصاصی Horizon</figcaption>
          </figure>
        </div>
      </header>

      <div class="container article-layout">
        <aside class="toc glass" aria-label="فهرست این شماره">
          <p class="toc-title">${icon('list')} فهرست این شماره</p>
          <nav class="toc-list">${toc}</nav>
          <p class="toc-cta">سؤالی درباره‌ی این شماره داری؟ <a href="${p}ask/">برای ما بفرست</a>.</p>
        </aside>

        <div class="prose">
          ${sections}

          <div class="question-box">
            <h2>${icon('message')} پرسش‌های این شماره</h2>
            <ol class="question-list">${questions}</ol>
          </div>

          <div class="step-box">
            <h2>${icon('sun')} ${issue.step.title}</h2>
            <p>${issue.step.text}</p>
          </div>

          <p class="disclaimer">${icon('info')}<span><strong>یادآوری:</strong> ${disclaimer}</span></p>
        </div>
      </div>

      <div class="container article-end">
        <nav class="post-nav" aria-label="شماره‌های قبلی و بعدی">
          ${prevCard}
          ${nextCard}
        </nav>
        <div class="article-actions">
          <a class="btn btn-ghost" href="${p}issues/">${icon('arrowLeft')} بازگشت به آرشیو شماره‌ها</a>
        </div>
      </div>
    </article>`;

  return layout({
    title: issue.title,
    description: issue.excerpt,
    canonicalPath: `issues/${issue.slug}/`,
    active: 'issues',
    prefix: p,
    body,
    ogType: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: issue.title,
      description: issue.excerpt,
      image: `${site.url}/${issue.cover}`,
      datePublished: issue.dateISO,
      dateModified: issue.dateISO,
      inLanguage: 'fa-IR',
      articleSection: issue.category,
      author: { '@type': 'Person', name: site.owner },
      publisher: {
        '@type': 'Organization',
        name: site.name,
        logo: { '@type': 'ImageObject', url: `${site.url}/assets/img/apple-touch-icon.png` },
      },
      mainEntityOfPage: { '@type': 'WebPage', '@id': canUrl },
      isPartOf: { '@id': `${site.url}/#website` },
    },
  });
}

/* ---------- صفحه‌ی درباره ---------- */
function aboutPage() {
  const p = '../';
  const principleCards = principles
    .map(
      (x, i) => `
            <article class="principle-card glass" data-reveal style="--d:${(i * 0.05).toFixed(2)}s">
              <span class="principle-num">${x.num}</span>
              <h3>${x.title}</h3>
              <p>${x.text}</p>
            </article>`
    )
    .join('');

  const body = `
    ${pageHero({
      crumbs: [{ label: 'خانه', href: p }, { label: 'درباره‌ی Horizon' }],
      eyebrow: 'درباره‌ی Horizon',
      title: 'ما یک افق داریم، نه یک نسخه‌ی آماده.',
      lead: 'DigiBenis Horizon بخشی از برند DigiBenis است؛ مسیری برای فهم بهتر پول و زندگی اقتصادی، با زبان آدم‌های معمولی.',
    })}
    <section class="section section--tight">
      <div class="container">
        <div class="about-grid">
          <div class="about-prose" data-reveal>
            <h2>افق از کجا آمد؟</h2>
            <p>DigiBenis Horizon از یک دغدغه‌ی ساده شروع شد: آموزش‌های مالی زیادند، اما بیشترشان یا خیلی تخصصی‌اند یا خیلی خوش‌بین. یا از آدم می‌خواهند در جایی «سود تضمینی» بگیرد، یا او را با انبوهی از اصطلاح رها می‌کنند.</p>
            <p>در این میان، آدم‌های معمولی هستند: پیک موتوری، کارمند، فروشنده، خانه‌دار، صاحب یک مغازه یا کارگاه کوچک. کسانی که کار می‌کنند، پول درمی‌آورند و آخر ماه هم می‌پرسند: «چه شد؟» Horizon برای همین فاصله ساخته شد.</p>
            <h2>Horizon چه کاری می‌کند؟</h2>
            <p>هر شماره یک موضوع از محورهای شش‌گانه را برمی‌دارد و از چند زاویه نگاهش می‌کند: یک ایده‌ی محوری، چند پرسش برای فکر کردن، و یک قدم کوچک که همان هفته می‌شود برداشت. ما دنبال «جواب» نیستیم؛ دنبال ساختن نگاه و عادت هستیم.</p>
            <blockquote>«${site.slogan}»</blockquote>
            <h2>چه کسی پشت Horizon است؟</h2>
            <p>DigiBenis Horizon پروژه‌ی <strong>${site.owner}</strong> است و زیر برند DigiBenis در <a href="${site.brandUrl}" target="_blank" rel="noopener" style="color:var(--gold-soft);border-bottom:1px solid rgba(246,185,74,.4)">digibenis.ir</a> منتشر می‌شود. اینجا نوشته‌ها با نگاه انسانی و پرسش‌محور نوشته می‌شوند؛ بدون وعده‌ی ثروت یک‌شبه و بدون بازی با هیجان مخاطب.</p>
            <p>اگر سؤالی داری، پیشنهادی برای بهتر شدن شماره‌ها داری یا می‌خواهی موضوعی را پیشنهاد بدهی، خوشحال می‌شویم بشنویم. سؤال‌ها را می‌خوانیم و موضوع‌های پرتکرار را در شماره‌های بعدی دنبال می‌کنیم.</p>
            <h2>اصول کاری ما</h2>
            <div class="principles-grid principles-grid--2">${principleCards}</div>
          </div>
          <aside class="about-side" data-reveal style="--d:.1s">
            <div class="info-card glass">
              <div class="info-owner">
                <span class="monogram" aria-hidden="true">اص</span>
                <span><b>${site.owner}</b><span>مالک و نویسنده‌ی DigiBenis Horizon</span></span>
              </div>
              <div class="info-row"><span class="info-label">نام پروژه</span><span class="info-value">DigiBenis Horizon</span></div>
              <div class="info-row"><span class="info-label">برند</span><span class="info-value"><a href="${site.brandUrl}" target="_blank" rel="noopener">DigiBenis — digibenis.ir</a></span></div>
              <div class="info-row"><span class="info-label">شعار</span><span class="info-value">${site.slogan}</span></div>
              <div class="info-row"><span class="info-label">مخاطب</span><span class="info-value">آدم‌های معمولی</span></div>
              <div class="info-row"><span class="info-label">محورها</span><span class="info-value">شش محور موضوعی</span></div>
              <div class="info-row"><span class="info-label">شماره‌های منتشرشده</span><span class="info-value">${issues.length.toLocaleString('fa-IR')} شماره</span></div>
            </div>
            <div class="about-cta">
              <h3>سؤالی داری؟</h3>
              <p>سؤال تو می‌تواند شروع شماره‌ی بعدی باشد. فرم ساده است و اطلاعاتی ذخیره نمی‌کند.</p>
              <a class="btn btn-primary btn-block" href="${p}ask/">سؤالت را بفرست ${icon('arrowLeft')}</a>
            </div>
          </aside>
        </div>
      </div>
    </section>`;

  return layout({
    title: 'درباره‌ی Horizon',
    description:
      'درباره‌ی DigiBenis Horizon؛ پروژه‌ی احمد صفاربنیس زیر برند DigiBenis. افق چیست، چه کاری می‌کند، برای چه کسی نوشته می‌شود و اصول کاری‌اش چیست.',
    canonicalPath: 'about/',
    active: 'about',
    prefix: p,
    body,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'درباره‌ی DigiBenis Horizon',
      url: `${site.url}/about/`,
      inLanguage: 'fa-IR',
      isPartOf: { '@id': `${site.url}/#website` },
      about: {
        '@type': 'Organization',
        name: site.name,
        url: `${site.url}/`,
        founder: { '@type': 'Person', name: site.owner },
        parentOrganization: { '@type': 'Organization', name: site.brand, url: site.brandUrl },
      },
    },
  });
}

/* ---------- صفحه‌ی سؤالت را بفرست ---------- */
function askPage() {
  const p = '../';
  const options = [...topics.map((t) => `<option value="${t.title}">${t.title}</option>`), '<option value="موضوع دیگر">موضوع دیگر</option>'].join('');
  const body = `
    ${pageHero({
      crumbs: [{ label: 'خانه', href: p }, { label: 'سؤالت را بفرست' }],
      eyebrow: 'سؤالت را بفرست',
      title: 'سؤالت را بنویس؛ شاید شماره‌ی بعدی از آن شروع شود.',
      lead: 'لازم نیست سؤالت کامل یا تخصصی باشد. همان شکلی بنویس که در ذهنت هست؛ از بودجه‌ی خانه تا قسط و پس‌انداز و درآمد. سؤال‌ها را می‌خوانیم و موضوع‌های پرتکرار را در شماره‌های بعدی دنبال می‌کنیم.',
    })}
    <section class="section section--tight">
      <div class="container">
        <div class="ask-grid">
          <div class="form-card glass" data-reveal>
            <form id="ask-form" class="ask-form" action="mailto:${site.email}" method="post" enctype="text/plain" data-email="${site.email}">
              <div class="form-head">
                <h2>فرم فرستادن سؤال</h2>
                <p>فقط نوشتن سؤال لازم است؛ بقیه‌ی گزینه‌ها اختیاری‌اند.</p>
              </div>
              <div class="form-grid-2">
                <div class="field">
                  <label for="ask-name">اسمت <span class="optional">(اختیاری)</span></label>
                  <input id="ask-name" name="name" type="text" autocomplete="name" maxlength="60" placeholder="مثلاً احمد">
                </div>
                <div class="field">
                  <label for="ask-contact">راه ارتباطی <span class="optional">(اختیاری)</span></label>
                  <input id="ask-contact" name="contact" type="text" maxlength="120" placeholder="ایمیل یا شماره تماس">
                </div>
              </div>
              <div class="field">
                <label for="ask-topic">سؤالت درباره‌ی کدام محور است؟</label>
                <select id="ask-topic" name="topic">${options}</select>
              </div>
              <div class="field">
                <label for="ask-question">سؤالت را بنویس</label>
                <textarea id="ask-question" name="question" required maxlength="3000" placeholder="مثلاً: حقوق ثابتم کفاف هزینه‌ها را نمی‌دهد و هر ماه کمی قرض می‌آورم. از کجا شروع کنم که این چرخه تمام شود؟"></textarea>
              </div>
              <div class="form-actions">
                <button type="submit" class="btn btn-primary">ارسال با ایمیل ${icon('mail')}</button>
                <button type="button" class="btn btn-ghost" id="copy-question">${icon('copy')} کپی متن سؤال</button>
              </div>
              <p class="form-status" id="form-status" role="status" aria-live="polite"></p>
              <div class="form-note">
                ${icon('info')}
                <p><b>این فرم اطلاعات را ذخیره نمی‌کند.</b> با زدن «ارسال با ایمیل»، برنامه‌ی ایمیل تو باز می‌شود و متن آماده به <span class="ltr" style="direction:ltr;display:inline-block">${site.email}</span> فرستاده می‌شود. اگر ایمیل نداری یا پنجره‌ای باز نشد، متن را با دکمه‌ی «کپی متن سؤال» کپی کن و از راه‌های تماس روبه‌رو برای ما بفرست.</p>
              </div>
            </form>
          </div>

          <aside class="ask-side" data-reveal style="--d:.1s">
            <div class="side-card glass">
              <h3>چطور کار می‌کند؟</h3>
              <ul class="side-list">
                <li>${icon('check')}<span>سؤالت را بنویس و اگر دوست داشتی، اسم و راه ارتباطی‌ات را هم اضافه کن.</span></li>
                <li>${icon('check')}<span>دکمه‌ی «ارسال با ایمیل» برنامه‌ی ایمیل تو را با متن آماده باز می‌کند؛ فقط دکمه‌ی ارسال را بزن.</span></li>
                <li>${icon('check')}<span>اگر ترجیح می‌دهی مستقیم پیام بدهی، از راه‌های تماس پایین استفاده کن.</span></li>
                <li>${icon('check')}<span>سؤال‌ها را می‌خوانیم و موضوع‌های پرتکرار را در شماره‌های بعدی دنبال می‌کنیم.</span></li>
              </ul>
            </div>

            <div class="side-card glass">
              <h3>راه‌های تماس مستقیم</h3>
              <div class="contact-actions">
                <a class="contact-btn" href="mailto:${site.email}">${icon('mail')}<span>ایمیل</span><span class="ltr">${site.email}</span></a>
                ${site.phones
                  .map(
                    (ph) =>
                      `<a class="contact-btn" href="tel:+98${ph.raw.slice(1)}">${icon('phone')}<span>تماس یا پیام</span><span class="ltr">${ph.display}</span></a>`
                  )
                  .join('')}
                <a class="contact-btn" href="${site.brandUrl}" target="_blank" rel="noopener">${icon('globe')}<span>وب‌سایت برند</span><span class="ltr">digibenis.ir</span></a>
              </div>
            </div>

            <div class="side-card glass">
              <h3>شاید بپرسی</h3>
              <div class="faq-list">
                <details class="faq-item">
                  <summary>آیا اطلاعاتم جایی ذخیره می‌شود؟</summary>
                  <p>نه. این سایت استاتیک است و فرم، سرور ندارد. متن سؤال فقط در ایمیل خودت قرار می‌گیرد و وقتی Send را بزنی، برای ما فرستاده می‌شود.</p>
                </details>
                <details class="faq-item">
                  <summary>اگر برنامه‌ی ایمیل نداشتم چه؟</summary>
                  <p>متن سؤال را با دکمه‌ی «کپی متن سؤال» کپی کن و آن را از طریق پیامک یا پیام‌رسان به یکی از شماره‌های تماس بفرست.</p>
                </details>
                <details class="faq-item">
                  <summary>چه سؤال‌هایی مناسب‌ترند؟</summary>
                  <p>هر سؤالی که به یکی از محورهای شش‌گانه مربوط باشد؛ از بودجه‌ی خانه تا قسط، پس‌انداز و حفظ ارزش پول. لازم نیست سؤالت حرفه‌ای یا کامل باشد.</p>
                </details>
                <details class="faq-item">
                  <summary>آیا به همه‌ی سؤال‌ها جواب می‌دهید؟</summary>
                  <p>امکان پاسخ مستقیم به همه‌ی سؤال‌ها نیست؛ اما همه را می‌خوانیم و موضوع‌های پرتکرار را در شماره‌های بعدی دنبال می‌کنیم.</p>
                </details>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>`;

  return layout({
    title: 'سؤالت را بفرست',
    description:
      'سؤالت درباره‌ی پول، درآمد، هزینه، پس‌انداز یا بدهی را برای DigiBenis Horizon بفرست. فرم ساده است، اطلاعاتی ذخیره نمی‌کند و از طریق ایمیل یا شماره‌های تماس در دسترس است.',
    canonicalPath: 'ask/',
    active: 'ask',
    prefix: p,
    body,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: 'سؤالت را بفرست — DigiBenis Horizon',
      url: `${site.url}/ask/`,
      inLanguage: 'fa-IR',
      isPartOf: { '@id': `${site.url}/#website` },
      about: { '@id': `${site.url}/#organization` },
    },
  });
}

/* ---------- صفحه‌ی ۴۰۴ ---------- */
function notFoundPage() {
  const p = '/';
  const body = `
    <section class="notfound">
      <div class="notfound-bg" aria-hidden="true"></div>
      <div class="page-hero-horizon" aria-hidden="true">${HORIZON_SVG}</div>
      <div class="container">
        <p class="notfound-code" aria-hidden="true">۴۰۴</p>
        <h1>این صفحه در افق پیدا نشد.</h1>
        <p>شاید نشانی را اشتباه وارد کرده‌ای، یا این صفحه هنوز ساخته نشده است. از خانه یا آرشیو شماره‌ها ادامه بده.</p>
        <div class="notfound-actions">
          <a class="btn btn-primary" href="/">بازگشت به خانه ${icon('arrowLeft')}</a>
          <a class="btn btn-ghost" href="/issues/">دیدن آرشیو شماره‌ها</a>
        </div>
      </div>
    </section>`;
  return layout({
    title: 'صفحه پیدا نشد',
    description: 'صفحه‌ی مورد نظر در DigiBenis Horizon پیدا نشد.',
    canonicalPath: '404.html',
    prefix: p,
    body,
    noindex: true,
  });
}

/* ---------- فایل‌های کمکی ---------- */
function sitemap(pages) {
  const urls = pages
    .filter((pg) => !pg.noindex)
    .map(
      (pg) => `  <url>
    <loc>${site.url}/${pg.canonicalPath}</loc>
    <lastmod>${LAST_MOD}</lastmod>
    <changefreq>${pg.changefreq || 'monthly'}</changefreq>
    <priority>${pg.priority || '0.7'}</priority>
  </url>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

const ROBOTS = `User-agent: *
Allow: /

Sitemap: ${site.url}/sitemap.xml
`;

const HEADERS = `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(), microphone=(), camera=()

/*.html
  Cache-Control: public, max-age=0, must-revalidate

/assets/css/*
  Cache-Control: public, max-age=604800

/assets/js/*
  Cache-Control: public, max-age=604800

/assets/fonts/*
  Cache-Control: public, max-age=2592000

/assets/img/*
  Cache-Control: public, max-age=2592000
`;

/* ---------- ساخت ---------- */
async function build() {
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });

  const pages = [
    { file: 'index.html', canonicalPath: '', html: homePage(), priority: '1.0', changefreq: 'weekly' },
    { file: 'issues/index.html', canonicalPath: 'issues/', html: archivePage(), priority: '0.9', changefreq: 'weekly' },
    ...issues.map((issue, index) => ({
      file: `issues/${issue.slug}/index.html`,
      canonicalPath: `issues/${issue.slug}/`,
      html: issuePage(issue, index),
      priority: '0.8',
      changefreq: 'monthly',
    })),
    { file: 'about/index.html', canonicalPath: 'about/', html: aboutPage(), priority: '0.6' },
    { file: 'ask/index.html', canonicalPath: 'ask/', html: askPage(), priority: '0.7' },
    { file: '404.html', canonicalPath: '404.html', html: notFoundPage(), noindex: true },
  ];

  for (const pg of pages) {
    const target = path.join(dist, pg.file);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, pg.html, 'utf8');
  }

  await cp(path.join(root, 'assets'), path.join(dist, 'assets'), { recursive: true });
  await writeFile(path.join(dist, 'sitemap.xml'), sitemap(pages), 'utf8');
  await writeFile(path.join(dist, 'robots.txt'), ROBOTS, 'utf8');
  await writeFile(path.join(dist, '_headers'), HEADERS, 'utf8');

  console.log(`✔ DigiBenis Horizon ساخته شد: ${pages.length} صفحه در dist/`);
  pages.forEach((pg) => console.log(`  - /${pg.canonicalPath}`));
}

build().catch((err) => {
  console.error('خطا در ساخت سایت:', err);
  process.exitCode = 1;
});
