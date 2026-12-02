import type { ContactContent, FooterContent } from './types.ts';
import { EmailStatus } from './Contact.tsx';
import styles from './Closing.module.css';

export function FinalChapter({content,contact}:{content:FooterContent;contact:ContactContent}) {
  return <div className={'glass-edition '+styles.footer}>
    <div className={styles.signature}><img src={content.logo} alt={content.logoAlt} width="96" height="149" loading="lazy" decoding="async"/><p>{content.brand.split(/\s+/).map((word,index)=><span key={index}>{word}</span>)}</p></div>
    <div className={styles.footerBody}><div className={styles.closingWords}><p>{content.closing}</p><span>{content.tagline}</span><a className={styles.textLink} href={contact.social.href}>Instagram angkatan ↗</a></div>
      <nav className={styles.footerNavigation} aria-label="Navigasi penutup">{content.groups.map(group=><div key={group.title}><h2>{group.title}</h2>{group.links.map(link=><a key={link.href} href={link.href}>{link.label}</a>)}</div>)}</nav>
    </div>
    <div className={styles.footerContact}><p>{content.location}</p><EmailStatus content={contact}/><a className={styles.textLink} href="#contact">Hubungi kami ↗</a></div>
    <p className={styles.arabic} lang="ar" dir="rtl">{content.arabic}</p>
    <div className={styles.footerBottom}><span>© <span id="year">{new Date().getFullYear()}</span> {content.copyright}</span><span>{content.credit}</span><a href="#hero">Kembali ke awal ↑</a></div>
  </div>;
}
