import { cheeseTypeLabel } from '../constants/cheese';
import type { CheeseType } from '../domain/Cheese/CheeseType';

export function CheeseTypeBadges({ types }: { types: CheeseType[] }) {
  if (types.length === 0) {
    return <span className="text-body-secondary">–</span>;
  }
  return (
    <span className="d-inline-flex flex-wrap gap-1">
      {types.map((type) => (
        <span key={type} className="type-badge">
          {cheeseTypeLabel(type)}
        </span>
      ))}
    </span>
  );
}
