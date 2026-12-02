import './styles/final-polish.css';
import { initLoader } from './features/loader.ts';
import { initAlumni, syncAlumniCounts } from './features/alumni.ts';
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

async function init(): Promise<void> {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  initLoader(reducedMotion);
  let openingMounted = false;
  try {
    const { mountOpening } = await import('./app/opening.tsx');
    mountOpening();
    openingMounted = true;
  } catch { /* Static opening and vanilla navigation remain usable. */ }
  let yearbookMounted = false;
  try {
    const { mountYearbook } = await import('./app/yearbook.tsx');
    mountYearbook();
    yearbookMounted = true;
  } catch { /* Static yearbook and vanilla controllers remain available. */ }
  if (yearbookMounted) syncAlumniCounts(); else initAlumni();
  let memoriesMounted = false;
  try {
    const { mountMemories } = await import('./app/memories.tsx');
    mountMemories(); memoriesMounted = true;
  } catch { /* Original distribution and gallery remain usable. */ }
  if (!memoriesMounted) initLocations();
  let closingMounted = false;
  try {
    const { mountClosing } = await import('./app/closing.tsx');
    mountClosing(); closingMounted = true;
  } catch { /* Existing contacts and footer remain visible. */ }
  if (!openingMounted) initNavigation(reducedMotion);
  initAnimations(reducedMotion);
  initCounters(reducedMotion);
  initScroll(reducedMotion, yearbookMounted ? () => {} : initTimeline());
  // FAQ has its own handoff. Keep its vanilla enhancement available if
  // this optional chunk cannot be loaded.
  const disposeFaq = initFaq();
  void import('./app/mount.tsx').then(({ mountFaq }) => {
    disposeFaq();
    try { mountFaq(); } catch { initFaq(); }
  }).catch(() => { /* The vanilla controller remains active if the chunk fails. */ });
  initTestimonials(reducedMotion);
  if (!closingMounted) initFooter();
  if (!memoriesMounted) initGallery(reducedMotion);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { void init(); }, { once: true });
} else {
  void init();
}
