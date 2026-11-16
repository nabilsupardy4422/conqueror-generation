/* ==========================================================================
   CONQUEROR GENERATION — script.js
   Vanilla JS. No dependencies.
   ========================================================================== */

/* ---------------------------------------------
   DAFTAR NAMA 42 ALUMNI — DINDING NAMA
   Ganti isi array di bawah ini dengan nama asli.
   Urutan penulisan = urutan tampil di website.
   Boleh alfabetis atau bebas, terserah kalian.
--------------------------------------------- */
const ALUMNI_NAMES = [
  "Wildan Fahmi Hasibuan", "Syahrial Akbar Panggabean", "Kiki Aryani", "Sri Muliani", "Zaki Mubarak",
  "Muhammaf Fachri Afdilla Tanjung", "Ridho Fauzan", "Anitia Wulandari Pasaribu", "Rizky Junita", "Indah Safitri",
  "Yusradit", "Rendra Hadi Simanjuntak", "Ahmad Reza Gustiawan", "Haikal Panggabean", "Surya Ganda",
  "Aulya Rahman", "Fathurrahman An Naufal", "Chairul Arif Pasaribu", "Nurhidayat Lubis", "Feriza Hidayat",
  "Rizky Ramaidil Panggabean", "Ilham Dongoran", "Ilham Syah Pasaribu", "Rahmat Mangiring Rizky Hutagalung", "Yusran Nazra Rangkuti",
  "Satria Darmawan", "Azis Azara", "Ari Suryadi Simorangkir", "Janwar Saleh Pasaribu", "Aldiansyah Tambunan",
  "Nabil Adillah Supardy", "Siti Adzkia Khairunnisa", "Hasanah Artaty", "Bella Tri Ananda", "Rezky Revalisa",
  "Kartika", "Rahmadhani Meuraxa", "Fathurrahma Syahraini", "Nur Hafiza Maharaja", "Gita Febiana Al Faiza Rambe",
  "Fazriah Aulia", "Sri Putri Aditya"
];

