import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
import { registerServiceWorker } from './notify';

void registerServiceWorker();

// Style de l'app (essai) : ?style=cinema|minimal|soiree, gardé sur l'appareil
try {
  const q = new URLSearchParams(location.search).get('style');
  if (q) localStorage.setItem('mimo.style', q);
  const st = localStorage.getItem('mimo.style');
  if (st && st !== 'actuel') document.documentElement.dataset.style = st;
  // Placement du logo sur les vignettes (essai) : bg | hg | hd | texte
  const lp = new URLSearchParams(location.search).get('logopos');
  if (lp) localStorage.setItem('mimo.logopos', lp);
  document.documentElement.dataset.logopos = localStorage.getItem('mimo.logopos') ?? 'bg';
} catch {
  /* rien */
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
