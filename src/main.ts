import { initLoader } from './features/loader.ts';
import { initAlumni } from './features/alumni.ts';
import { initLocations } from './features/locations.ts';
import { initNavigation } from './features/navigation.ts';
import { initAnimations } from './features/animations.ts';
import { initCounters } from './features/counters.ts';
import { initTimeline } from './features/timeline.ts';
import { initScroll } from './features/scroll.ts';
import { initFaq } from './features/faq.ts';
import { initTestimonials } from './features/testimonials.ts';
import { initFooter } from './features/footer.ts';
import { initGallery } from './features/gallery.ts';

function init(): void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  initLoader(reducedMotion);
  initAlumni();
  initLocations();
  initNavigation(reducedMotion);
  initAnimations(reducedMotion);
  initCounters(reducedMotion);
  initScroll(reducedMotion, initTimeline());
  initFaq();
  initTestimonials(reducedMotion);
  initFooter();
  initGallery(reducedMotion);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
