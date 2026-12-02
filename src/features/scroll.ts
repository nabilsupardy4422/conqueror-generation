export function initScroll(reducedMotion: MediaQueryList, updateTimelineFill: () => void): void {
  const scrollProgress = document.getElementById('scrollProgress');
  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = pct + '%';
  }
  const nav = document.getElementById('nav');
  const backToTop = document.getElementById('backToTop');
  function updateNavState() {
    const scrolled = window.scrollY > 40;
    if (nav?.dataset.framework !== 'react') nav?.classList.toggle('is-scrolled', scrolled);
    backToTop?.classList.toggle('is-visible', window.scrollY > 600);
  }

  // Subtle parallax drift for the atmospheric crest watermarks
  const parallaxEls = document.querySelectorAll<HTMLElement>('.names-wall__crest, .farewell__crest');
  function updateParallax() {
    if (reducedMotion.matches || window.innerWidth < 1024) {
      parallaxEls.forEach(el => el.style.removeProperty('transform'));
      return;
    }
    parallaxEls.forEach(el => {
      const parent = el.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const viewportCenter = window.innerHeight / 2;
      const sectionCenter = rect.top + rect.height / 2;
      const offset = Math.max(-10, Math.min(10, (sectionCenter - viewportCenter) * -0.02));
      el.style.transform = `translate(-50%, calc(-50% + ${offset}px))`;
    });
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateScrollProgress();
        updateNavState();
        updateTimelineFill();
        updateParallax();
        ticking = false;
      });
      ticking = true;
    }
  });
  updateScrollProgress();
  updateNavState();
  updateParallax();
  reducedMotion.addEventListener('change', updateParallax);
  window.addEventListener('resize', updateParallax);

  backToTop?.addEventListener('click', () => {
    const destination = document.getElementById('hero');
    if (destination) {
      if (!destination.hasAttribute('tabindex')) destination.tabIndex = -1;
      destination.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  });
  window.addEventListener("resize", updateTimelineFill);
  updateTimelineFill();
}
