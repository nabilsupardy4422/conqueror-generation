import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionProvider } from '../app/MotionProvider.tsx';
import { CinematicHero } from './CinematicHero.tsx';
const host = document.getElementById('glassLab');
if (host) createRoot(host).render(<StrictMode><MotionProvider><CinematicHero /></MotionProvider></StrictMode>);
