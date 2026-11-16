export function initLoader(reducedMotion: MediaQueryList): void {
  const loader = document.getElementById('loader');
  // The decorative loader never locks scrolling and is hidden without JS.
  function dismissLoader() { loader?.classList.add('is-hidden'); }
  const loaderTimeout = setTimeout(dismissLoader, 3200);
  window.addEventListener('error', dismissLoader);
  window.addEventListener('unhandledrejection', dismissLoader);
  if (loader && !reducedMotion.matches) loader.classList.remove('is-hidden');
  function finishLoading() {
    setTimeout(() => { dismissLoader(); clearTimeout(loaderTimeout); }, 1400);
  }
  if (document.readyState === 'complete') finishLoading();
  else window.addEventListener('load', finishLoading, { once: true });
}
