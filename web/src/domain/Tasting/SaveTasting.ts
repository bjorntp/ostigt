/** What the user entered when adding or editing a tasting. */
export interface SaveTasting {
  /** Null means today. */
  tastedOn: Date | null;
  rating: number | null;
  notes: string | null;
  price: number | null;
  whereBought: string | null;
}
