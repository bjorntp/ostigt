import type { Tasting } from '../Tasting/Tasting';
import type { CheeseType } from './CheeseType';
import type { Milk } from './Milk';

export interface Cheese {
  id: string;
  name: string;
  producer: string | null;
  origin: string | null;
  milk: Milk | null;
  ageMonths: number | null;
  wouldBuyAgain: boolean | null;
  /** In list order: soft to hard, then special groups. */
  types: CheeseType[];
  avgRating: number | null;
  /** Newest first. */
  tastings: Tasting[];
  createdAt: Date;
  updatedAt: Date;
}
