import type { SaveTasting } from '../Tasting/SaveTasting';
import type { CheeseType } from './CheeseType';
import type { Milk } from './Milk';

/** What the user entered when adding or editing a cheese. */
export interface SaveCheese {
  name: string;
  producer: string | null;
  origin: string | null;
  milk: Milk | null;
  ageMonths: number | null;
  wouldBuyAgain: boolean | null;
  types: CheeseType[];
  /** Only used when adding a cheese. */
  firstTasting: SaveTasting | null;
}
