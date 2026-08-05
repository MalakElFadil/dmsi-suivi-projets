// Avatar rond avec initiales — utilisé dans la nav, les tableaux de membres/responsables.
export default function Avatar({ prenom = '', nom = '', size = 'md', className = '' }) {
  const initiales = `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase() || '?';
  const tailles = {
    sm: 'w-6 h-6 text-[10px]',
    md: 'w-8 h-8 text-xs',
    lg: 'w-10 h-10 text-sm',
  };

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 rounded-full bg-navy-600 text-gold-300
                  font-semibold ring-1 ring-inset ring-gold-400/30 ${tailles[size]} ${className}`}
    >
      {initiales}
    </span>
  );
}
