import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { MotionProvider } from './MotionProvider.tsx';
import { Contact } from '../components/closing/Contact.tsx';
import { FinalChapter } from '../components/closing/FinalChapter.tsx';
import type { ContactContent, FooterContent } from '../components/closing/types.ts';
import './closing-hosts.css';

export function mountClosing():void {
  const contact=document.getElementById('contact'),footer=document.querySelector<HTMLElement>('footer');
  if(!contact||!footer)throw new Error('Missing closing content');
  if(contact.dataset.framework==='react'&&footer.dataset.framework==='react')return;
  const text=(el:Element|null)=>el?.textContent?.replace(/\s+/g,' ').trim()??'';
  const email=contact.querySelector<HTMLAnchorElement>('.email-contact a');
  const social=contact.querySelector<HTMLAnchorElement>('.contact__social a');
  const frame=contact.querySelector('iframe');
  const logo=footer.querySelector<HTMLImageElement>('.footer__brand-mark');
  if(!email||!social||!frame||!logo)throw new Error('Incomplete closing source');
  const info:ContactContent={eyebrow:text(contact.querySelector('.eyebrow')),heading:contact.querySelector('h2')?.innerHTML??'',intro:text(contact.querySelector('.contact__text')),
    email:text(email),emailTarget:(email.dataset.unverifiedMailto??email.getAttribute('href')??'').replace(/^mailto:/,''),emailNote:text(contact.querySelector('.email-note')),
    location:text(contact.querySelector('.contact__list li:nth-child(2)>span:last-child')),reunion:text(contact.querySelector('.contact__list li:nth-child(3)>span:last-child')),
    social:{href:social.href,label:'@'+new URL(social.href).pathname.split('/').filter(Boolean).join('/')},mapSrc:frame.src,mapTitle:frame.title,
    mapLink:contact.querySelector<HTMLAnchorElement>('.contact__map-link')?.href??'',place:text(contact.querySelector('.contact__map-card-title')),region:text(contact.querySelector('.contact__map-card small'))};
  const last:FooterContent={logo:logo.src,logoAlt:logo.alt,brand:[...(footer.querySelector('.footer__brand p')?.childNodes??[])].map(node=>node.textContent).filter(Boolean).join(' '),tagline:text(footer.querySelector('.footer__tagline')),
    groups:[...footer.querySelectorAll('.footer__col')].slice(1,3).map(group=>({title:text(group.querySelector('.footer__col-title')),links:[...group.querySelectorAll('a')].map(a=>({label:text(a),href:a.getAttribute('href')??''}))})),
    location:text(footer.querySelector('.footer__col-static')),arabic:text(footer.querySelector('[lang=ar]')),
    copyright:text(footer.querySelector('.footer__bottom>span')).replace(/^©\s*\d*\s*/,''),credit:text(footer.querySelector('.footer__bottom>span:nth-child(2)')),
    closing:text(document.querySelector('#timeline > div > p')??document.querySelector('.timeline__closing'))};
  if(!info.place||!info.mapLink||!last.arabic||!last.brand)throw new Error('Invalid closing source');
  const snapshots=[contact,footer].map(host=>({host,html:host.innerHTML,className:host.className}));
  const roots=snapshots.map(({host})=>createRoot(host));
  try{
    snapshots.forEach(({host})=>{host.className='g5-host';host.dataset.framework='react';});
    flushSync(()=>{roots[0]?.render(<StrictMode><MotionProvider><Contact content={info}/></MotionProvider></StrictMode>);roots[1]?.render(<StrictMode><MotionProvider><FinalChapter content={last} contact={info}/></MotionProvider></StrictMode>);});
  }catch(error){roots.forEach(root=>root.unmount());snapshots.forEach(({host,html,className})=>{host.innerHTML=html;host.className=className;delete host.dataset.framework;});throw error;}
}
