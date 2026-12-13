// Keep shared URLs from the former single-page site useful.
(() => {
  'use strict';
  const routes = {
    imkanlar: '/features', hell: '/features', problem: '/features', 'icmal-numune': '/features',
    kateqoriyalar: '/features', hesabat: '/features', faydalar: '/features',
    kimler: '/about', nece: '/how-it-works', telefon: '/how-it-works', meslehet: '/how-it-works',
    muqayise: '/features', mexfilik: '/privacy', ehtiyat: '/privacy', suallar: '/faq',
    sinaq: '/calculator#sinaq', davam: '/calculator', overview: '/calculator',
    budce: '/calculator#budget-panel', 'budget-panel': '/calculator#budget-panel',
    'operation-list': '/calculator#operation-list', settings: '/calculator#settings'
  };
  const fragment = location.hash.slice(1);
  if (Object.hasOwn(routes, fragment)) {
    const destination = new URL(routes[fragment], location.origin);
    destination.search = location.search;
    location.replace(destination);
  }
})();
