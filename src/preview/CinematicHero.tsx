import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { AnimatePresence, useReducedMotion, useSpring } from 'motion/react';
import * as m from 'motion/react-m';
import { GlassPanel, GlassLink } from '../design-system/Glass.tsx';
import '../design-system/tokens.css';
import styles from './Preview.module.css';
import group from '../../assets/gallery/fotoangkatan.jpeg';
import graduation from '../../assets/gallery/wisuda.jpeg';
import journey from '../../assets/gallery/rihla.jpeg';
import atmosphere from '../../assets/optimized/angkatan-768.webp';
import crest from '../../assets/optimized/crest-96.webp';

const memories = [
  { label: 'Angkatan', caption: 'Perfotoan Angkatan', year: '2022', src: group, alt: 'Foto bersama angkatan dengan papan Conqueror Generation', width: 1080, height: 546 },
  { label: 'Wisuda', caption: 'Perfotoan Wisuda Santri', year: '2023', src: graduation, alt: 'Wisuda Angkatan Conqueror Generation 2023', width: 1080, height: 382 },
  { label: 'Rihlah', caption: 'Perfotoan Rihlah Santri', year: '2022', src: journey, alt: 'Foto bersama santri dan pendamping saat rihlah di bawah pohon', width: 1080, height: 759 },
] as const;
const facts = [
  { number: '42', label: 'Alumni', text: '42 alumni, satu identitas, satu perjuangan yang sama sejak 2023.' },
  { number: '6', label: 'Tahun bersama', text: 'Enam tahun. Satu perisai. 42 saudara yang tak pernah benar-benar berpisah.' },
  { number: '2023', label: 'Tahun wisuda', text: 'Kelulusan Angkatan ke-V. 18 Ramadhan 1444 \u00b7 2023.' },
] as const;

