import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { ALUMNI_NAMES } from '../../data/alumni.ts';
import { GlassPanel } from '../../design-system/Glass.tsx';
import styles from './Yearbook.module.css';

export interface DirectoryContent { eyebrow: string; heading: string; intro: string; empty: string }
const normalize = (text: string) => text.trim().toLocaleLowerCase('id').replace(/\s+/g,' ');
export function Directory({ content }: { content: DirectoryContent }) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(0);
  const search = useRef<HTMLInputElement>(null);
  const entries = useRef(new Map<number, HTMLLIElement>());
  const reduced = useReducedMotion();
  const needle = normalize(query);
  const visible = ALUMNI_NAMES.map((name,index)=>({name,index})).filter(item=>normalize(item.name).includes(needle));
  const reset = () => { setQuery(''); setFocused(0); search.current?.focus(); };
  const move = (event: KeyboardEvent<HTMLLIElement>, index: number) => {
    let next = index;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = Math.min(visible.length-1,index+1);
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = Math.max(0,index-1);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = visible.length-1;
    else return;
    event.preventDefault(); setFocused(next); entries.current.get(visible[next]!.index)?.focus();
  };
  return <div className={'glass-edition ' + styles.directory}>
    <header className={styles.directoryHeading}>
      <div><p className={styles.eyebrow}>{content.eyebrow}</p><h2 dangerouslySetInnerHTML={{__html:content.heading}} /></div>
      <p>{content.intro}</p>
    </header>
    <GlassPanel className={styles.searchPanel}>
      <div id="directoryTools">
        <label htmlFor="alumniSearch">Cari nama alumni</label>
        <div className={styles.searchRow}>
          <input ref={search} id="alumniSearch" type="search" value={query} placeholder="Ketik nama..."
            autoComplete="off" aria-controls="namesGrid" aria-describedby="alumniStatus"
            onChange={event=>{setQuery(event.currentTarget.value);setFocused(0);}} onKeyDown={event=>{
              if(event.key==='Escape' && query){event.preventDefault();reset();}
              if(event.key==='ArrowDown' && visible.length){event.preventDefault();setFocused(0);entries.current.get(visible[0]!.index)?.focus();}
            }} />
          <button id="alumniReset" type="button" onClick={reset}>Reset</button>
        </div>
        <p id="alumniStatus" role="status" aria-live="polite" aria-atomic="true">{visible.length} dari {ALUMNI_NAMES.length} alumni</p>
      </div>
    </GlassPanel>
    <p className={styles.keyboardHint} id="directoryKeyboard">Gunakan tombol panah untuk menelusuri nama.</p>
    <ol id="namesGrid" className={styles.names} aria-label="Daftar alumni Conqueror" aria-describedby="directoryKeyboard">
      {visible.map((item,index) => {
        const start = needle ? item.name.toLocaleLowerCase('id').indexOf(needle) : -1;
        return <m.li key={item.index} data-alumni-entry ref={node=>{if(node) entries.current.set(item.index,node); else entries.current.delete(item.index);}}
          tabIndex={focused===index?0:-1} onFocus={()=>setFocused(index)} onKeyDown={event=>move(event,index)}
          layout={reduced?false:'position'} initial={reduced?false:{opacity:.65}} animate={{opacity:1}}
          transition={{duration:reduced?0:.16}} whileHover={reduced?undefined:{x:3}}>
          <span className={styles.nameIndex} aria-hidden="true">{String(item.index+1).padStart(2,'0')}</span>
          <span data-alumni-name>{start<0?item.name:<>{item.name.slice(0,start)}<mark>{item.name.slice(start,start+needle.length)}</mark>{item.name.slice(start+needle.length)}</>}</span>
        </m.li>;
      })}
    </ol>
    <p id="alumniEmpty" className={styles.empty} hidden={visible.length>0}>{content.empty}</p>
  </div>;
}


