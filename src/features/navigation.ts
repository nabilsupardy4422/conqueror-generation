export function initNavigation(reducedMotion: MediaQueryList): void {
  const burger = document.getElementById('navBurger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!burger || !mobileMenu) return;

  const closeMobileMenu = (): void => {
    mobileMenu.inert = true;
    burger.setAttribute('aria-label', 'Buka menu');
    burger.focus({ preventScroll: true });
    mobileMenu.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  const openMobileMenu = (): void => {
    mobileMenu.inert = false;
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
          target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
        }
      }
    });
  });
  const sections = document.querySelectorAll<HTMLElement>('main > section[id]');
  const navLinks = document.querySelectorAll<HTMLElement>('[data-nav]');

  if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = entry.target.getAttribute('id');
      const link = document.querySelector<HTMLElement>(`.nav__links a[href="#${id}"]`);
      if (!link) return;
      if (entry.isIntersecting) {
        navLinks.forEach(l => l.style.color = '');
        link.style.color = 'var(--c-navy)';
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px' });

  sections.forEach(section => navObserver.observe(section));
  }
}
