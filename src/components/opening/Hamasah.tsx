import { useEffect, useRef, useState } from 'react';
import { useReducedMotion, useScroll, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import styles from './Hamasah.module.css';

export interface HamasahContent { kicker: string; arabic: string; translation: string; source: string }
export function Hamasah({ content }: { content: HamasahContent }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const drift = useTransform(scrollYProgress, [0, 1], [12, -12]);
  const light = useTransform(scrollYProgress, [0, .5, 1], [.18, .36, .18]);
  useEffect(() => {
    if (reduced || !('IntersectionObserver' in window)) { setEntered(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setEntered(true); observer.disconnect(); }
    }, { threshold: .15 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [reduced]);
  return <div ref={ref} className={'glass-edition ' + styles.surface}>
    <m.div className={styles.light} aria-hidden="true" style={{ y: reduced ? 0 : drift, opacity: reduced ? .24 : light }} />
    <div className={styles.content}>
      <p className={styles.kicker}>{content.kicker}</p>
      <m.p lang="ar" dir="rtl" className={styles.arabic} data-hamasah-arabic
        initial={false} animate={{ y: reduced || entered ? 0 : 8 }}
        transition={{ duration: reduced ? 0 : .7, ease: [.2,.7,.2,1] }}>{content.arabic}</m.p>
      <m.div initial={false} animate={{ y: reduced || entered ? 0 : 6 }}
        transition={{ duration: reduced ? 0 : .55, delay: reduced ? 0 : .12 }}>
        <p className={styles.translation}>{content.translation}</p>
        <p className={styles.source}>{content.source}</p>
      </m.div>
    </div>
  </div>;
}
