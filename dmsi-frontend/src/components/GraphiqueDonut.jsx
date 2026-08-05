/**
 * Graphique en anneau simple, en SVG pur (pas de dépendance externe).
 * Props :
 *  - segments : [{ label, valeur, couleur }]
 *  - total : nombre total (affiché au centre)
 *  - libelleTotal : texte sous le nombre central
 */
export default function GraphiqueDonut({ segments, total, libelleTotal }) {
  const rayon = 60;
  const epaisseur = 16;
  const circonference = 2 * Math.PI * rayon;

  let decalageCumule = 0;

  return (
    <div className="donut-conteneur">
      <svg viewBox="0 0 150 150" width="150" height="150">
        <circle cx="75" cy="75" r={rayon} fill="none" stroke="var(--bordure)" strokeWidth={epaisseur} />
        {total > 0 &&
          segments
            .filter((s) => s.valeur > 0)
            .map((s) => {
              const proportion = s.valeur / total;
              const longueur = proportion * circonference;
              const cercle = (
                <circle
                  key={s.label}
                  cx="75"
                  cy="75"
                  r={rayon}
                  fill="none"
                  stroke={s.couleur}
                  strokeWidth={epaisseur}
                  strokeDasharray={`${longueur} ${circonference - longueur}`}
                  strokeDashoffset={-decalageCumule}
                  transform="rotate(-90 75 75)"
                  strokeLinecap="butt"
                />
              );
              decalageCumule += longueur;
              return cercle;
            })}
        <text x="75" y="70" textAnchor="middle" className="donut-total">
          {total}
        </text>
        <text x="75" y="88" textAnchor="middle" className="donut-libelle">
          {libelleTotal}
        </text>
      </svg>

      <ul className="donut-legende">
        {segments.map((s) => (
          <li key={s.label}>
            <span className="donut-legende-puce" style={{ background: s.couleur }} />
            {s.label} <strong>{s.valeur}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}