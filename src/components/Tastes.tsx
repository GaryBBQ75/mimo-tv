import { KINDS, type Film, type Kind } from '../types';
import type { Profile } from '../profile';
import { Sheet } from './Sheet';

/** Types proposés dans Pour toi : ceux choisis, sinon ceux par défaut. */
export const wantedKinds = (p: Profile): Kind[] => p.kinds ?? KINDS.filter((k) => k.suggest).map((k) => k.id);

const IGNORED = new Set(['Documentaire', 'Divers', 'Autre']);
const LIKE = 2.5;

interface Props {
  profile: Profile;
  films: Film[];
  onChange: (p: Profile) => void;
  onClose: () => void;
}

/** « Ce que j'aime regarder » : types de programmes proposés et genres préférés. */
export function Tastes({ profile, films, onChange, onClose }: Props) {
  const kinds = wantedKinds(profile);
  const toggleKind = (k: Kind) => {
    const next = kinds.includes(k) ? kinds.filter((x) => x !== k) : [...kinds, k];
    if (next.length) onChange({ ...profile, kinds: next });
  };

  // Genres présents ce soir dans les types choisis, les plus fréquents d'abord
  const counts = new Map<string, number>();
  for (const f of films) if (kinds.includes(f.kind)) for (const g of f.genres) if (!IGNORED.has(g)) counts.set(g, (counts.get(g) ?? 0) + 1);
  const genres = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 18).map(([g]) => g).sort((a, b) => a.localeCompare(b, 'fr'));
  const liked = (g: string) => (profile.weights[`g:${g}`] ?? 0) >= LIKE;
  const toggleGenre = (g: string) => {
    const weights = { ...profile.weights };
    if (liked(g)) delete weights[`g:${g}`];
    else weights[`g:${g}`] = LIKE;
    onChange({ ...profile, weights });
  };

  return (
    <Sheet label="Ce que j'aime regarder" onClose={onClose}>
      <div className="stack">
        <div>
          <h2 className="sheet__heading">Ce que j'aime regarder</h2>
          <p className="muted small">Pour toi ne te propose que ces programmes. Tu peux toujours tout voir dans Programme TV.</p>
        </div>

        <section className="group">
          <strong>Je veux qu'on me propose</strong>
          <div className="kind-pick">
            {KINDS.map((k) => {
              const on = kinds.includes(k.id);
              return (
                <button key={k.id} className={`kind-pick__item ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={() => toggleKind(k.id)}>
                  <span className="kind-pick__check" aria-hidden="true">{on ? '✓' : ''}</span>
                  {k.plural}
                </button>
              );
            })}
          </div>
        </section>

        {genres.length > 0 && (
          <section className="group">
            <span className="stack-xs">
              <strong>Mes genres préférés</strong>
              <span className="muted small">Facultatif : ils passent en tête des suggestions.</span>
            </span>
            <div className="chips">
              {genres.map((g) => (
                <button key={g} className={`chip chip--plain ${liked(g) ? 'is-on' : ''}`} aria-pressed={liked(g)} onClick={() => toggleGenre(g)}>
                  {g}
                </button>
              ))}
            </div>
          </section>
        )}

        <button className="btn btn--primary" onClick={onClose}>C'est noté</button>
      </div>
    </Sheet>
  );
}
