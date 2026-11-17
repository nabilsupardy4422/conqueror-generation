export function initTestimonials(reducedMotion: MediaQueryList): void {
  const voicesTrack = document.getElementById('voicesTrack');
  const voicePrev = document.getElementById('voicePrev');
  const voiceNext = document.getElementById('voiceNext');
  const voiceCards = document.querySelectorAll<HTMLElement>('.voice-card');
  if (!voicesTrack || !voicePrev || !voiceNext || !voiceCards.length) return;
  let voiceIndex = 0;

  const goToVoice = (index: number): void => {
    voiceIndex = (index + voiceCards.length) % voiceCards.length;
    voicesTrack.style.transform = `translateX(-${voiceIndex * 100}%)`;
  }

  voicePrev.addEventListener('click', () => goToVoice(voiceIndex - 1));
  voiceNext.addEventListener('click', () => goToVoice(voiceIndex + 1));

  // Pause while users interact, while hidden, or when motion is reduced.
  let voiceAutoplay: ReturnType<typeof setInterval> | undefined;
  let paused = false;
  const pause = document.querySelector<HTMLButtonElement>('#voicePause');
  if (pause) {
    pause.hidden = false;
    pause.addEventListener('click', () => {
      paused = !paused;
      pause.textContent = paused ? 'Lanjutkan' : 'Jeda';
      pause.setAttribute('aria-pressed', String(paused));
      updateAutoplay();
    });
  }
  const voicesSlider = document.querySelector<HTMLElement>('.voices__slider');
  if (!voicesSlider) return;
  const updateAutoplay = (): void => {
    clearInterval(voiceAutoplay);
    if (!paused && !reducedMotion.matches && !document.hidden &&
        !voicesSlider.matches(':hover') && !voicesSlider.contains(document.activeElement)) {
      voiceAutoplay = setInterval(() => goToVoice(voiceIndex + 1), 6000);
    }
  }
  ['mouseenter', 'mouseleave', 'focusin'].forEach(event => voicesSlider.addEventListener(event, updateAutoplay));
  voicesSlider.addEventListener('focusout', () => setTimeout(updateAutoplay, 0));
  document.addEventListener('visibilitychange', updateAutoplay);
  reducedMotion.addEventListener('change', updateAutoplay);
  updateAutoplay();
}
