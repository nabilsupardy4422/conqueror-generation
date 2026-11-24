import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { MotionProvider } from './MotionProvider.tsx';
import { Constellation } from '../components/memories/Constellation.tsx';
import { MemoryGallery } from '../components/memories/MemoryGallery.tsx';
import type { MemoryPhoto, SectionContent } from '../components/memories/types.ts';
import { ALUMNI_CITIES, ALUMNI_NAMES } from '../data/alumni.ts';
import './memories-hosts.css';

export function mountMemories(): void {
  const distribution = document.getElementById('sebaran');
  const gallery = document.getElementById('gallery');
  if (!distribution || !gallery) throw new Error('Missing memory sources');
  if (distribution.dataset.framework === 'react' && gallery.dataset.framework === 'react') return;
  const text = (el: Element | null) => el?.textContent?.trim() ?? '';
  const content = (host: HTMLElement): SectionContent => ({eyebrow:text(host.querySelector('.eyebrow')),heading:host.querySelector('h2')?.innerHTML ?? '',intro:text(host.querySelector('.sebaran__intro'))});
  const distributionContent=content(distribution), galleryContent=content(gallery);
  const photos: MemoryPhoto[] = [...gallery.querySelectorAll<HTMLAnchorElement>('.gallery__open')].map(anchor=>{
    const img=anchor.querySelector('img');
    const caption=anchor.closest('figure')?.querySelector('figcaption');
    if(!img || !caption) throw new Error('Incomplete photograph source');
    return {src:anchor.href,srcSet:anchor.querySelector('source')?.srcset ?? '',alt:img.alt,
      title:text(caption.querySelector('span')),year:text(caption.querySelector('small')),
      width:Number(img.getAttribute('width')),height:Number(img.getAttribute('height'))};
  });
  if(ALUMNI_CITIES.length!==15 || ALUMNI_CITIES.reduce((sum,city)=>sum+city.count,0)!==ALUMNI_NAMES.length
    || photos.length!==6 || photos.some(photo=>!photo.alt||!photo.title||!photo.width||!photo.height)
    || !distributionContent.heading || !galleryContent.heading) throw new Error('Invalid memory content');
  const snapshots=[distribution,gallery].map(host=>({host,html:host.innerHTML,className:host.className}));
  const roots=snapshots.map(({host})=>createRoot(host));
  try {
    snapshots.forEach(({host})=>{host.className='g4-host';host.dataset.framework='react';});
    flushSync(()=>{
      roots[0]?.render(<StrictMode><MotionProvider><Constellation content={distributionContent}/></MotionProvider></StrictMode>);
      roots[1]?.render(<StrictMode><MotionProvider><MemoryGallery content={galleryContent} photos={photos}/></MotionProvider></StrictMode>);
    });
  } catch(error) {
    roots.forEach(root=>root.unmount());
    snapshots.forEach(({host,html,className})=>{host.innerHTML=html;host.className=className;delete host.dataset.framework;});
    throw error;
  }
}
