export function initFaq(): () => void {
  const cleanups: Array<() => void> = [];
  const faqItems = document.querySelectorAll<HTMLElement>('.faq__item');
  faqItems.forEach(item => {
    const question = item.querySelector<HTMLElement>('.faq__question');
    const answer = item.querySelector<HTMLElement>('.faq__answer');
    if (!question || !answer) return;

    question.setAttribute('aria-expanded', 'false');
    answer.hidden = true;
    const toggle = (): void => {
      const isOpen = question.getAttribute('aria-expanded') === 'true';

      // Close all others (single-open accordion)
      faqItems.forEach(other => {
        const q = other.querySelector<HTMLElement>('.faq__question');
        const a = other.querySelector<HTMLElement>('.faq__answer');
        if (!q || !a) return;
        q.setAttribute('aria-expanded', 'false');
        a.hidden = true;
      });

      if (!isOpen) {
        question.setAttribute('aria-expanded', 'true');
        answer.hidden = false;
      }
    };
    question.addEventListener('click', toggle);
    cleanups.push(() => question.removeEventListener('click', toggle));
  });
  return () => cleanups.forEach(cleanup => cleanup());
}
