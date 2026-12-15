import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import ParticleBackground from '../src/landing/components/effects/ParticleBackground';

const container = document.getElementById('dashboard-particles');
if (!container) throw new Error('Dashboard particle container is missing');

const root = createRoot(container);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function updateParticles() {
  root.render(
    !reducedMotion.matches && !document.hidden
      ? createElement(ParticleBackground, {
        particleCount: 1000,
        particleColor: '#0ea5e9',
        particleSize: 1.5,
        animationSpeed: 0.00000001,
      })
      : null,
  );
}

reducedMotion.addEventListener('change', updateParticles);
document.addEventListener('visibilitychange', updateParticles);
updateParticles();
