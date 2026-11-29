import type { CheeseSummary } from '../../domain/Cheese/CheeseSummary';
import type { CheeseType } from '../../domain/Cheese/CheeseType';
import type { Milk } from '../../domain/Cheese/Milk';
import { parseLocalDate } from '../../utils/format';

export interface ICheeseSummaryDTO {
  id: string;
  name: string;
  producer: string | null;
  origin: string | null;
  milk: Milk | null;
  types: CheeseType[];
  avgRating: number | null;
  latestRating: number | null;
  tastingCount: number;
  /** "YYYY-MM-DD" */
  lastTastedOn: string | null;
}

export const CheeseSummaryDTO = {
  toCheeseSummary: function (dto: ICheeseSummaryDTO): CheeseSummary {
    const { lastTastedOn, ...rest } = dto;
    return { ...rest, lastTastedOn: lastTastedOn ? parseLocalDate(lastTastedOn) : null };
  },
};
