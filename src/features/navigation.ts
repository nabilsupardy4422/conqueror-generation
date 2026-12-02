export function initNavigation(reducedMotion: MediaQueryList): void {
  const burger = document.getElementById('navBurger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!burger || !mobileMenu) return;
  const background = document.querySelectorAll<HTMLElement>('main, footer, .nav__brand, #backToTop, .skip-link');
  let savedOverflow = '';

  const closeMobileMenu = (): void => {
    mobileMenu.inert = true;
    background.forEach(el => { el.inert = false; });
    burger.setAttribute('aria-label', 'Buka menu');
    burger.focus({ preventScroll: true });
    mobileMenu.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = savedOverflow;
  }
  const openMobileMenu = (): void => {
    mobileMenu.inert = false;
    savedOverflow = document.body.style.overflow;
    background.forEach(el => { el.inert = true; });
    burger.setAttribute('aria-label', 'Tutup menu');
    mobileMenu.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    mobileMenu.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
  }

  burger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('is-open');
    isOpen ? closeMobileMenu() : openMobileMenu();
  });

  document.addEventListener('keydown', e => {
    if (!mobileMenu.classList.contains('is-open')) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMobileMenu(); }
    if (e.key === 'Tab') {
      const links = [...mobileMenu.querySelectorAll<HTMLElement>('a')];
      const order: HTMLElement[] = [burger, ...links];
      const index = order.findIndex(el => el === document.activeElement);
      e.preventDefault();
      order[(index + (e.shiftKey ? -1 : 1) + order.length) % order.length]?.focus();
    }
  });
  window.matchMedia('(min-width: 861px)').addEventListener('change', e => {
    if (e.matches && mobileMenu.classList.contains('is-open')) {
      closeMobileMenu();
      document.querySelector<HTMLElement>('.nav__brand')?.focus();
    }
  });

  document.querySelectorAll<HTMLElement>('.mobile-menu__links a').forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });
  document.querySelectorAll<HTMLElement>('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId && targetId.length > 1) {
        const target = document.querySelector<HTMLElement>(targetId);
        if (target) {
          e.preventDefault();
          if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
          target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
        }
      }
    });
  });
  const sections = document.querySelectorAll<HTMLElement>('main > section[id]');
  const navLinks = document.querySelectorAll<HTMLElement>('[data-nav]');

  // Resolve against all sections, including those without a desktop nav link.
  // This also clears a stale underline when returning to the cover.
  const updateActiveSection = (): void => {
    let activeId = 'hero';
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.45) activeId = section.id;
    }
    navLinks.forEach(link => {
      if (link.getAttribute('href') === `#${activeId}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  let queued = false;
  const queueActiveSection = (): void => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { updateActiveSection(); queued = false; });
  };
  window.addEventListener('scroll', queueActiveSection, { passive: true });
  window.addEventListener('resize', queueActiveSection);
  updateActiveSection();
}
