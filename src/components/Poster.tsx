import { useState } from 'react';
import { assetUrl, colorsFor } from '../utils';

interface Props {
  title: string;
  poster?: string;
  className?: string;
  big?: boolean;
}

/**
 * Visuel du programme, toujours plein cadre (16:9).
 * Une affiche verticale est recadrée sur son haut, là où sont visages et titre.
 */
export function Poster({ title, poster, className = '', big }: Props) {
  const [portrait, setPortrait] = useState(false);
  if (poster) {
    const src = assetUrl(poster);
    return (
      <img
        className={`poster ${portrait ? 'poster--tall' : ''} ${className}`}
        src={src}
        alt=""
        loading="lazy"
        onLoad={(e) => {
          const i = e.currentTarget;
          if (i.naturalHeight > i.naturalWidth * 1.05) setPortrait(true);
        }}
      />
    );
  }
  const { bg, ink } = colorsFor(title);
  return (
    <div className={`poster poster--type ${big ? 'poster--big' : ''} ${className}`} style={{ background: bg, color: ink }} aria-hidden="true">
      <span>{title}</span>
    </div>
  );
}
