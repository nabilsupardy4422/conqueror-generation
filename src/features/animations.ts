export function initAnimations(reducedMotion: MediaQueryList): void {
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const isFinePointer = window.matchMedia('(pointer:fine)').matches;

  if (isFinePointer && cursorDot && cursorRing) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;
    let cursorActive = false;
    let frame = 0;
    const stopCursor = (): void => {
      cancelAnimationFrame(frame);
      frame = 0;
      cursorActive = false;
      cursorDot.classList.remove('is-active');
      cursorRing.classList.remove('is-active');
    };

    window.addEventListener('mousemove', (e) => {
      if (reducedMotion.matches || document.hidden) return;
      mouseX = e.clientX; mouseY = e.clientY;
      cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%,-50%)`;
      if (!cursorActive) {
        cursorDot.classList.add('is-active');
        cursorRing.classList.add('is-active');
        cursorActive = true;
        ringX = mouseX; ringY = mouseY;
      }
      if (!frame) frame = requestAnimationFrame(animateRing);
    });
    document.addEventListener('mouseleave', stopCursor);
    reducedMotion.addEventListener('change', stopCursor);
    document.addEventListener('visibilitychange', stopCursor);

    // Ring trails behind the dot with easing (lerp) for a smooth premium feel
    const animateRing = (): void => {
      frame = 0;
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%,-50%)`;
      if (Math.abs(mouseX - ringX) + Math.abs(mouseY - ringY) > 0.1) {
        frame = requestAnimationFrame(animateRing);
      }
    }

    // Grow the ring over interactive elements
    const interactiveSelector = 'a, button, .faq__question, input, textarea, [role="button"]';
    document.addEventListener('mouseover', (e) => {
      if (e.target instanceof Element && e.target.closest(interactiveSelector)) {
        cursorRing.classList.add('is-hovering');
        cursorDot.classList.add('is-hovering');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target instanceof Element && e.target.closest(interactiveSelector)) {
        cursorRing.classList.remove('is-hovering');
        cursorDot.classList.remove('is-hovering');
      }
    });
  }
  const revealEls = document.querySelectorAll<HTMLElement>('.reveal-up');
  // Animate only on entry: content stays visible if JS or observers fail.
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => revealObserver.observe(el));
  }
}
