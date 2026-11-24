import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';
import { GlassPanel } from '../../design-system/Glass.tsx';
import { LocationMap } from './LocationMap.tsx';
import type { ContactContent } from './types.ts';
import styles from './Closing.module.css';

export function Contact({content}:{content:ContactContent}) {
  const reduced=useReducedMotion();
  return <div className={'glass-edition '+styles.contact}>
    <div className={styles.contactTop}><header><p className={styles.eyebrow}>{content.eyebrow}</p><h2 dangerouslySetInnerHTML={{__html:content.heading}}/><p className={styles.contactLead}>{content.intro}</p></header>
      <GlassPanel className={styles.contactPanel}>
        <p className={styles.eyebrow}>SILATURAHMI TETAP TERJAGA</p>
        <m.a className={styles.socialLink} href={content.social.href} whileHover={reduced?undefined:{x:3}}><span>Instagram angkatan<small>{content.social.label}</small></span><span aria-hidden="true">↗</span></m.a>
        <div className={styles.reunion}><span>REUNI ANGKATAN</span><p>{content.reunion}</p></div>
        <EmailStatus content={content}/>
      </GlassPanel>
    </div>
    <LocationMap content={content}/>
  </div>;
}

export function EmailStatus({content}:{content:ContactContent}) {
  return <details className={styles.emailStatus}><summary>Email · menunggu verifikasi</summary><div><p>{content.emailNote}</p><dl><dt>Alamat yang tercantum</dt><dd>{content.email}</dd><dt>Tujuan tautan sebelumnya</dt><dd>{content.emailTarget}</dd></dl></div></details>;
}
