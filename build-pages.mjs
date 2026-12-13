import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const routes = [
  { path: '/', file: 'index.html', label: 'Ana səhifə' },
  { path: '/about', file: 'about.html', label: 'Haqqımızda' },
  { path: '/features', file: 'features.html', label: 'İmkanlar' },
  { path: '/how-it-works', file: 'how-it-works.html', label: 'Necə işləyir' },
  { path: '/calculator', file: 'calculator.html', label: 'Kalkulyator' },
  { path: '/privacy', file: 'privacy.html', label: 'Məxfilik' },
  { path: '/faq', file: 'faq.html', label: 'Suallar' },
  { path: '/contact', file: 'contact.html', label: 'Əlaqə' },
];
const brand = '<img class="brand-mark" src="/assets/mark.svg" width="42" height="38" alt=""><span>Leylimon</span>';
const arrow = '<i class="arrow" aria-hidden="true"></i>';
const phone = '<a href="tel:+994702937301">+994 70 293 73 01</a>';
const [homeHero, privacyHero, calculator] = await Promise.all([
  readFile(new URL('./templates/home.fragment', import.meta.url), 'utf8'),
  readFile(new URL('./templates/privacy.fragment', import.meta.url), 'utf8'),
  readFile(new URL('./templates/calculator.fragment', import.meta.url), 'utf8')
]);

const versionedFiles = ['site.css', 'reference.css', 'theme.js', 'finance.js', 'motion.js', 'legacy-links.js'];
const assetPath = Object.fromEntries(await Promise.all(versionedFiles.map(async file => {
  const content = await readFile(new URL(file, import.meta.url));
  const revision = createHash('sha256').update(content).digest('hex').slice(0, 12);
  return [file, `/${file}?v=${revision}`];
})));

function photo(file, width, height, alt = '', eager = false) {
  return `<img src="/assets/${file}.webp" width="${width}" height="${height}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

function action(path, label, style = 'action') {
  return `<a class="${style}" href="${path}"${style === 'action' ? ' data-magnetic' : ''}>${label} ${arrow}</a>`;
}

function hero(style, category, title, picture) {
  return `<section id="basla" class="route-hero ${style}" aria-labelledby="hero-title">
      <div class="route-copy"><p class="micro">${category}</p><h1 id="hero-title" aria-label="${title.replaceAll('<br>', ' ')}">${title.split('<br>').map(line => `<span class="headline-line">${line}</span>`).join(' ')}</h1></div>
      <figure class="route-picture" data-depth>${picture}</figure>
    </section>`;
}

const illustrations = {
  bars: '<path d="M5 20v-5m7 5V8m7 12V4"/><circle cx="5" cy="9" r="1"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
  target: '<circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="4"/><path d="m11 13 9-9m-1 1V2m0 3h3"/>',
  trend: '<path d="M3 21h18M6 18v-4m5 4v-6m5 6v-8M3 12l6-6 4 3 7-6m-4 0h4v4"/>',
  shield: '<path d="M12 2c3 2.3 6.3 3.2 9 3.5-.2 7.9-2.8 13-9 16.5C5.8 18.5 3.2 13.4 3 5.5 5.7 5.2 9 4.3 12 2Z"/><path d="m8 12 2.5 2.5 5-5"/>',
  food: '<path d="M5 3v7a2.5 2.5 0 0 0 5 0V3M7.5 3v18M18 3c-3 2-4 6-4 10h4m0-10v18"/>',
  bus: '<rect x="4" y="4" width="16" height="15" rx="3"/><path d="M4 12h16M7 19v2m10-2v2M8 15h.1m8 0h.1"/>',
  bag: '<path d="M5 8h14l1.5 12h-17L5 8Zm4 1V6a3 3 0 1 1 6 0v3"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  device: '<rect x="6.5" y="2.5" width="11" height="19" rx="2"/><path d="M10 17.5h4"/>',
  backup: '<path d="M7 17H5a4 4 0 0 1-.1-8A7 7 0 0 1 18 7.5a4.8 4.8 0 0 1 .5 9.5H17m-5-5v9m-3-3 3 3 3-3"/>',
  policy: '<path d="M6 3h9l4 4v14H6zM14 3v5h5m-10 4h7m-7 4h6"/>',
};
function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${illustrations[name]}</svg>`;
}
function tile([image, title, description, path], glass = true) {
  const tag = path ? 'a' : 'article';
  return `<${tag}${path ? ` href="${path}"` : ''} class="${glass ? 'glass-card ' : ''}reference-tile"><span class="tile-icon">${icon(image)}</span><span class="tile-copy"><strong>${title}</strong><span>${description}</span></span></${tag}>`;
}
const homeTiles = [
  ['bars', 'Gəlir və xərclər', 'Maliyyə hərəkətlərini izlə.', '/calculator#operation-list'],
  ['layers', 'Büdcənin idarəsi', 'Limit qoy, xərclərə nəzarət et.', '/calculator#budget-panel'],
  ['target', 'Maliyyə hədəfləri', 'Aylıq yığım planını hesabla.', '/calculator#yigim'],
  ['trend', 'Aylıq hesabatlar', 'Xərclərin bölgüsünə bax.', '/calculator#ayliq-hesabat'],
];
const privacyTiles = [
  ['shield', 'Şəxsi qeydlər', 'Əməliyyatlar brauzer yaddaşında qalır.'],
  ['device', 'Hesabsız istifadə', 'Panelə birbaşa keçə bilərsiniz.'],
  ['backup', 'Ehtiyat nüsxə', 'Qeydləri JSON faylı kimi ixrac edin.'],
  ['policy', 'Aydın qaydalar', 'Məlumatların necə saxlandığını öyrənin.'],
];

