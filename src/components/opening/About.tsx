import { useRef } from 'react';
import { useReducedMotion, useScroll, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { GlassPanel } from '../../design-system/Glass.tsx';
import crest from '../../../assets/optimized/logo-crest-560.webp';
import styles from './Opening.module.css';

export interface AboutContent { eyebrow: string; heading: string; lead: string; blocks: { title: string; body: string }[] }
export function About({ content }: { content: AboutContent }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 65%'] });
  const edge = useTransform(scrollYProgress, [0, .3], [10, 0]);
  const scaleY = useTransform(scrollYProgress, [0, 1], [.08, 1]);
  return <div ref={ref} className={'glass-edition ' + styles.about}>
    <m.div className={styles.overlapEdge} aria-hidden="true" style={{y: reduced ? 0 : edge}} />
    <div className={styles.identity} data-about-heading>
      <p className={styles.eyebrow}>{content.eyebrow}</p>
      <h2 dangerouslySetInnerHTML={{ __html: content.heading }} />
      <figure><img src={crest} width="560" height="871" alt="Lambang asli Conqueror Generation" loading="lazy" decoding="async" /></figure>
    </div>
    <div className={styles.narrative} data-about-story>
      <GlassPanel className={styles.manifesto}>
        <p dangerouslySetInnerHTML={{ __html: content.lead }} />
      </GlassPanel>
      <div className={styles.chapters}>
        <m.span className={styles.readingLine} style={{ scaleY: reduced ? 1 : scaleY }} aria-hidden="true" />
        {content.blocks.map((block, index) => <article key={block.title}>
          <span className={styles.chapterNumber} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          <div><h3>{block.title}</h3><p>{block.body}</p></div>
        </article>)}
      </div>
    </div>
  </div>;
}
