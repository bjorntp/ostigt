import type { SaveTasting } from '../../domain/Tasting/SaveTasting';
import { toIsoDate } from '../../utils/format';

/** Every field is always sent; "no value" is null. */
export interface ITastingRequestDTO {
  /** "YYYY-MM-DD"; null means today. */
  tastedOn: string | null;
  rating: number | null;
  notes: string | null;
  price: number | null;
  whereBought: string | null;
}

export const TastingRequestDTO = {
  from: function (save: SaveTasting): ITastingRequestDTO {
    const { tastedOn, rating, notes, price, whereBought } = save;
    return { tastedOn: tastedOn && toIsoDate(tastedOn), rating, notes, price, whereBought };
  },
};