/* ---------------------------------------------
   DAFTAR SEBARAN KOTA ALUMNI — PETA SEBARAN
   Ganti isi array di bawah ini dengan data asli:
   name  = nama kota/daerah
   count = jumlah alumni di kota itu
   (Total seluruh "count" idealnya = ALUMNI_NAMES.length)
--------------------------------------------- */
const ALUMNI_CITIES = [
  { name: "Medan",      count: 12 },
  { name: "Padang",     count: 6  },
  { name: "Pekanbaru",  count: 3  },
  { name: "Pandan",     count: 3  },
  { name: "Bandung",    count: 1  },
  { name: "Yogyakarta", count: 1  },
  { name: "Sibolga",    count: 3  },
  { name: "Lumut",      count: 3  },
  { name: "Aceh",       count: 3  },
  { name: "Bukittinggi", count: 1 },
  { name: "Padang Sidempuan", count: 2 },
  { name: "Sorkam",   count: 1 },
  { name: "Pinang Sori",   count: 1 },
  { name: "Batam",   count: 1 },
  { name: "Kota Pinang",   count: 1 }
];

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------
     1. LOADING SCREEN
  --------------------------------------------- */
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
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

  document.querySelectorAll('[data-alumni-count]').forEach(el => {
    el.textContent = ALUMNI_NAMES.length;
    if (el.hasAttribute('data-count')) el.dataset.count = ALUMNI_NAMES.length;
  });


  /* ---------------------------------------------
     2. SCROLL PROGRESS BAR
  --------------------------------------------- */
  const scrollProgress = document.getElementById('scrollProgress');
  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = pct + '%';
  }


  /* ---------------------------------------------
     3. NAVBAR SCROLL STATE
  --------------------------------------------- */
  const nav = document.getElementById('nav');
  const backToTop = document.getElementById('backToTop');
  function updateNavState() {
    const scrolled = window.scrollY > 40;
    nav.classList.toggle('is-scrolled', scrolled);
    backToTop.classList.toggle('is-visible', window.scrollY > 600);
  }

  // Subtle parallax drift for the atmospheric crest watermarks
  const parallaxEls = document.querySelectorAll('.names-wall__crest, .farewell__crest');
  function updateParallax() {
    if (reducedMotion.matches) return;
    parallaxEls.forEach(el => {
      const rect = el.parentElement.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const sectionCenter = rect.top + rect.height / 2;
      const offset = (sectionCenter - viewportCenter) * -0.06;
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

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  });


  /* ---------------------------------------------
     4. MOBILE MENU
  --------------------------------------------- */
  const burger = document.getElementById('navBurger');
  const mobileMenu = document.getElementById('mobileMenu');

  function closeMobileMenu() {
    mobileMenu.inert = true;
    burger.setAttribute('aria-label', 'Buka menu');
    burger.focus({ preventScroll: true });
    mobileMenu.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  function openMobileMenu() {
    mobileMenu.inert = false;
    burger.setAttribute('aria-label', 'Tutup menu');
    mobileMenu.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    mobileMenu.querySelector('a').focus({ preventScroll: true });
  }

  burger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('is-open');
    isOpen ? closeMobileMenu() : openMobileMenu();
  });

  document.addEventListener('keydown', e => {
    if (!mobileMenu.classList.contains('is-open')) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMobileMenu(); }
    if (e.key === 'Tab') {
      const links = [...mobileMenu.querySelectorAll('a')];
      const order = [burger, ...links];
      const index = order.indexOf(document.activeElement);
      e.preventDefault();
      order[(index + (e.shiftKey ? -1 : 1) + order.length) % order.length].focus();
    }
  });
  window.matchMedia('(min-width: 861px)').addEventListener('change', e => {
    if (e.matches && mobileMenu.classList.contains('is-open')) {
      closeMobileMenu();
      document.querySelector('.nav__brand').focus();
    }
  });

  document.querySelectorAll('.mobile-menu__links a').forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });


  /* ---------------------------------------------
     5. CUSTOM CURSOR — DOT + TRAILING RING (desktop only)
  --------------------------------------------- */
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const isFinePointer = window.matchMedia('(pointer:fine)').matches;

  if (!reducedMotion.matches && isFinePointer && cursorDot && cursorRing) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;
    let cursorActive = false;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
      cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%,-50%)`;
      if (!cursorActive) {
        cursorDot.classList.add('is-active');
        cursorRing.classList.add('is-active');
        cursorActive = true;
      }
    });
    document.addEventListener('mouseleave', () => {
      cursorDot.classList.remove('is-active');
      cursorRing.classList.remove('is-active');
      cursorActive = false;
    });

    // Ring trails behind the dot with easing (lerp) for a smooth premium feel
    function animateRing() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%,-50%)`;
      requestAnimationFrame(animateRing);
    }
    requestAnimationFrame(animateRing);

    // Grow the ring over interactive elements
    const interactiveSelector = 'a, button, .faq__question, input, textarea, [role="button"]';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactiveSelector)) {
        cursorRing.classList.add('is-hovering');
        cursorDot.classList.add('is-hovering');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactiveSelector)) {
        cursorRing.classList.remove('is-hovering');
        cursorDot.classList.remove('is-hovering');
      }
    });
  }


  /* ---------------------------------------------
     6. SCROLL REVEAL (IntersectionObserver)
  --------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal-up');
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


  /* ---------------------------------------------
     7. RENDER DINDING NAMA (42 ALUMNI)
  --------------------------------------------- */
  const namesGrid = document.getElementById('namesGrid');
  if (namesGrid) {
    const fragment = document.createDocumentFragment();
    ALUMNI_NAMES.forEach((name, i) => {
      const item = document.createElement('div');
      item.className = 'name-item';
      item.innerHTML = `
        <span class="name-item__index">${String(i + 1).padStart(2, '0')}</span>
        <span class="name-item__name">${name}</span>
      `;
      fragment.appendChild(item);
    });
    namesGrid.replaceChildren(fragment);
  }


  /* ---------------------------------------------
     8. RENDER SEBARAN ALUMNI (RADIAL DIAGRAM)
  --------------------------------------------- */
  const sebaranNodes = document.getElementById('sebaranNodes');
  const sebaranLegend = document.getElementById('sebaranLegend');
  const SVG_NS = 'http://www.w3.org/2000/svg';

  if (sebaranNodes && ALUMNI_CITIES.length) {
    const cx = 400, cy = 400;
    const radii = [130, 210, 290];
    const total = ALUMNI_CITIES.length;

    ALUMNI_CITIES.forEach((city, i) => {
      const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
      const radius = radii[i % radii.length];
      const x = cx + radius * Math.cos(angle);
      const y = cy + radius * Math.sin(angle);

      // Connecting line
      const line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('x1', cx); line.setAttribute('y1', cy);
      line.setAttribute('x2', x); line.setAttribute('y2', y);
      line.setAttribute('class', 'sebaran-node__line');
      sebaranNodes.appendChild(line);

      // Pulsing halo behind the dot
      const pulse = document.createElementNS(SVG_NS, 'circle');
      pulse.setAttribute('cx', x); pulse.setAttribute('cy', y); pulse.setAttribute('r', 8);
      pulse.setAttribute('class', 'sebaran-node__dot-pulse');
      pulse.style.animationDelay = (i * 0.25) + 's';
      sebaranNodes.appendChild(pulse);

      // Dot
      const dot = document.createElementNS(SVG_NS, 'circle');
      dot.setAttribute('cx', x); dot.setAttribute('cy', y); dot.setAttribute('r', 7);
      dot.setAttribute('class', 'sebaran-node__dot');
      sebaranNodes.appendChild(dot);

      // Label alignment depends on which side of the hub it sits
      const isRight = x >= cx;
      const anchor = Math.abs(x - cx) < 12 ? 'middle' : (isRight ? 'start' : 'end');
      const labelOffset = Math.abs(x - cx) < 12 ? 0 : (isRight ? 12 : -12);
      const vOffset = y < cy ? -14 : 22;

      const cityText = document.createElementNS(SVG_NS, 'text');
      cityText.setAttribute('x', x + labelOffset);
      cityText.setAttribute('y', y + vOffset);
      cityText.setAttribute('text-anchor', anchor);
      cityText.setAttribute('class', 'sebaran-node__city');
      cityText.textContent = city.name;
      sebaranNodes.appendChild(cityText);

      const countText = document.createElementNS(SVG_NS, 'text');
      countText.setAttribute('x', x + labelOffset);
      countText.setAttribute('y', y + vOffset + 14);
      countText.setAttribute('text-anchor', anchor);
      countText.setAttribute('class', 'sebaran-node__count');
      countText.textContent = city.count + ' Alumni';
      sebaranNodes.appendChild(countText);
    });
  }

  if (sebaranLegend && ALUMNI_CITIES.length) {
    const fragment = document.createDocumentFragment();
    ALUMNI_CITIES.forEach(city => {
      const pill = document.createElement('span');
      pill.className = 'sebaran-pill';
      pill.innerHTML = `<strong>${city.name}</strong><span>${city.count}</span>`;
      fragment.appendChild(pill);
    });
    sebaranLegend.replaceChildren(fragment);
  }


  /* ---------------------------------------------
     9. ANIMATED COUNTERS
  --------------------------------------------- */
  const counters = document.querySelectorAll('[data-count]');
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    if (el.dataset.format === 'year' || reducedMotion.matches) {
      el.textContent = String(target);
      return;
    }
    const duration = 1600;
    const start = performance.now();

    function tick(now) {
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
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  counters.forEach(el => counterObserver.observe(el));
  }


  /* ---------------------------------------------
     10. TIMELINE PROGRESS FILL
  --------------------------------------------- */
  const timelineTrack = document.querySelector('.timeline__track');
  const timelineFill = document.getElementById('timelineFill');

  function updateTimelineFill() {
    if (!timelineTrack || !timelineFill) return;
    const rect = timelineTrack.getBoundingClientRect();
    const winH = window.innerHeight;
    const total = rect.height;
    const visibleProgress = winH * 0.75 - rect.top;
    const pct = Math.max(0, Math.min(1, visibleProgress / total));
    timelineFill.style.height = (pct * 100) + '%';
  }


  /* ---------------------------------------------
     11. FAQ ACCORDION
  --------------------------------------------- */
  const faqItems = document.querySelectorAll('.faq__item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq__question');
    const answer = item.querySelector('.faq__answer');

    question.setAttribute('aria-expanded', 'false');
    answer.hidden = true;
    question.addEventListener('click', () => {
      const isOpen = question.getAttribute('aria-expanded') === 'true';

      // Close all others (single-open accordion)
      faqItems.forEach(other => {
        const q = other.querySelector('.faq__question');
        const a = other.querySelector('.faq__answer');
        q.setAttribute('aria-expanded', 'false');
        a.hidden = true;
      });

      if (!isOpen) {
        question.setAttribute('aria-expanded', 'true');
        answer.hidden = false;
      }
    });
  });


  /* ---------------------------------------------
     12. TESTIMONIAL SLIDER
  --------------------------------------------- */
  const voicesTrack = document.getElementById('voicesTrack');
  const voicePrev = document.getElementById('voicePrev');
  const voiceNext = document.getElementById('voiceNext');
  const voiceCards = document.querySelectorAll('.voice-card');
  let voiceIndex = 0;

  function goToVoice(index) {
    voiceIndex = (index + voiceCards.length) % voiceCards.length;
    voicesTrack.style.transform = `translateX(-${voiceIndex * 100}%)`;
  }

  voicePrev.addEventListener('click', () => goToVoice(voiceIndex - 1));
  voiceNext.addEventListener('click', () => goToVoice(voiceIndex + 1));

  // Pause while users interact, while hidden, or when motion is reduced.
  let voiceAutoplay;
  const voicesSlider = document.querySelector('.voices__slider');
  function updateAutoplay() {
    clearInterval(voiceAutoplay);
    if (!reducedMotion.matches && !document.hidden &&
        !voicesSlider.matches(':hover') && !voicesSlider.contains(document.activeElement)) {
      voiceAutoplay = setInterval(() => goToVoice(voiceIndex + 1), 6000);
    }
  }
  ['mouseenter', 'mouseleave', 'focusin'].forEach(event => voicesSlider.addEventListener(event, updateAutoplay));
  voicesSlider.addEventListener('focusout', () => setTimeout(updateAutoplay, 0));
  document.addEventListener('visibilitychange', updateAutoplay);
  reducedMotion.addEventListener('change', updateAutoplay);
  updateAutoplay();


  /* ---------------------------------------------
     13. SMOOTH SCROLL FOR NAV LINKS
  --------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId.length > 1) {
        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
        }
      }
    });
  });


  /* ---------------------------------------------
     14. ACTIVE NAV LINK ON SCROLL
  --------------------------------------------- */
  const sections = document.querySelectorAll('main > section[id]');
  const navLinks = document.querySelectorAll('[data-nav]');

  if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = entry.target.getAttribute('id');
      const link = document.querySelector(`.nav__links a[href="#${id}"]`);
      if (!link) return;
      if (entry.isIntersecting) {
        navLinks.forEach(l => l.style.color = '');
        link.style.color = 'var(--c-navy)';
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px' });

  sections.forEach(section => navObserver.observe(section));
  }


  /* ---------------------------------------------
     15. FOOTER YEAR
  --------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();


  /* ---------------------------------------------
     16. RECALC ON RESIZE
  --------------------------------------------- */
  window.addEventListener('resize', () => {
    updateTimelineFill();

  });

  updateTimelineFill();

});