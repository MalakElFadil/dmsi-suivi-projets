// Barre de métadonnées élégante (icône + libellé + valeur), pour remplacer
// les lignes brutes "Statut : X   Avancement : Y%   Équipe : Z".
//
// items: [{ icone: Component, label: string, valeur: ReactNode }]
export default function MetaBar({ items }) {
  return (
    <div className="barre-meta">
      {items.map((item, i) => (
        <div className="meta-item" key={i}>
          <span className="meta-item-icone"><item.icone /></span>
          <div className="meta-item-textes">
            <span className="meta-item-label">{item.label}</span>
            <span className="meta-item-valeur">{item.valeur}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
