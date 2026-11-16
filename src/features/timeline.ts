export function initTimeline(): () => void {
  const track = document.querySelector<HTMLElement>('.timeline__track');
  const fill = document.getElementById('timelineFill');
  const items = [...document.querySelectorAll<HTMLElement>('.timeline__item')];
  const links = [...document.querySelectorAll<HTMLAnchorElement>('.journey-nav a')];
  if (!track || !fill || !items.length) return () => {};
  let start = 0;
  let height = 1;
  let positions: number[] = [];
  let dirty = true;
  let active = -1;
  const invalidate = (): void => { dirty = true; };
  window.addEventListener('resize', invalidate);
  window.addEventListener('load', invalidate, { once: true });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(invalidate);
    observer.observe(document.body);
    observer.observe(track);
  }
  void document.fonts.ready.then(invalidate);
  return function updateTimeline(): void {
    // Cache geometry; scrolling updates only transform and the active step.
    if (dirty) {
      const rect = track.getBoundingClientRect();
      start = rect.top + window.scrollY;
      height = Math.max(1, rect.height);
      positions = items.map(item => item.getBoundingClientRect().top + window.scrollY);
      dirty = false;
    }
    const readingPosition = window.scrollY + window.innerHeight * 0.45;
    const progress = Math.max(0, Math.min(1, (readingPosition - start) / height));
    fill.style.setProperty('--journey-progress', String(progress));
    let current = 0;
    positions.forEach((top, index) => { if (top <= readingPosition) current = index; });
    if (active === current) return;
    active = current;
    items.forEach((item, index) => item.classList.toggle('is-current', index === current));
    links.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
  };
}
