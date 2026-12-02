import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { GlassPanel } from '../../design-system/Glass.tsx';
import type { ContactContent } from './types.ts';
import styles from './Closing.module.css';

export function LocationMap({content}:{content:ContactContent}) {
  const reduced=useReducedMotion();
  const canReveal=!reduced && typeof IntersectionObserver==='function';
  const [state,setState]=useState<'idle'|'loading'|'frame'|'unavailable'>('idle');
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{if(state!=='loading')return;const timeout=window.setTimeout(()=>setState('unavailable'),10000);return()=>window.clearTimeout(timeout);},[state,attempt]);
  const load=()=>{setAttempt(value=>value+1);setState('loading');};
  // Directions use the existing named place and region, never guessed coordinates.
  const directions='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(content.place+' '+content.region);
  return <section className={styles.location} aria-labelledby="origin-heading" data-location-section>
    <header><p className={styles.eyebrow}>KEMBALI KE TITIK ASAL</p><h3 id="origin-heading">Tempat semuanya<br/><em>bermula.</em></h3><p>{content.location}</p><a className={styles.textLink} href={directions} target="_blank" rel="noopener" data-directions>Petunjuk arah <span aria-hidden="true">↗</span></a></header>
    <m.div className={styles.mapComposition} initial={{opacity:canReveal?.7:1}} whileInView={canReveal?{opacity:1}:undefined} viewport={{once:true,amount:.2}} transition={{duration:reduced?0:.4}}>
      <div className={styles.mapCanvas} data-map-state={state} aria-busy={state==='loading'}>
        {(state==='loading'||state==='frame') && <iframe key={attempt} src={content.mapSrc} title={content.mapTitle} width="600" height="450" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
          onLoad={()=>setState(current=>current==='loading'?'frame':current)} onError={()=>setState('unavailable')}/>}
        {state!=='frame' && <div className={styles.mapMessage}>
          <span className={styles.mapMonogram} aria-hidden="true">Lumut</span>
          <p role="status">{state==='loading'?'Memuat Google Maps…':state==='unavailable'?'Peta belum dapat ditampilkan. Alamat dan petunjuk arah tetap tersedia.':'Jelajahi kembali tempat perjalanan ini dimulai.'}</p>
          {state!=='loading' && <button type="button" onClick={load} data-map-load>{state==='unavailable'?'Coba muat kembali':'Tampilkan peta'} <span aria-hidden="true">↗</span></button>}
        </div>}
      </div>
      <GlassPanel className={styles.locationCard}><div><p>{content.place}</p><span>{content.region}</span></div><a href={content.mapLink} target="_blank" rel="noopener" aria-label="Buka lokasi di Google Maps">↗</a></GlassPanel>
      <div className={styles.mapHelp}><p>{state==='frame'?'Buka lokasi di Google Maps untuk tampilan lebih luas.':'Peta disediakan oleh Google Maps.'}</p>{(state==='frame'||state==='loading')&&<button type="button" onClick={()=>setState('unavailable')} data-map-problem>Peta tidak tampil?</button>}</div>
    </m.div>
  </section>;
}
