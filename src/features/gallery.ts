interface GalleryItem {
  trigger: HTMLAnchorElement;
  src: string;
  alt: string;
  caption: string;
}

export function initGallery(reducedMotion: MediaQueryList): void {
  if (typeof HTMLDialogElement === 'undefined') return;
  const items: GalleryItem[] = [];
  document.querySelectorAll<HTMLAnchorElement>('.gallery__open').forEach(trigger => {
    const image = trigger.querySelector('img');
    const caption = trigger.closest('figure')?.querySelector('figcaption');
    if (!image || !caption) return;
    items.push({ trigger, src: trigger.href, alt: image.alt,
      caption: [...caption.children].map(el => el.textContent?.trim()).join(' · ') });
  });
  if (!items.length) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'memory-viewer';
  dialog.setAttribute('aria-labelledby', 'memoryCaption');
  dialog.innerHTML = `
    <div class="memory-viewer__bar"><span>CONQUEROR / DOKUMENTASI</span><button type="button" class="memory-viewer__close" aria-label="Tutup foto">Tutup <span aria-hidden="true">×</span></button></div>
    <div class="memory-viewer__stage"><p class="memory-viewer__loading" role="status"></p></div>
    <div class="memory-viewer__footer">
      <div><p id="memoryCaption" aria-live="polite" aria-atomic="true"></p><a class="memory-viewer__source" target="_blank" rel="noopener">Buka foto asli <span aria-hidden="true">↗</span></a></div>
      <div class="memory-viewer__controls"><button type="button" class="memory-viewer__prev" aria-label="Foto sebelumnya">←</button><span id="memoryPosition" aria-live="polite" aria-atomic="true"></span><button type="button" class="memory-viewer__next" aria-label="Foto berikutnya">→</button></div>
    </div>`;
  document.body.append(dialog);
  const close = dialog.querySelector<HTMLButtonElement>('.memory-viewer__close')!;
  const prev = dialog.querySelector<HTMLButtonElement>('.memory-viewer__prev')!;
  const next = dialog.querySelector<HTMLButtonElement>('.memory-viewer__next')!;
  const stage = dialog.querySelector<HTMLElement>('.memory-viewer__stage')!;
  const caption = dialog.querySelector<HTMLElement>('#memoryCaption')!;
  const position = dialog.querySelector<HTMLElement>('#memoryPosition')!;
  const source = dialog.querySelector<HTMLAnchorElement>('.memory-viewer__source')!;
  const loading = dialog.querySelector<HTMLElement>('.memory-viewer__loading')!;
  let current = 0;
  let opener: HTMLAnchorElement | undefined;
  let savedOverflow = '';
  let savedScroll = { top: 0, left: 0 };
  let request = 0;
  const show = (index: number): void => {
    current = (index + items.length) % items.length;
    const item = items[current];
    if (!item) return;
    const version = ++request;
    stage.querySelector('img')?.remove();
    stage.setAttribute('aria-busy', 'true');
    loading.textContent = 'Memuat foto…';
    loading.hidden = false;
    caption.textContent = item.caption;
    position.textContent = `${current + 1} dari ${items.length}`;
    source.href = item.src;
    const image = new Image();
    image.alt = item.alt;
    image.decoding = 'async';
    image.onload = () => {
      if (version !== request || !dialog.open) return;
      stage.removeAttribute('aria-busy');
      loading.hidden = true;
      stage.append(image);
      if (!reducedMotion.matches) image.classList.add('is-entering');
    };
    image.onerror = () => {
      if (version !== request || !dialog.open) return;
      stage.removeAttribute('aria-busy');
      loading.textContent = 'Foto belum dapat dimuat. Coba foto lain atau buka foto asli.';
    };
    image.src = item.src;
  };
  items.forEach((item, index) => item.trigger.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    opener = item.trigger;
    savedOverflow = document.body.style.overflow;
    savedScroll = { top: window.scrollY, left: window.scrollX };
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    show(index);
    close.focus({ preventScroll: true });
  }));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    request++;
    document.body.style.overflow = savedOverflow;
    opener?.focus({ preventScroll: true });
    window.scrollTo({ ...savedScroll, behavior: 'instant' });
  });
  prev.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); dialog.close(); return; }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); show(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
    if (event.key === 'Tab') {
      const controls = [close, source, prev, next];
      const index = controls.findIndex(control => control === document.activeElement);
      event.preventDefault();
      controls[(index + (event.shiftKey ? -1 : 1) + controls.length) % controls.length]?.focus();
    }
  });
  // Single-finger horizontal swipe only; vertical scroll and browser pinch zoom remain native.
  let gesture: { id: number; x: number; y: number } | undefined;
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary) { gesture = undefined; return; }
    if (event.pointerType === 'touch') gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  stage.addEventListener('pointerup', event => {
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    gesture = undefined;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
  });
  stage.addEventListener('pointercancel', () => { gesture = undefined; });
  dialog.addEventListener('click', event => { if (event.target === stage || event.target === dialog) dialog.close(); });
  // Only the caption rule unfolds; photographs and content never wait for animation.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-seen');
      observer.unobserve(entry.target);
    }), { threshold: 0.15 });
    document.querySelectorAll('.gallery__item').forEach(figure => { figure.classList.add('has-observer'); observer.observe(figure); });
  }
}
