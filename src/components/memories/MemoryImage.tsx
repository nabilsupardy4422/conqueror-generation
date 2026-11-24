import { useState } from 'react';
import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';
import type { MemoryPhoto } from './types.ts';
import styles from './Memories.module.css';

// Mount with key=photo.src: image events from an old request cannot change the next image.
export function MemoryImage({photo,original=false,lazy=true}:{photo:MemoryPhoto;original?:boolean;lazy?:boolean}) {
  const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');
  const reduced=useReducedMotion();
  return <div className={styles.imageSurface} data-image-status={status} aria-busy={status==='loading'}>
    {status!=='error' && <picture>
      {!original && photo.srcSet && <source type="image/webp" media="(max-width: 1023px)" srcSet={photo.srcSet} sizes="(max-width: 700px) calc(100vw - 44px), 70vw"/>}
      <m.img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading={lazy?'lazy':'eager'} decoding="async"
        onLoad={()=>setStatus('ready')} onError={()=>setStatus('error')}
        initial={false} animate={{opacity:status==='ready'?1:0}} transition={{duration:reduced?0:.22}}/>
    </picture>}
    {status!=='ready' && <p className={styles.imageStatus} role="status">{status==='error'?'Foto belum dapat dimuat. Buka foto asli atau pilih foto lain.':'Memuat foto…'}</p>}
  </div>;
}
