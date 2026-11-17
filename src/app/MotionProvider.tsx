import type { PropsWithChildren } from 'react';
import { LazyMotion, MotionConfig } from 'motion/react';

export const editorialTransition = { duration: 0.2, ease: [0.2, 0.7, 0.2, 1] as const };
const loadFeatures = () => import('./motion-features.ts').then(module => module.default);

export function MotionProvider({ children }: PropsWithChildren) {
  return <MotionConfig reducedMotion="user" transition={editorialTransition}>
    <LazyMotion features={loadFeatures} strict>{children}</LazyMotion>
  </MotionConfig>;
}