const featureGallery = [
  ['payment', 930, 620, 'Gəlir və xərclər', '/calculator#operation-list'],
  ['finance-laptop', 1000, 900, 'Büdcə planı', '/calculator#budget-panel'],
  ['hiking-goal', 1400, 620, 'Maliyyə hədəfləri', '/calculator#yigim'],
  ['privacy-phone', 1450, 1080, 'Məlumat məxfiliyi', '/privacy'],
].map(([image, width, height, label, path]) => `<a href="${path}" class="gallery-link">${photo(image, width, height)}<span>${label} ${arrow}</span></a>`).join('');

const bodies = {
  '/': `${homeHero.replace('{{HOME_TILES}}', homeTiles.map(item => tile(item)).join(''))
    .replace('{{FOOD_ICON}}', icon('food')).replace('{{BUS_ICON}}', icon('bus')).replace('{{BAG_ICON}}', icon('bag'))}
    <section class="home-gallery wrap reveal" aria-labelledby="home-gallery-title">
      <div class="gallery-copy"><p class="micro">İmkanlar</p><h2 id="home-gallery-title">Maliyyəniz bir yerdə.</h2>${action('/features', 'Bütün imkanlar', 'text-action')}</div>
      <div class="gallery-grid">${featureGallery}</div>
    </section>
    <section class="home-goal wrap reveal" aria-labelledby="home-goal-title">
      <figure>${photo('hiking-goal', 1400, 620, 'Dağ cığırında yürüşə çıxan insanlar')}</figure>
      <div class="goal-teaser"><p class="micro">Maliyyə hədəfi</p><h2 id="home-goal-title">Səyahət üçün yığın.</h2>
        <div class="goal-progress"><progress max="100" value="64" aria-label="Səyahət fondu nümunəsi">64%</progress><span>Nümunə · 64%</span></div>
        ${action('/calculator#yigim', 'Yığımını hesabla', 'text-action')}
      </div>
    </section>`,
  '/about': `${hero('route-about', 'Haqqımızda', 'Hər manatın<br>hekayəsi var.', photo('about-team', 1050, 1000, '', true))}
    <section class="editorial wrap reveal">
      <h2>Gündəlik maliyyəniz bir yerdə.</h2>
      <div><p>Leylimon şəxsi maliyyəni izləmək üçün sadə vasitədir. Gəlir və xərclərinizi qeyd edin, aylıq icmalınıza baxın və öz büdcə limitinizi seçin.</p>${action('/features', 'İmkanlara bax', 'text-action')}</div>
    </section>`,
  '/features': `${hero('route-features', 'İmkanlar', 'Pulunuzun izi.', photo('finance-laptop', 1000, 900, '', true))}
    <section class="folio wrap" aria-label="Maliyyə alətləri">
      <div class="photo-grid">
        <article class="photo-story story-wide reveal">
          <figure>${photo('cafe', 830, 549, 'Şəhər kafesinin işıqlı interyeri')}</figure>
          <a href="/calculator#operation-list"><h2>Gəlir və xərclər</h2>${arrow}</a>
        </article>
        <article class="photo-story story-tall reveal">
          <figure>${photo('street', 820, 1026, 'Axşam işıqları arasında şəhər prospekti')}</figure>
          <a href="/calculator"><h2>Aylıq icmal</h2>${arrow}</a>
        </article>
      </div>
      <article class="budget-story reveal">
        <figure>${photo('planning', 1050, 701, 'Masa arxasında planlarını kağıza yazan şəxs')}</figure>
        <div><p class="micro">Aylıq büdcə</p><h2>Həddi özünüz seçin.</h2><div class="budget-example" aria-label="Nümunə büdcə: 500 manatdan 420 manat xərclənib"><span>420 <small>/ 500 ₼</small></span><progress value="420" max="500" aria-label="Nümunə xərc limiti">84%</progress></div>${action('/calculator#budget-panel', 'Büdcəyə keç', 'text-action')}</div>
      </article>
    </section>`,
  '/how-it-works': `${hero('route-how', 'Necə işləyir', 'Qeyd et.<br>Qruplaşdır.<br>İzlə.', photo('bike', 930, 620, '', true))}
    <section class="editorial wrap reveal">
      <figure class="editorial-image">${photo('planning', 1050, 701, 'Kağız üzərində gündəlik plan')}</figure>
      <div><h2>Üç addım.</h2>
        <ol class="steps"><li>Gəliri və ya xərci məbləği və tarixi ilə qeyd edin.</li><li>Kateqoriya seçin və aylıq limit qoyun.</li><li>İcmalda qalığı və xərclərin bölgüsünü izləyin.</li></ol>
        ${action('/calculator', 'İndi başlayın', 'text-action')}
      </div>
    </section>`,
  '/calculator': calculator,
  '/privacy': privacyHero.replace('{{LOCK_ICON}}', icon('lock')).replace('{{SHIELD_ICON}}', icon('shield'))
    .replace('{{PRIVACY_TILES}}', privacyTiles.map(item => tile(item, false)).join('')),
  '/faq': `${hero('route-faq', 'Tez-tez verilən suallar', 'Sualınız var?', photo('cafe', 830, 549, '', true))}
    <section class="editorial wrap reveal">
      <h2>Qısa cavablar.</h2>
      <div class="faq-list">
        <details><summary>Qeydiyyat tələb olunur?</summary><p>Leylimon qeydiyyatsız işləyir.</p></details>
        <details><summary>Kateqoriyaları və limitləri dəyişə bilərəm?</summary><p>Hər ikisini maliyyə panelinin ayarlarında dəyişə bilərsiniz.</p></details>
        <details><summary>Qeydləri necə köçürüm?</summary><p>JSON nüsxəsini digər brauzerdə bərpa edin. Cədvəl üçün CSV ixracından istifadə edin.</p></details>
        <details><summary>Görünüş rejimi necə seçilir?</summary><p>Başlıqdakı rejim düyməsi ilə açıq və tünd görünüş arasında keçin.</p></details>
      </div>
    </section>`,
  '/contact': `${hero('route-contact', 'Əlaqə', 'Danışaq.', photo('studio', 900, 600, '', true))}
    <section class="editorial contact-block wrap reveal"><h2>Bizimlə əlaqə.</h2><div><p>Leylimon haqqında sualınız və ya təklifiniz üçün bizə zəng edə bilərsiniz.</p><a class="action" href="tel:+994702937301">+994 70 293 73 01 ${arrow}</a></div></section>`,
};

