import type { CheeseType } from '../../domain/Cheese/CheeseType';
import type { Milk } from '../../domain/Cheese/Milk';
import type { SaveCheese } from '../../domain/Cheese/SaveCheese';
import type { ITastingRequestDTO } from '../Tasting/TastingRequestDTO';
import { TastingRequestDTO } from '../Tasting/TastingRequestDTO';

/** Every field is always sent; "no value" is null. */
export interface ICheeseRequestDTO {
  name: string;
  producer: string | null;
  origin: string | null;
  milk: Milk | null;
  ageMonths: number | null;
  wouldBuyAgain: boolean | null;
  types: CheeseType[];
  /** Only used when creating a cheese. */
  firstTasting: ITastingRequestDTO | null;
}

export const CheeseRequestDTO = {
  from: function (save: SaveCheese): ICheeseRequestDTO {
    const { firstTasting, ...rest } = save;
    return { ...rest, firstTasting: firstTasting && TastingRequestDTO.from(firstTasting) };
  },
};
