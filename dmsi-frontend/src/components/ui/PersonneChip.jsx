import Avatar from './Avatar';

// Puce "personne" (avatar + rôle + nom + détail), pour remplacer les lignes
// brutes du type "Chef d'équipe : Salma Tazi (s.tazi@dmsi.ma)".
export default function PersonneChip({ role, prenom, nom, detail }) {
  return (
    <div className="puce-personne">
      <Avatar prenom={prenom} nom={nom} size="md" />
      <div className="puce-personne-textes">
        <span className="puce-personne-role">{role}</span>
        <span className="puce-personne-nom">{prenom} {nom}</span>
        {detail && <span className="puce-personne-detail">{detail}</span>}
      </div>
    </div>
  );
}