function navLink(route, current, content = route.label) {
  return `<a href="${route.path}"${route.path === current ? ' aria-current="page"' : ''}>${content}</a>`;
}

function render({ path, label }) {
  const current = path === '/' ? 'home' : path.slice(1);
  const title = path === '/' ? 'Leylimon — şəxsi maliyyə' : `${label} — Leylimon`;
  const logoLink = `<a class="brand" href="/" aria-label="Leylimon — ana səhifə"${path === '/' ? ' aria-current="page"' : ''}>${brand}</a>`;
  const quick = routes.filter(route => route.path !== '/how-it-works');
  return `<!DOCTYPE html>
<html lang="az" data-page="${current}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${title}. Gəlir, xərc və aylıq büdcənizi Leylimon-la izləyin.">
<title>${title}</title>
<link rel="canonical" href="https://leylimon.onrender.com${path}">
<link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
<link rel="preload" href="/assets/body.woff2" as="font" type="font/woff2" crossorigin>
${path === '/' ? '<link rel="preload" href="/assets/phone-portrait.webp" as="image" fetchpriority="high">\n' : ''}<link rel="stylesheet" href="${assetPath['site.css']}">
<link rel="stylesheet" href="${assetPath['reference.css']}">
<script src="${assetPath['theme.js']}"></script>
${path === '/calculator' ? `<script defer src="${assetPath['finance.js']}"></script>\n` : ''}<script defer src="${assetPath['motion.js']}"></script>
${path === '/' ? `<script src="${assetPath['legacy-links.js']}"></script>\n` : ''}</head>
<body>
<!-- Photography from Pexels (IDs 5609453, 35291203, 11989314, 35418664, 16823695, 7437087, 7485213) and Unsplash. The privacy photo uses an original screen illustration. Unsplash photo IDs 1449824913935-59a10b8d2000, 1556742049-0cfed4f6a45d, 1519501025264-65ba15a82390, 1450101499163-c8848c66ca85, 1501339847302-ac426a4a7cbb, 1485965120184-e220f721d03e, 1497366754035-f200968a6e72 and 1551632811-561732d1e306. -->
<div id="intro" class="intro" hidden aria-hidden="true">
  <div class="intro-lockup"><svg viewBox="0 0 36 32" fill="currentColor"><path class="logo-foot" d="M8 26 30 22" fill="none" stroke="#ff947b" stroke-width="8" stroke-linecap="round"/><path class="logo-stem" d="M7 25 21 6" fill="none" stroke="#9f85ff" stroke-width="8" stroke-linecap="round"/></svg><span>Leylimon</span></div>
</div>
<div id="cursor" class="cursor" aria-hidden="true"><i></i></div>
<div id="giris"></div>
<header id="masthead" class="masthead">
  ${logoLink}
  <nav class="quick-nav" aria-label="Səhifələr">${quick.map(route => navLink(route, path)).join('')}</nav>
  <div class="mast-actions"><button id="landingTheme" class="mode" type="button" aria-pressed="false"><i aria-hidden="true"></i><span class="theme-label">Tünd rejim</span></button><a class="mast-entry action" href="/calculator" data-magnetic>Paneli aç ${arrow}</a><button id="menuTrigger" class="menu-trigger" type="button" aria-label="Menyu" title="Menyu" aria-haspopup="dialog" aria-controls="menuDialog" aria-expanded="false"><span>Menyu</span><i aria-hidden="true"></i></button></div>
</header>
<dialog id="menuDialog" class="menu-dialog" aria-label="Əsas menyu">
  <div class="menu-head">${logoLink}<button type="button" id="menuClose" class="menu-trigger">Bağla <i aria-hidden="true"></i></button></div>
  <div class="menu-content">
    <nav id="landingNav" aria-label="Əsas səhifələr">${routes.map(route => navLink(route, path, `<span>${route.label}</span>${arrow}`)).join('')}</nav>
    <figure class="menu-photo"><img id="menuPhoto" src="/assets/velvet-city.webp" width="1750" height="1167" loading="lazy" decoding="async" alt=""></figure>
  </div>
</dialog>
<main class="landing-main${path === '/calculator' ? ' calculator-page' : ''}">
${bodies[path].trim()}
</main>
<footer class="site-footer wrap">
  ${logoLink}<nav aria-label="Alt menyu">${routes.filter(route => route.path !== '/').map(route => navLink(route, path)).join('')}</nav>
  ${phone}<small>© <span id="footerYear"></span> Leylimon</small>
</footer>
</body>
</html>
`;
}

await Promise.all(routes.map(route => writeFile(new URL(route.file, import.meta.url), render(route))));
