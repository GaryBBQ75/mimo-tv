import { useEffect, useState, type CSSProperties } from 'react';
import type { Channel } from '../types';
import { assetUrl } from '../utils';

interface Props {
  channel?: Channel;
  /** Nom à afficher si la chaîne n'a pas de logo */
  fallback: string;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

/**
 * Comment afficher un logo sur fond sombre, sans cadre :
 * - 'tile'  : le logo a son propre fond (on le garde, coins arrondis)
 * - 'white' : logo foncé sur fond transparent (on le passe en blanc)
 * - 'color' : logo clair ou coloré (tel quel)
 */
type Look = 'tile' | 'white' | 'color';
const looks = new Map<string, Look>();
/** Proportions (largeur / hauteur) de chaque logo, pour équilibrer leur taille */
export const aspects = new Map<string, number>();
const pending = new Map<string, Promise<Look>>();

function analyse(src: string): Promise<Look> {
  const known = looks.get(src);
  if (known) return Promise.resolve(known);
  const running = pending.get(src);
  if (running) return running;
  const p = new Promise<Look>((resolve) => {
    const img = new Image();
    img.onload = () => {
      aspects.set(src, img.naturalWidth / Math.max(1, img.naturalHeight));
      try {
        const w = 48;
        const h = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * w));
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d', { willReadFrequently: true })!;
        ctx.drawImage(img, 0, 0, w, h);
        const d = ctx.getImageData(0, 0, w, h).data;
        const a = (x: number, y: number) => d[(y * w + x) * 4 + 3];
        const corners = [a(0, 0), a(w - 1, 0), a(0, h - 1), a(w - 1, h - 1)];
        if (corners.filter((v) => v > 200).length >= 3) return resolve('tile');
        let lum = 0;
        let sat = 0;
        let n = 0;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 120) continue;
          const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
          const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
          lum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
          sat += mx === 0 ? 0 : (mx - mn) / mx;
          n++;
        }
        if (!n) return resolve('color');
        lum /= n;
        sat /= n;
        // Foncé et peu coloré : invisible sur fond noir, on le met en blanc
        resolve(lum < 0.3 && sat < 0.55 ? 'white' : lum < 0.22 ? 'white' : 'color'); // 'white' = logo foncé : halo clair, couleurs gardées
      } catch {
        resolve('tile');
      }
    };
    img.onerror = () => resolve('tile');
    img.src = src;
  }).then((l) => {
    looks.set(src, l);
    pending.delete(src);
    return l;
  });
  pending.set(src, p);
  return p;
}

/** Logo de chaîne sans cadre, lisible sur fond sombre. */
export function ChannelLogo({ channel, fallback, size = 'sm', className = '' }: Props) {
  const src = channel?.logo ? assetUrl(channel.logo) : null;
  const [look, setLook] = useState<Look | undefined>(src ? looks.get(src) : undefined);
  useEffect(() => {
    if (!src) return;
    let alive = true;
    void analyse(src).then((l) => alive && setLook(l));
    return () => {
      alive = false;
    };
  }, [src]);
  // Taille « optique » : même surface pour tous les logos (un logo carré monte plus haut, un logo large reste plus bas)
  const ar = src ? aspects.get(src) : undefined;
  const style = ar
    ? ({ '--lw': `${Math.min(1, Math.sqrt(ar / 2.4))}`, '--lh': `${Math.min(1, Math.sqrt(2.4 / ar) * 0.78)}` } as CSSProperties)
    : undefined;
  return (
    <span className={`clogo clogo--${size} clogo--${look ?? 'wait'} ${className}`} style={style} title={channel?.name ?? fallback}>
      {src ? <img src={src} alt={channel?.name ?? fallback} loading="lazy" /> : <span>{fallback.slice(0, 4)}</span>}
    </span>
  );
}
