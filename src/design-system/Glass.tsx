import type { HTMLAttributes, PropsWithChildren } from 'react';
import type { HTMLMotionProps } from 'motion/react';
import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import styles from './Glass.module.css';

export function GlassPanel({ children, className = '', ...props }: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) {
  return <div className={`${styles.panel} ${className}`} {...props}>{children}</div>;
}

export function GlassButton({ children, variant = 'primary', className = '', ...props }:
  HTMLMotionProps<'button'> & { variant?: 'primary' | 'secondary' }) {
  const reduced = useReducedMotion();
  return <m.button type="button" className={`${styles.button} ${variant === 'secondary' ? styles.secondary : ''} ${className}`}
    whileTap={reduced ? undefined : { scale: 0.98 }} {...props}>{children}</m.button>;
}

export function GlassLink({ children, className = '', ...props }: HTMLMotionProps<'a'>) {
  const reduced = useReducedMotion();
  return <m.a className={`${styles.button} ${className}`} whileTap={reduced ? undefined : { scale: 0.98 }} {...props}>{children}</m.a>;
}
