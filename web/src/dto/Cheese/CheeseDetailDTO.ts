import type { Cheese } from '../../domain/Cheese/Cheese';
import type { CheeseType } from '../../domain/Cheese/CheeseType';
import type { Milk } from '../../domain/Cheese/Milk';
import type { ITastingResponseDTO } from '../Tasting/TastingResponseDTO';
import { TastingResponseDTO } from '../Tasting/TastingResponseDTO';

export interface ICheeseDetailDTO {
  id: string;
  name: string;
  producer: string | null;
  origin: string | null;
  milk: Milk | null;
  ageMonths: number | null;
  wouldBuyAgain: boolean | null;
  types: CheeseType[];
  avgRating: number | null;
  /** Newest first. */
  tastings: ITastingResponseDTO[];
  /** ISO instants */
  createdAt: string;
  updatedAt: string;
}

export const CheeseDetailDTO = {
  toCheese: function (dto: ICheeseDetailDTO): Cheese {
    const { tastings, createdAt, updatedAt, ...rest } = dto;
    return {
      ...rest,
      tastings: tastings.map(TastingResponseDTO.toTasting),
      createdAt: new Date(createdAt),
      updatedAt: new Date(updatedAt),
    };
  },
};
