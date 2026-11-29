import type { Tasting } from '../../domain/Tasting/Tasting';
import { parseLocalDate } from '../../utils/format';

export interface ITastingResponseDTO {
  id: string;
  /** "YYYY-MM-DD" */
  tastedOn: string;
  rating: number | null;
  notes: string | null;
  price: number | null;
  whereBought: string | null;
}

export const TastingResponseDTO = {
  toTasting: function (dto: ITastingResponseDTO): Tasting {
    const { id, tastedOn, rating, notes, price, whereBought } = dto;
    return { id, tastedOn: parseLocalDate(tastedOn), rating, notes, price, whereBought };
  },
};
