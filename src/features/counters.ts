export function initCounters(reducedMotion: MediaQueryList): void {
  const counters = document.querySelectorAll<HTMLElement>('[data-count]');
  function animateCounter(el: HTMLElement) {
    const target = Number(el.dataset.count);
    if (el.dataset.format === 'year' || reducedMotion.matches) {
      el.textContent = String(target);
      return;
    }
    const duration = 1600;
    const start = performance.now();

    function tick(now: number) {
      if (reducedMotion.matches) { el.textContent = target.toLocaleString('id-ID'); return; }
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value = Math.floor(eased * target);
      el.textContent = value.toLocaleString('id-ID');
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target.toLocaleString('id-ID');
      }
    }
    requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window) {
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (entry.target instanceof HTMLElement) animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  counters.forEach(el => counterObserver.observe(el));
  }
}
