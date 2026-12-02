import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { MotionProvider } from './MotionProvider.tsx';
import { CinematicHero } from '../preview/CinematicHero.tsx';
import { Navigation } from '../components/opening/Navigation.tsx';
import type { NavItem } from '../components/opening/Navigation.tsx';
import { About } from '../components/opening/About.tsx';
import type { AboutContent } from '../components/opening/About.tsx';
import { Hamasah } from '../components/opening/Hamasah.tsx';
import type { HamasahContent } from '../components/opening/Hamasah.tsx';
import './opening-hosts.css';

export function mountOpening(): void {
  const nav = document.getElementById('nav');
  const hero = document.getElementById('hero');
  const about = document.getElementById('about');
  const hamasah = document.getElementById('hamasah');
  const menu = document.getElementById('mobileMenu');
  if (!nav || !hero || !about || !menu || !hamasah) throw new Error('Missing opening source');
  if (hero.dataset.framework === 'react') return;
  const links = (host: Element): NavItem[] => [...host.querySelectorAll<HTMLAnchorElement>('a[data-nav]')].map(a => ({ href: a.getAttribute('href') ?? '#hero', label: a.textContent?.trim() ?? '' }));
  const desktop = links(nav), mobile = links(menu);
  const narrative = hero.querySelector('.hero__subtitle')?.textContent?.replace(/\s+/g, ' ').trim();
  const verse: HamasahContent = {
    kicker: hamasah.querySelector('.hamasah__kicker')?.textContent ?? '',
    arabic: hamasah.querySelector('.hamasah__arabic')?.textContent ?? '',
    translation: hamasah.querySelector('.hamasah__translation')?.textContent?.trim() ?? '',
    source: hamasah.querySelector('.hamasah__source')?.textContent ?? '',
  };
  if (!verse.arabic || !verse.translation || !verse.source) throw new Error('Missing Hamasah source');
  const content: AboutContent = {
    eyebrow: about.querySelector('.eyebrow')?.textContent ?? '',
    heading: about.querySelector('h2')?.innerHTML ?? '',
    lead: about.querySelector('.about__lead')?.innerHTML ?? '',
    blocks: [...about.querySelectorAll('.about__block')].map(block => ({
      title: block.querySelector('.about__block-index')?.textContent ?? '',
      body: block.querySelector('p')?.textContent?.replace(/\s+/g, ' ').trim() ?? '',
    })),
  };
  if (!narrative || !content.heading || !content.lead || content.blocks.length !== 3 || !desktop.length || !mobile.length) throw new Error('Invalid opening content');
  // Validate everything before transferring ownership. Keep detached snapshots for rollback.
  const snapshots = [nav, hero, about, hamasah].map(host => ({ host, html: host.innerHTML, className: host.className }));
  const roots = snapshots.map(({host}) => createRoot(host));
  try {
    for (const {host} of snapshots) { host.className = 'g2-host'; host.dataset.framework = 'react'; }
    menu.remove();
    flushSync(() => {
      roots[0]?.render(<StrictMode><MotionProvider><Navigation desktop={desktop} mobile={mobile} /></MotionProvider></StrictMode>);
      roots[1]?.render(<StrictMode><MotionProvider><CinematicHero embedded narrative={narrative} /></MotionProvider></StrictMode>);
      roots[3]?.render(<StrictMode><MotionProvider><Hamasah content={verse} /></MotionProvider></StrictMode>);
      roots[2]?.render(<StrictMode><MotionProvider><About content={content} /></MotionProvider></StrictMode>);
    });
    document.documentElement.classList.add('g21-openings');
  } catch (error) {
    roots.forEach(root => root.unmount());
    snapshots.forEach(({host, html, className}) => { host.innerHTML = html; host.className = className; delete host.dataset.framework; });
    nav.after(menu);
    throw error;
  }
}
