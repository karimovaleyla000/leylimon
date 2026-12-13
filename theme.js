(() => {
  'use strict';
  const key = 'leylimon-theme';
  const root = document.documentElement;
  function syncTheme() {
    try { root.dataset.theme = localStorage.getItem(key) === 'light' ? 'light' : 'dark'; }
    catch { root.dataset.theme ||= 'dark'; }
    const button = document.getElementById('landingTheme');
    if (!button) return;
    const dark = root.dataset.theme === 'dark';
    button.setAttribute('aria-pressed', String(dark));
    button.querySelector('.theme-label').textContent = dark ? 'Açıq rejim' : 'Tünd rejim';
  }
  syncTheme();
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('landingTheme');
    syncTheme();
    button.addEventListener('click', () => {
      const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = theme;
      try { localStorage.setItem(key, theme); } catch {}
      const dark = theme === 'dark';
      button.setAttribute('aria-pressed', String(dark));
      button.querySelector('.theme-label').textContent = dark ? 'Açıq rejim' : 'Tünd rejim';
    });
    document.getElementById('footerYear').textContent = new Date().getFullYear();
  });
  window.addEventListener('pageshow', syncTheme);
  window.addEventListener('storage', event => { if (event.key === key || event.key === null) syncTheme(); });
})();
