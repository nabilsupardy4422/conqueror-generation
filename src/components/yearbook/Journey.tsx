import { useEffect, useRef, useState } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import * as m from 'motion/react-m';
import { GlassPanel } from '../../design-system/Glass.tsx';
import styles from './Yearbook.module.css';

export interface JourneyPhoto { src: string; alt: string; width: number; height: number; caption: string }
export interface Milestone { id: string; year: string; shortYear: string; title: string; body: string; photos: JourneyPhoto[] }
export interface JourneyContent { eyebrow: string; heading: string; closing: string; milestones: Milestone[] }

export function Journey({ content }: { content: JourneyContent }) {
  const track = useRef<HTMLDivElement>(null);
  const articles = useRef<Array<HTMLElement | null>>([]);
  const positions = useRef<number[]>([]);
  const current = useRef(0);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll({ target: track, offset: ['start 45%', 'end 45%'] });
  const update = (y: number) => {
    const reading = y + innerHeight * .45;
    let next = 0;
    positions.current.forEach((top, i) => { if (top <= reading) next = i; });
    if (next !== current.current) { current.current = next; setActive(next); }
  };
  useMotionValueEvent(scrollY, 'change', update);
  useEffect(() => {
    let alive = true;
    const measure = () => {
      if (!alive) return;
      positions.current = articles.current.map(node => (node?.getBoundingClientRect().top ?? 0) + window.scrollY);
      update(window.scrollY);
    };
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (track.current) observer?.observe(track.current);
    // Earlier sections can change height when a font or image finishes loading.
    observer?.observe(document.body);
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    void document.fonts.ready.then(measure);
    measure();
    return () => { alive = false; observer?.disconnect(); window.removeEventListener('resize', measure); window.removeEventListener('load', measure); };
  }, []);
  return <div className={'glass-edition ' + styles.journey}>
    <header className={styles.sectionHeading}>
      <p className={styles.eyebrow}>{content.eyebrow}</p>
      <h2 dangerouslySetInnerHTML={{ __html: content.heading }} />
      <span className={styles.period} aria-hidden="true">{content.milestones[0]?.shortYear} <span /> {content.milestones.at(-1)?.shortYear}</span>
    </header>
    <div className={styles.journeyLayout}>
      <nav className={styles.journeyNav} data-journey-nav aria-label="Milestone perjalanan">
        {content.milestones.map((item, index) => <a key={item.id} href={'#' + item.id}
          aria-current={active === index ? 'step' : undefined} aria-label={item.shortYear + ' — ' + item.title}>
          <span className={styles.navYear}>{item.shortYear}</span>
          <span className={styles.navTitle}>{item.title}</span>
          {active === index && <m.span className={styles.navMarker} layoutId="journey-active" transition={{duration: reduced ? 0 : .2}} />}
        </a>)}
      </nav>
      <div ref={track} className={styles.track}>
        <div className={styles.connector} aria-hidden="true"><m.span id="timelineFill" style={{scaleY:scrollYProgress}} /></div>
        {content.milestones.map((item, index) => <article key={item.id} id={item.id} tabIndex={-1}
          ref={node => { articles.current[index] = node; }} data-milestone data-active={active === index}
          className={styles.milestone} data-chapter={index}>
          <div className={styles.chapterMeta}>
            <span className={styles.chapterIndex}>{String(index + 1).padStart(2,'0')}</span>
            <span className={styles.year}>{item.shortYear}</span>
          </div>
          <GlassPanel className={styles.chapter}>
            <span className={styles.date}>{item.year}</span>
            <h3>{item.title}</h3><p>{item.body}</p>
          </GlassPanel>
          {item.photos.length > 0 && <div className={styles.photos}>
            {item.photos.map(photo => <figure key={photo.src} data-journey-photo>
              <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" />
              <figcaption>{photo.caption}</figcaption>
            </figure>)}
          </div>}
        </article>)}
      </div>
    </div>
    <p className={styles.closing}>{content.closing}</p>
  </div>;
}
