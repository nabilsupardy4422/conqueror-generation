import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionProvider } from '../app/MotionProvider.tsx';
import { GlassButton, GlassPanel } from '../design-system/Glass.tsx';
import '../design-system/tokens.css';
import styles from './Preview.module.css';
import photo from '../../assets/gallery/fotoangkatan.jpeg';
import crest from '../../assets/optimized/crest-96.webp';

const palette = [
  ['Deep Navy', '#0B1528'], ['Midnight Navy', '#101F36'], ['Golden Yellow', '#E8B84B'],
  ['Honey Gold', '#D5A33F'], ['Warm Ivory', '#F6F1E7'], ['Soft White', '#F8F8F4'],
] as const;

function Preview() {
  const [selected, setSelected] = useState(false);
  return <div className={`glass-edition ${styles.page}`}>
    <header className={styles.header}>
      <a href="./index.html" className={styles.brand}><img src={crest} width="32" height="50" alt="Lambang Conqueror Generation" />CONQUEROR<span> / G1</span></a>
      <a className={styles.returnLink} href="./index.html">Website existing <span aria-hidden="true">↗</span></a>
    </header>
    <main>
      <div className={styles.intro}>
        <p className={styles.kicker}>Glass Edition · Fondasi visual</p>
        <h1>The Living<br /><em>Glass Yearbook.</em></h1>
        <p className={styles.note}>Pratinjau design system untuk evaluasi Stage G1. Redesign section website belum dimulai.</p>
      </div>
      <div className={styles.spread}>
        <figure className={styles.photo}>
          <img src={photo} width="1080" height="546" fetchPriority="high" alt="Foto bersama angkatan dengan papan Conqueror Generation" />
          <figcaption><span>Perfotoan Angkatan</span><span>2022</span></figcaption>
        </figure>
        <GlassPanel className={styles.sample} aria-labelledby="sampleTitle">
          <p className={styles.kicker}>Surface / 01</p>
          <h2 id="sampleTitle">Identitas yang<br /><em>tetap bersama.</em></h2>
          <p>Alumni ke-V Pesantren Ar-Raudlatul Hasanah 2 Lumut.</p>
          <div className={styles.metadata}><span><b>42</b> Alumni</span><span><b>2023</b> Tahun wisuda</span></div>
          <div className={styles.actions}>
            <GlassButton aria-pressed={selected} onClick={() => setSelected(!selected)}>{selected ? 'Panel dipilih' : 'Pilih panel'}</GlassButton>
            <GlassButton variant="secondary" onClick={() => setSelected(false)}>Reset</GlassButton>
          </div>
          <p className={styles.status} role="status">{selected ? 'Selected state aktif.' : 'Coba hover, Tab, dan tekan tombol.'}</p>
        </GlassPanel>
      </div>
      <section className={styles.palette} aria-labelledby="paletteTitle">
        <div><p className={styles.kicker}>Warna / 06</p><h2 id="paletteTitle">Navy yang tenang.<br /><em>Emas yang berkarakter.</em></h2></div>
        <ul>{palette.map(([label, value]) => <li key={label}><span className={styles.swatch} style={{ background: value }} /><span>{label}<small>{value}</small></span></li>)}</ul>
      </section>
    </main>
    <footer className={styles.footer}>G1 · React + TypeScript + Motion <span>Foto dan lambang asli. Belum dipublikasikan.</span></footer>
  </div>;
}

const host = document.getElementById('glassLab');
if (host) createRoot(host).render(<StrictMode><MotionProvider><Preview /></MotionProvider></StrictMode>);
