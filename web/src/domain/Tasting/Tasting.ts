export interface Tasting {
  id: string;
  /** A calendar date at local midnight. */
  tastedOn: Date;
  /** 0.5–5 in half steps. */
  rating: number | null;
  notes: string | null;
  price: number | null;
  whereBought: string | null;
}
