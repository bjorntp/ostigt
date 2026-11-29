import type { CheeseSort } from './CheeseSort';
import type { CheeseType } from './CheeseType';
import type { Milk } from './Milk';

export interface CheeseFilter {
  /** Matches name, origin or producer. */
  query: string;
  milk: Milk | null;
  /** A cheese matches if it has any of these; empty means all. */
  types: CheeseType[];
  sort: CheeseSort;
}

export const EMPTY_CHEESE_FILTER: CheeseFilter = { query: '', milk: null, types: [], sort: 'rating' };
