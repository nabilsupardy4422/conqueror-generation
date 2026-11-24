import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { MotionProvider } from './MotionProvider.tsx';
import { Journey } from '../components/yearbook/Journey.tsx';
import type { JourneyContent } from '../components/yearbook/Journey.tsx';
import { Directory } from '../components/yearbook/Directory.tsx';
import type { DirectoryContent } from '../components/yearbook/Directory.tsx';
import { ALUMNI_NAMES } from '../data/alumni.ts';
import './yearbook-hosts.css';

export function mountYearbook(): void {
  const timeline = document.getElementById('timeline');
  const directory = document.getElementById('names');
  if (!timeline || !directory) throw new Error('Missing yearbook source');
  if (timeline.dataset.framework === 'react') return;
  const text = (element: Element | null) => element?.textContent?.replace(/\s+/g,' ').trim() ?? '';
  const links = [...timeline.querySelectorAll('.journey-nav a')];
  const journey: JourneyContent = {
    eyebrow: text(timeline.querySelector('.eyebrow')),
    heading: timeline.querySelector('h2')?.innerHTML ?? '',
    closing: text(timeline.querySelector('.timeline__closing')),
    milestones: [...timeline.querySelectorAll<HTMLElement>('.timeline__item')].map((item,index)=>({
      id:item.id, year:text(item.querySelector('.timeline__year')),
      shortYear:text(links[index]?.querySelector('span') ?? null),
      title:text(item.querySelector('h3')), body:text(item.querySelector('p')),
      photos:[...item.querySelectorAll('figure')].map(figure=>{
        const img=figure.querySelector('img');
        if(!img) throw new Error('Missing milestone photo');
        return {src:img.src,alt:img.alt,width:Number(img.getAttribute('width')),height:Number(img.getAttribute('height')),caption:text(figure.querySelector('figcaption'))};
      }),
    })),
  };
  const people: DirectoryContent = {
    eyebrow:text(directory.querySelector('.eyebrow')),
    heading:directory.querySelector('h2')?.innerHTML ?? '',
    intro:text(directory.querySelector('.names-wall__intro')),
    empty:text(directory.querySelector('#alumniEmpty')),
  };
  const sourceNames=[...directory.querySelectorAll('.name-item__name')].map(text);
  if(journey.milestones.length!==5 || journey.milestones.some(item=>!item.id||!item.title||!item.body||!item.shortYear)
    || !people.heading || !people.intro || !people.empty || new Set(ALUMNI_NAMES).size!==42
    || JSON.stringify(sourceNames)!==JSON.stringify(ALUMNI_NAMES)) throw new Error('Invalid yearbook source');
  const snapshots=[timeline,directory].map(host=>({host,html:host.innerHTML,className:host.className}));
  const roots=snapshots.map(({host})=>createRoot(host));
  try {
    snapshots.forEach(({host})=>{host.className='g3-host';host.dataset.framework='react';});
    flushSync(()=>{
      roots[0]?.render(<StrictMode><MotionProvider layout><Journey content={journey}/></MotionProvider></StrictMode>);
      roots[1]?.render(<StrictMode><MotionProvider layout><Directory content={people}/></MotionProvider></StrictMode>);
    });
  } catch(error){
    roots.forEach(root=>root.unmount());
    snapshots.forEach(({host,html,className})=>{host.innerHTML=html;host.className=className;delete host.dataset.framework;});
    throw error;
  }
}
