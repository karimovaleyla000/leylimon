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
const [homeHero, calculator] = await Promise.all([
  readFile(new URL('./templates/home.fragment', import.meta.url), 'utf8'),
  readFile(new URL('./templates/calculator.fragment', import.meta.url), 'utf8')
]);

function photo(file, width, height, alt = '', eager = false) {
  return `<img src="/assets/${file}.webp" width="${width}" height="${height}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

function action(path, label, style = 'action') {
  return `<a class="${style}" href="${path}"${style === 'action' ? ' data-magnetic' : ''}>${label} ${arrow}</a>`;
}

function hero(style, category, title, picture) {
  return `<section id="basla" class="route-hero ${style}" aria-labelledby="hero-title">
      <div class="route-copy"><p class="micro">${category}</p><h1 id="hero-title">${title}</h1></div>
      <figure class="route-picture">${picture}</figure>
    </section>`;
}

const bodies = {
  '/': `${homeHero}
    <section class="home-stories wrap reveal" aria-label="Leylimon-la tanışlıq">
      <div class="home-image">${photo('payment', 1150, 767, 'Mağazada telefonla ödəniş edən alıcı')}</div>
      <div class="home-guides">
        <a href="/features"><span>İmkanlar</span>${arrow}</a>
        <a href="/how-it-works"><span>Necə işləyir</span>${arrow}</a>
        <a href="/privacy"><span>Məxfilik</span>${arrow}</a>
      </div>
    </section>`,
  '/about': `${hero('route-about', 'Haqqımızda', 'Hər manatın<br>hekayəsi var.', photo('street', 820, 1026, '', true))}
    <section class="editorial wrap reveal">
      <h2>Gündəlik maliyyəniz bir yerdə.</h2>
      <div><p>Leylimon şəxsi maliyyəni izləmək üçün sadə vasitədir. Gəlir və xərclərinizi qeyd edin, aylıq icmalınıza baxın və öz büdcə limitinizi seçin.</p>${action('/features', 'İmkanlara bax', 'text-action')}</div>
    </section>`,
  '/features': `${hero('route-features', 'İmkanlar', 'Pulunuzun izi.', photo('payment', 1150, 767, '', true))}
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
  '/privacy': `${hero('route-privacy', 'Məxfilik', 'Məlumat<br>sizdə qalır.', photo('studio', 1200, 801, '', true))}
    <section class="editorial wrap reveal">
      <h2>Qeydlər bu brauzerdə saxlanır.</h2>
      <div><p>Gəlir, xərc, kateqoriya və limitlər cihazınızda, brauzerin yaddaşında qalır. Qeydiyyat tələb olunmur.</p><p>Brauzer məlumatlarını silməzdən və ya cihazı dəyişməzdən əvvəl JSON ehtiyat nüsxəsini yükləyin. Eyni nüsxəni digər brauzerdə bərpa edə bilərsiniz.</p>${action('/calculator#settings', 'Məlumat ayarları', 'text-action')}</div>
    </section>`,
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
  '/contact': `${hero('route-contact', 'Əlaqə', 'Danışaq.', photo('planning', 1050, 701, '', true))}
    <section class="editorial contact-block wrap reveal"><h2>Bizimlə əlaqə.</h2><div><p>Leylimon haqqında sualınız və ya təklifiniz üçün bizə zəng edə bilərsiniz.</p><a class="action" href="tel:+994702937301">+994 70 293 73 01 ${arrow}</a></div></section>`,
};

function navLink(route, current, content = route.label) {
  return `<a href="${route.path}"${route.path === current ? ' aria-current="page"' : ''}>${content}</a>`;
}

function render({ path, label }) {
  const current = path === '/' ? 'home' : path.slice(1);
  const title = path === '/' ? 'Leylimon — şəxsi maliyyə' : `${label} — Leylimon`;
  const logoLink = `<a class="brand" href="/" aria-label="Leylimon — ana səhifə"${path === '/' ? ' aria-current="page"' : ''}>${brand}</a>`;
  const quick = routes.filter(route => ['/features', '/how-it-works', '/calculator', '/privacy'].includes(route.path));
  return `<!DOCTYPE html>
<html lang="az" data-page="${current}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${title}. Gəlir, xərc və aylıq büdcənizi Leylimon-la izləyin.">
<title>${title}</title>
<link rel="canonical" href="https://leylimon.onrender.com${path}">
<link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
<link rel="preload" href="/assets/display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
<script src="/theme.js"></script>
${path === '/calculator' ? '<script defer src="/finance.js"></script>\n' : ''}<script defer src="/motion.js"></script>
${path === '/' ? '<script src="/legacy-links.js"></script>\n' : ''}</head>
<body>
<!-- Photography: Unsplash, photo IDs 1449824913935-59a10b8d2000, 1556742049-0cfed4f6a45d, 1519501025264-65ba15a82390, 1450101499163-c8848c66ca85, 1501339847302-ac426a4a7cbb, 1485965120184-e220f721d03e and 1497366754035-f200968a6e72. -->
<div id="intro" class="intro" hidden aria-hidden="true">
  <div class="intro-lockup"><svg viewBox="0 0 36 32" fill="currentColor"><path class="logo-stem" d="M7 5h13L10 24H2z"/><path class="logo-foot" d="M19 16h14l-5 11H12z"/></svg><span>Leylimon</span></div>
</div>
<div id="cursor" class="cursor" aria-hidden="true"><i></i></div>
<div id="giris"></div>
<header id="masthead" class="masthead">
  ${logoLink}
  <nav class="quick-nav" aria-label="Səhifələr">${quick.map(route => navLink(route, path)).join('')}</nav>
  <div class="mast-actions"><button id="landingTheme" class="mode" type="button" aria-pressed="false"><i aria-hidden="true"></i><span class="theme-label">Tünd rejim</span></button><button id="menuTrigger" class="menu-trigger" type="button" aria-haspopup="dialog" aria-controls="menuDialog" aria-expanded="false">Menyu <i aria-hidden="true"></i></button></div>
</header>
<dialog id="menuDialog" class="menu-dialog" aria-label="Əsas menyu">
  <div class="menu-head">${logoLink}<button type="button" id="menuClose" class="menu-trigger">Bağla <i aria-hidden="true"></i></button></div>
  <div class="menu-content">
    <nav id="landingNav" aria-label="Əsas səhifələr">${routes.map(route => navLink(route, path, `<span>${route.label}</span>${arrow}`)).join('')}</nav>
    <figure class="menu-photo">${photo('street', 820, 1026)}</figure>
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