export interface HeroProps { embedded?: boolean; narrative?: string }
export function CinematicHero({ embedded = false, narrative }: HeroProps) {
  const HeroTag = embedded ? 'div' : 'main';
  const prefix = embedded ? '' : './index.html';
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [displayed, setDisplayed] = useState(0);
  const [fact, setFact] = useState(0);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const x = useSpring(0, { stiffness: 90, damping: 28 });
  const y = useSpring(0, { stiffness: 90, damping: 28 });
  const memory = memories[displayed] ?? memories[0];
  const selectedFact = facts[fact] ?? facts[0];

  useEffect(() => {
    let alive = true;
    setLoading(true); setFailed(false);
    const image = new Image();
    image.onload = () => { if (alive) { setDisplayed(active); setLoading(false); } };
    image.onerror = () => { if (alive) { setFailed(true); setLoading(false); } };
    image.src = (memories[active] ?? memories[0]).src;
    return () => { alive = false; };
  }, [active]);
  useEffect(() => { if (reduced) { x.jump(0); y.jump(0); } }, [reduced, x, y]);

  const moveAtmosphere = (event: PointerEvent<HTMLElement>): void => {
    if (reduced || event.pointerType !== 'mouse' || !window.matchMedia('(min-width:1024px) and (pointer:fine)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set(((event.clientX - rect.left) / rect.width - 0.5) * 12);
    y.set(((event.clientY - rect.top) / rect.height - 0.5) * 8);
  };
  const navigate = (index: number): void => { setActive((index + memories.length) % memories.length); };
  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    let next: number;
    if (event.key === 'ArrowRight') next = (index + 1) % memories.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + memories.length) % memories.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = memories.length - 1;
    else return;
    event.preventDefault(); setActive(next); tabRefs.current[next]?.focus();
  };

  return <div className={`glass-edition ${styles.page} ${embedded ? styles.embedded : ""}`}>
    <div className={styles.scene} onPointerMove={moveAtmosphere} onPointerLeave={() => { x.set(0); y.set(0); }}>
      <m.div className={styles.atmosphere} style={{ x, y }} aria-hidden="true">
        <img src={atmosphere} alt="" width="768" height="388" />
      </m.div>
      <div className={styles.light} aria-hidden="true" />
      {!embedded && <header className={styles.header}>
        <a href="./index.html" className={styles.brand} aria-label="Conqueror Generation — Beranda">
          <img src={crest} width="34" height="53" alt="Lambang Conqueror Generation" />
          <span>CONQUEROR<small>GENERATION</small></span>
        </a>
        <div className={styles.nav} role="tablist" aria-label="Pilih dokumentasi">
          {memories.map((item, index) => <button key={item.label} id={`memory-tab-${index}`} role="tab" aria-selected={active === index}
            aria-controls="memory-view" tabIndex={active === index ? 0 : -1} ref={node => { tabRefs.current[index] = node; }}
            onClick={() => navigate(index)} onKeyDown={event => onTabKey(event, index)}>
            {item.label}
            {active === index && <m.span className={styles.navIndicator} layoutId="memory-nav" transition={{ duration: reduced ? 0 : 0.24 }} />}
          </button>)}
        </div>
        <a className={styles.navLink} href="./index.html#names">42 Alumni <span aria-hidden="true">&#8599;</span></a>
      </header>}

      <HeroTag className={styles.hero}>
        <div className={styles.lead}>
          <m.p className={styles.kicker} initial={false} animate={{ opacity: 1 }}>ALUMNI KE-V <span /> GRADUATE 2023</m.p>
          <h1>Conqueror<br /><em>Generation.</em></h1>
          <m.div className={styles.story} initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.5, delay: reduced ? 0 : 0.12 }}>
            <p>{narrative ?? 'Bukan sekadar daftar hadir. Ini adalah jejak abadi dari mereka yang menempuh enam tahun yang sama, di bawah lambang yang sama.'}</p>
            <div className={styles.actions}>
              <GlassLink href={`${prefix}#about`}>Kenali Kami <span aria-hidden="true">&#8594;</span></GlassLink>
              <a className={styles.secondaryLink} href={`${prefix}#gallery`}>Jelajahi Kenangan <span aria-hidden="true">&#8599;</span></a>
            </div>
          </m.div>
          <p className={styles.origin}>Pondok Pesantren Ar-Raudlatul Hasanah 2 Lumut <span>Sumatera Utara</span></p>
        </div>

        <m.figure className={styles.photoFrame} id="memory-view" role="tabpanel" aria-labelledby={`memory-tab-${active}`} tabIndex={0}
          initial={reduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.65 }}>
          {embedded && <div className={styles.nav} role="tablist" aria-label="Pilih dokumentasi">
            {memories.map((item, index) => <button key={item.label} id={`memory-tab-${index}`} role="tab"
              aria-selected={active === index} aria-controls="memory-view" tabIndex={active === index ? 0 : -1}
              ref={node => { tabRefs.current[index] = node; }} onClick={() => navigate(index)}
              onKeyDown={event => onTabKey(event, index)}>{item.label}
              {active === index && <m.span className={styles.navIndicator} layoutId="memory-nav" transition={{duration: reduced ? 0 : .24}} />}
            </button>)}
          </div>}
          <figcaption className={styles.photoHeading}>
            <span><span className={styles.archiveMark} aria-hidden="true" /> {memory.caption}</span><span>{memory.year}</span>
          </figcaption>
          <div className={styles.photoViewport} aria-busy={loading}>
            <AnimatePresence mode="wait" initial={false}>
              <m.img key={memory.src} src={memory.src} alt={memory.alt} width={memory.width} height={memory.height} fetchPriority="high"
                initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: reduced ? 1 : 0 }} transition={{ duration: reduced ? 0 : 0.18 }} />
            </AnimatePresence>
          </div>
          <div className={styles.photoControls}>
            <span role="status">{failed ? 'Foto belum termuat. Coba pilihan lain.' : loading ? 'Memuat foto…' : `0${displayed + 1} / 03`}</span>
            <div><button type="button" onClick={() => navigate(active - 1)} aria-label="Foto sebelumnya">&#8592;</button><button type="button" onClick={() => navigate(active + 1)} aria-label="Foto berikutnya">&#8594;</button></div>
          </div>
        </m.figure>

        <m.div className={styles.identityWrap} initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.45, delay: reduced ? 0 : 0.2 }}>
          <GlassPanel className={styles.identity} aria-label="Identitas angkatan">
            <div className={styles.factOptions}>
              {facts.map((item, index) => <m.button key={item.label} type="button" aria-pressed={fact === index} onClick={() => setFact(index)}
                whileTap={reduced ? undefined : { scale: 0.98 }}>
                <b data-format={item.number === "2023" ? "year" : undefined}>{item.number}</b><span>{item.label}</span>
                {fact === index && <m.i className={styles.factIndicator} layoutId="fact-selection" transition={{ duration: reduced ? 0 : 0.22 }} />}
              </m.button>)}
            </div>
            <p className={styles.factDescription} role="status"><span className={styles.sealDot} aria-hidden="true" />{selectedFact.text}</p>
          </GlassPanel>
        </m.div>
      </HeroTag>
    </div>
  </div>;
}

