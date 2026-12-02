import { useState } from 'react';
import type { MouseEvent } from 'react';
import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';
import { MemoryImage } from './MemoryImage.tsx';
import { MemoryLightbox } from './MemoryLightbox.tsx';
import type { MemoryPhoto, SectionContent } from './types.ts';
import styles from './Memories.module.css';

export function MemoryGallery({content,photos}:{content:SectionContent;photos:MemoryPhoto[]}) {
  const [featured,setFeatured]=useState(0);
  const [viewer,setViewer]=useState<{index:number;opener:HTMLElement}|null>(null);
  const reduced=useReducedMotion();
  const photo=photos[featured]!;
  const open=(event:MouseEvent<HTMLAnchorElement>,index:number)=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0||typeof HTMLDialogElement==='undefined')return;
    event.preventDefault();setViewer({index,opener:event.currentTarget});
  };
  return <div className={'glass-edition '+styles.gallery}>
    <header className={styles.galleryHeader}><p className={styles.eyebrow}>{content.eyebrow}</p><h2 dangerouslySetInnerHTML={{__html:content.heading}}/><span className={styles.archiveCount}>{String(photos.length).padStart(2,'0')}<small>bingkai kenangan</small></span></header>
    <div className={styles.featureLayout}>
      <figure className={styles.feature} data-featured-photo>
        <a href={photo.src} onClick={event=>open(event,featured)} aria-label={'Buka foto: '+photo.title} data-memory-open={featured}>
          <MemoryImage key={photo.src} photo={photo}/><span className={styles.openLabel}>Lihat foto utuh <span aria-hidden="true">↗</span></span>
        </a>
        <figcaption aria-live="polite"><span>{photo.title}</span><small>{photo.year}</small></figcaption>
      </figure>
      <nav className={styles.photoIndex} aria-label="Pilih foto utama">
        <p className={styles.eyebrow}>Dalam album ini</p>
        {photos.map((item,index)=><button type="button" key={item.src} data-photo-select={index} aria-pressed={featured===index} onClick={()=>setFeatured(index)}>
          <span className={styles.photoNumber}>{String(index+1).padStart(2,'0')}</span><span>{item.title}<small>{item.year}</small></span><m.span aria-hidden="true" animate={{x:featured===index?0:-4,opacity:featured===index?1:0}} transition={{duration:reduced?0:.18}}>↗</m.span>
        </button>)}
      </nav>
    </div>
    <div className={styles.archiveHeading}><span>ARSIP KEBERSAMAAN</span><span>Conqueror Generation</span></div>
    <div className={styles.archive}>
      {photos.slice(1).map((item,index)=><figure key={item.src} data-archive-photo className={styles.archivePhoto} data-composition={index}>
        <a href={item.src} onClick={event=>open(event,index+1)} aria-label={'Buka foto: '+item.title} data-memory-open={index+1}>
          <MemoryImage photo={item}/><span className={styles.openLabel}>Lihat foto utuh <span aria-hidden="true">↗</span></span>
        </a>
        <figcaption><span><i aria-hidden="true">{String(index+2).padStart(2,'0')}</i>{item.title}</span><small>{item.year}</small></figcaption>
      </figure>)}
    </div>
    {viewer && <MemoryLightbox photos={photos} start={viewer.index} opener={viewer.opener} onClose={()=>setViewer(null)}/>}
  </div>;
}
