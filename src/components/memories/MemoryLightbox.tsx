import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';
import { MemoryImage } from './MemoryImage.tsx';
import type { MemoryPhoto } from './types.ts';
import styles from './Memories.module.css';

export function MemoryLightbox({photos,start,opener,onClose}:{photos:MemoryPhoto[];start:number;opener:HTMLElement;onClose:()=>void}) {
  const [index,setIndex]=useState(start);
  const [closing,setClosing]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const closeButton=useRef<HTMLButtonElement>(null);
  const gesture=useRef<{id:number;x:number;y:number}|null>(null);
  const reduced=useReducedMotion();
  const photo=photos[index]!;
  const go=(delta:number)=>setIndex(current=>(current+delta+photos.length)%photos.length);
  const close=()=>{if(reduced)onClose();else setClosing(true);};
  useEffect(()=>{
    if(!closing) return;
    // Closing must also complete if animation features fail to load.
    const timer=window.setTimeout(onClose,220);
    return ()=>window.clearTimeout(timer);
  },[closing,onClose]);
  useEffect(()=>{
    const element=dialog.current;
    if(!element) return;
    const overflow=document.body.style.overflow;
    const position={top:window.scrollY,left:window.scrollX};
    element.showModal();document.body.style.overflow='hidden';closeButton.current?.focus({preventScroll:true});
    return ()=>{element.close();document.body.style.overflow=overflow;opener.focus({preventScroll:true});window.scrollTo({...position,behavior:'instant'});};
  },[opener]);
  return createPortal(<dialog ref={dialog} className={'glass-edition '+styles.lightbox} data-memory-dialog aria-labelledby="g4Caption"
    onCancel={event=>{event.preventDefault();close();}} onClick={event=>{if(event.target===event.currentTarget)close();}}
    onKeyDown={event=>{
      if(event.key==='Escape'){event.preventDefault();close();}
      if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();if(!closing)go(event.key==='ArrowRight'?1:-1);}
      if(event.key==='Tab'){
        const controls=[...event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled),a[href]')];
        const current=controls.indexOf(document.activeElement as HTMLElement);
        event.preventDefault();controls[(current+(event.shiftKey?-1:1)+controls.length)%controls.length]?.focus();
      }
    }}>
    <m.div className={styles.viewer} initial={reduced?false:{opacity:0}} animate={{opacity:closing?0:1}} transition={{duration:reduced?0:.16}}
      onAnimationComplete={()=>{if(closing)onClose();}}>
      <div className={styles.viewerBar}><span>CONQUEROR / DOKUMENTASI</span><button ref={closeButton} data-memory-close type="button" onClick={close}>Tutup <span aria-hidden="true">×</span></button></div>
      <div className={styles.viewerStage} data-memory-stage
        onPointerDown={event=>{if(!event.isPrimary){gesture.current=null;return;}if(event.pointerType==='touch'){gesture.current={id:event.pointerId,x:event.clientX,y:event.clientY};event.currentTarget.setPointerCapture(event.pointerId);}}}
        onPointerCancel={()=>{gesture.current=null;}}
        onPointerUp={event=>{const start=gesture.current;gesture.current=null;if(!start||start.id!==event.pointerId)return;const dx=event.clientX-start.x,dy=event.clientY-start.y;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5&&!closing)go(dx<0?1:-1);}}>
        <MemoryImage key={photo.src} photo={photo} original lazy={false}/>
      </div>
      <div className={styles.viewerFooter}>
        <div><p id="g4Caption" aria-live="polite" aria-atomic="true">{photo.title} <span>· {photo.year}</span></p><a href={photo.src} target="_blank" rel="noopener" data-memory-source>Buka foto asli ↗</a></div>
        <div className={styles.viewerControls}><button type="button" data-memory-prev aria-label="Foto sebelumnya" onClick={()=>go(-1)}>←</button><span data-memory-position aria-live="polite">{index+1} dari {photos.length}</span><button type="button" data-memory-next aria-label="Foto berikutnya" onClick={()=>go(1)}>→</button></div>
      </div>
    </m.div>
  </dialog>,document.body);
}
