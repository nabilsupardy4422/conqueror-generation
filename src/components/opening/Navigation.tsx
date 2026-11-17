import { flushSync } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';
import { useScrollNavigation } from './useScrollNavigation.ts';
import crest from '../../../assets/optimized/crest-96.webp';
import styles from './Opening.module.css';

export interface NavItem { href: string; label: string }
export function Navigation({ desktop, mobile }: { desktop: NavItem[]; mobile: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const reduced = useReducedMotion();
  const [focused, setFocused] = useState(false);
  const { hidden, reveal } = useScrollNavigation(open || focused || !!reduced);
  useEffect(() => {
    const focus = (event: FocusEvent) => {
      const inside = event.target instanceof Element && !!event.target.closest('[data-scroll-nav]');
      setFocused(inside);
      if (inside) reveal();
    };
    const blur = (event: FocusEvent) => {
      if (!(event.relatedTarget instanceof Element && event.relatedTarget.closest('[data-scroll-nav]'))) setFocused(false);
    };
    document.addEventListener('focusin', focus); document.addEventListener('focusout', blur);
    return () => { document.removeEventListener('focusin', focus); document.removeEventListener('focusout', blur); };
  }, [reveal]);
  const burger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0; setScrolled(window.scrollY > 40);
      let id = 'hero';
      document.querySelectorAll<HTMLElement>('main > section[id]').forEach(section => {
        if (section.getBoundingClientRect().top <= innerHeight * .4) id = section.id;
      });
      setActive('#' + id);
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue); update();
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); };
  }, []);
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      const id = link?.getAttribute('href')?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      event.preventDefault(); reveal(); flushSync(() => setOpen(false));
      {
        if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
        history.replaceState(null, '', '#' + id);
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [reduced, reveal]);
  useEffect(() => {
    if (!open) return;
    const background = [...document.querySelectorAll<HTMLElement>('main, footer, #backToTop, .skip-link')];
    const previous = background.map(el => el.inert);
    const overflow = document.body.style.overflow;
    background.forEach(el => { el.inert = true; });
    document.body.style.overflow = 'hidden';
    menu.current?.querySelector<HTMLAnchorElement>('a')?.focus();
    const close = () => { setOpen(false); burger.current?.focus(); };
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); close(); }
      if (event.key === 'Tab') {
        const nodes = [burger.current, ...Array.from(menu.current?.querySelectorAll<HTMLAnchorElement>('a') ?? [])].filter((node): node is HTMLButtonElement | HTMLAnchorElement => node !== null);
        const index = nodes.indexOf(document.activeElement as HTMLButtonElement);
        event.preventDefault();
        nodes[(index + (event.shiftKey ? -1 : 1) + nodes.length) % nodes.length]?.focus();
      }
    };
    const media = matchMedia('(min-width: 1001px)');
    const resize = () => { if (media.matches) { setOpen(false); document.querySelector<HTMLAnchorElement>('[data-g2-brand]')?.focus(); } };
    document.addEventListener('keydown', key); media.addEventListener('change', resize);
    return () => {
      background.forEach((el, i) => { el.inert = previous[i] ?? false; });
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', key); media.removeEventListener('change', resize);
    };
  }, [open]);
  return <m.div data-scroll-nav data-hidden={hidden} initial={false}
    animate={{ y: hidden ? 'calc(-100% - 24px)' : '0%' }}
    transition={reduced || focused ? {duration: 0} : {type: 'spring', stiffness: 270, damping: 34}}
    className={'glass-edition ' + styles.navigation}>
    <div className={styles.bar} data-scrolled={scrolled}>
      <a href="#hero" data-g2-brand className={styles.brand} aria-label="Conqueror Generation">
        <img src={crest} width="30" height="46" alt="Lambang Conqueror Generation" />
        <span>CONQUEROR<small>GENERATION</small></span>
      </a>
      <nav className={styles.desktop} aria-label="Navigasi utama">
        {desktop.map(item => <a key={item.href} href={item.href} data-nav aria-current={active === item.href ? 'location' : undefined}>
          {item.label}{active === item.href && <m.span className={styles.indicator} layoutId="opening-active" transition={{ duration: reduced ? 0 : .22 }} />}
        </a>)}
      </nav>
      <button ref={burger} id="navBurger" className={styles.burger} aria-expanded={open} aria-controls="mobileMenu"
        aria-label={open ? 'Tutup menu' : 'Buka menu'} onClick={() => setOpen(value => !value)}>
        <span>{open ? 'Tutup' : 'Menu'}</span><span aria-hidden="true">{open ? '×' : '☰'}</span>
      </button>
    </div>
    <m.div initial={false} animate={{opacity: open ? 1 : 0, y: reduced || open ? 0 : 8}} transition={{duration: reduced ? 0 : .18}} ref={menu} id="mobileMenu" className={styles.menu} hidden={!open} inert={!open} role="dialog" aria-modal="true" aria-label="Navigasi mobile">
      <nav aria-label="Navigasi mobile">{mobile.map((item, index) =>
        <a key={item.href} href={item.href} data-nav aria-current={active === item.href ? 'location' : undefined}>
          <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{item.label}
        </a>)}</nav>
      <p>Alumni Ke-V &middot; Graduate 2023</p>
    </m.div>
  </m.div>;
}
