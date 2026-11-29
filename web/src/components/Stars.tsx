interface StarsProps {
  /** 0–5 in half steps; null shows five empty stars. */
  value: number | null;
  className?: string;
}

type StarKind = 'full' | 'half' | 'empty';

export function starKinds(value: number | null): StarKind[] {
  const v = value ?? 0;
  return [1, 2, 3, 4, 5].map((n) => (v >= n ? 'full' : v >= n - 0.5 ? 'half' : 'empty'));
}

const ICONS: Record<StarKind, string> = {
  full: 'bi-star-fill',
  half: 'bi-star-half',
  empty: 'bi-star-fill star-off',
};

/** Read-only star display. */
export function Stars({ value, className = '' }: StarsProps) {
  const label = value == null ? 'Inget betyg' : `Betyg ${value} av 5`;
  return (
    <span className={`stars ${className}`} role="img" aria-label={label}>
      {starKinds(value).map((kind, i) => (
        <i key={i} className={`bi ${ICONS[kind]}`} aria-hidden="true" />
      ))}
    </span>
  );
}
