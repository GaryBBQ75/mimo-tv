import { useState } from 'react';
import { assetUrl, colorsFor } from '../utils';

interface Props {
  title: string;
  poster?: string;
  className?: string;
  big?: boolean;
}

/**
 * Visuel du programme. Le format de référence est le 16:9 (3 images sur 4) :
 * une affiche verticale est montrée en entier, sur un fond flouté d'elle-même, au lieu d'être recadrée.
 */
export function Poster({ title, poster, className = '', big }: Props) {
  const [portrait, setPortrait] = useState(false);
  if (poster) {
    const src = assetUrl(poster);
    if (portrait) {
      return (
        <span className={`poster poster--portrait ${className}`} aria-hidden="true">
          <img className="poster__blur" src={src} alt="" />
          <img className="poster__full" src={src} alt="" />
        </span>
      );
    }
    return (
      <img
        className={`poster ${className}`}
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
