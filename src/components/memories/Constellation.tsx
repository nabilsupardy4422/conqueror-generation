import { useState } from 'react';
import type { CSSProperties } from 'react';
import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';
import { ALUMNI_CITIES, ALUMNI_NAMES } from '../../data/alumni.ts';
import { GlassPanel } from '../../design-system/Glass.tsx';
import type { SectionContent } from './types.ts';
import styles from './Memories.module.css';

// Exhibition positions only: no geographic coordinates or inferred alumni locations.
const positions = [[25,9],[52,16],[78,7],[29,31],[54,38],[78,28],[23,51],[50,57],[77,49],[28,72],[54,79],[79,70],[25,91],[52,96],[78,91]] as const;
export function Constellation({content}:{content:SectionContent}) {
  const [selected,setSelected]=useState<string|null>(null);
  const reduced=useReducedMotion();
  const city=ALUMNI_CITIES.find(item=>item.name===selected);
  return <div className={'glass-edition '+styles.constellation}>
    <header className={styles.header}>
      <div><p className={styles.eyebrow}>{content.eyebrow}</p><h2 dangerouslySetInnerHTML={{__html:content.heading}}/></div>
      <div className={styles.distributionIntro}><p>{content.intro}</p><p className={styles.totals}><strong>{ALUMNI_NAMES.length}<small>alumni</small></strong><span/><strong>{ALUMNI_CITIES.length}<small>wilayah</small></strong></p></div>
    </header>
    <p className={styles.conceptNote} id="constellationNote">Visualisasi konseptual · bukan peta geografis berskala.</p>
    <div className={styles.constellationLayout}>
      <div className={styles.mobileSelect}><label htmlFor="citySelect">Jelajahi wilayah</label><select id="citySelect" value={selected??''} onChange={e=>setSelected(e.target.value||null)}><option value="">Semua wilayah</option>{ALUMNI_CITIES.map(item=><option key={item.name} value={item.name}>{item.name} · {item.count} alumni</option>)}</select></div>
      <div className={styles.chart} aria-describedby="constellationNote">
        <svg className={styles.connections} viewBox="0 0 1000 680" preserveAspectRatio="none" aria-hidden="true">
          {ALUMNI_CITIES.map((item,index)=>{const [x,y]=positions[index]!;return <m.path key={item.name} data-city-connection={item.name} data-selected={selected===item.name}
            d={'M 65 360 C 150 360 '+(x*10-75)+' '+y*6.8+' '+x*10+' '+y*6.8}
            fill="none" animate={{stroke:selected===item.name?'#F2CB70':'#70839b',opacity:selected===item.name?1:.28,strokeWidth:selected===item.name?2:1}}
            transition={{duration:reduced?0:.25}} vectorEffect="non-scaling-stroke"/>;})}
        </svg>
        <div className={styles.origin}><span className={styles.originMark} aria-hidden="true">◇</span><span>Titik asal<strong>Pesantren<br/>{' '}Ar-Raudlatul Hasanah 2<br/>{' '}Lumut</strong></span></div>
        <div className={styles.cityList} aria-label="15 wilayah alumni">
          {ALUMNI_CITIES.map((item,index)=>{const [x,y]=positions[index]!;return <button key={item.name} type="button" data-city={item.name} aria-pressed={selected===item.name}
            onClick={()=>setSelected(item.name)} className={styles.city}
            style={{'--x':x+'%','--y':y+'%','--dot':(5+Math.sqrt(item.count)*2.5)+'px','--share':(item.count/12*100)+'%'} as CSSProperties}>
            <span className={styles.cityDot} aria-hidden="true"/><span className={styles.cityText}>{item.name}<small>{item.count} alumni</small></span>
          </button>;})}
        </div>
      </div>
      <GlassPanel className={styles.cityPanel}>
        <p className={styles.eyebrow}>{city?'Wilayah pilihan':'Dari satu titik asal'}</p>
        <div aria-live="polite" aria-atomic="true" data-city-detail>
          <m.div key={selected??'all'} initial={reduced?false:{opacity:.4,y:5}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:.2}}>
            <h3>{city?.name??'Banyak arah. Satu angkatan.'}</h3>
            <p className={styles.cityNumber}>{city?.count??ALUMNI_NAMES.length}<span>alumni{city?' di wilayah ini':''}</span></p>
          </m.div>
        </div>
        <p className={styles.detailNote}>{city?'Bagian dari 42 alumni Conqueror Generation.':'Pilih wilayah untuk melihat jumlah alumni yang tercatat.'}</p>
        <button type="button" data-city-reset onClick={()=>setSelected(null)} disabled={!city}>Lihat semua wilayah <span aria-hidden="true">↗</span></button>
      </GlassPanel>
    </div>
  </div>;
}
