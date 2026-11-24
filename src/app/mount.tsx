import { Component, StrictMode } from 'react';
import type { PropsWithChildren } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { Faq } from '../components/faq/Faq.tsx';
import type { FaqItem } from '../components/faq/Faq.tsx';
import { MotionProvider } from './MotionProvider.tsx';
import styles from '../components/closing/Closing.module.css';
import './closing-hosts.css';

const roots = new WeakMap<HTMLElement, Root>();

class FaqBoundary extends Component<PropsWithChildren<{ fallback: string }>, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <div dangerouslySetInnerHTML={{ __html: this.props.fallback }} />
      : this.props.children;
  }
}

export function mountFaq(): void {
  const host = document.getElementById('faq');
  if (!host || roots.has(host)) return;
  const snapshot = host.cloneNode(true) as HTMLElement;
  snapshot.querySelectorAll<HTMLElement>('.faq__answer').forEach(answer => { answer.hidden = false; });
  snapshot.querySelectorAll('.faq__question').forEach(question => question.setAttribute('aria-expanded', 'true'));
  const fallback = snapshot.innerHTML;
  const eyebrow=host.querySelector('.eyebrow')?.textContent ?? '';
  const heading=host.querySelector('h2')?.innerHTML ?? '';
  const initialActiveId = host.querySelector('.faq__question[aria-expanded="true"]')?.id ?? null;
  const items: FaqItem[] = [...host.querySelectorAll('.faq__item')].map(item => {
    const question = item.querySelector<HTMLButtonElement>('.faq__question');
    const answer = item.querySelector<HTMLElement>('.faq__answer');
    if (!question || !answer || !question.id || !answer.id) throw new Error('Invalid FAQ source');
    return { questionId: question.id, answerId: answer.id,
      question: question.querySelector('span')?.textContent ?? '', answerHtml: answer.innerHTML };
  });
  if (!items.length) return;
  const root = createRoot(host);
  roots.set(host, root);
  host.dataset.framework = 'react';
  host.className='g5-host';
  root.render(<StrictMode><FaqBoundary fallback={fallback}>
    <MotionProvider><div className={'glass-edition '+styles.faq}>
      <header><p className={styles.eyebrow}>{eyebrow}</p><h2 dangerouslySetInnerHTML={{__html:heading}}/><a className={styles.textLink} href="#contact">Mari terhubung <span aria-hidden="true">↗</span></a></header>
      <div id="faqList" data-framework="react" className={styles.faqList}><Faq items={items} initialActiveId={initialActiveId}/></div>
    </div></MotionProvider>
  </FaqBoundary></StrictMode>);
}
