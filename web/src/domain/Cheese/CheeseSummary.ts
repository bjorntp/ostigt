import type { CheeseType } from './CheeseType';
import type { Milk } from './Milk';

/** A row in the cheese list. */
export interface CheeseSummary {
  id: string;
  name: string;
  producer: string | null;
  origin: string | null;
  milk: Milk | null;
  types: CheeseType[];
  avgRating: number | null;
  latestRating: number | null;
  tastingCount: number;
  lastTastedOn: Date | null;
}
