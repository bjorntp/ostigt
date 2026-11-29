import type { CheeseSort } from '../domain/Cheese/CheeseSort';
import type { CheeseType } from '../domain/Cheese/CheeseType';
import type { Milk } from '../domain/Cheese/Milk';

export const MILK_OPTIONS: { value: Milk; label: string }[] = [
  { value: 'COW', label: 'Ko' },
  { value: 'GOAT', label: 'Get' },
  { value: 'SHEEP', label: 'Får' },
  { value: 'BUFFALO', label: 'Buffel' },
  { value: 'MIXED', label: 'Blandad' },
];

export function milkLabel(milk: Milk | null): string {
  return MILK_OPTIONS.find((option) => option.value === milk)?.label ?? '–';
}

export function isMilk(value: string | null): value is Milk {
  return MILK_OPTIONS.some((option) => option.value === value);
}

/** In display order: soft to hard, then special groups. The examples are shown as hints. */
export const CHEESE_TYPE_OPTIONS: { value: CheeseType; label: string; examples: string }[] = [
  { value: 'FRESH', label: 'Färskost', examples: 'Ricotta, chèvre frais, keso' },
  { value: 'BLOOMY_RIND', label: 'Vitmögelost', examples: 'Brie, Camembert' },
  { value: 'WASHED_RIND', label: 'Kittost', examples: 'Taleggio, Époisses, Munster' },
  { value: 'BLUE', label: 'Blåmögelost', examples: 'Roquefort, Gorgonzola, Ädelost' },
  { value: 'SEMI_SOFT', label: 'Halvmjuk ost', examples: 'Havarti, Port Salut, Reblochon' },
  { value: 'SEMI_HARD', label: 'Halvhård ost', examples: 'Gouda, Grevé, Herrgård' },
  { value: 'HARD', label: 'Hårdost', examples: 'Västerbotten, Comté, Cheddar' },
  { value: 'EXTRA_HARD', label: 'Extra hård (grana)', examples: 'Parmigiano, Grana Padano, Pecorino Romano' },
  { value: 'PASTA_FILATA', label: 'Pasta filata', examples: 'Mozzarella, Burrata, Provolone' },
  { value: 'BRINED', label: 'Saltlagrad ost', examples: 'Feta, Halloumi' },
  { value: 'WHEY', label: 'Mesost / vassleost', examples: 'Mesost, Messmör, Brunost' },
];

export function cheeseTypeLabel(type: CheeseType): string {
  return CHEESE_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type;
}

export function isCheeseType(value: string): value is CheeseType {
  return CHEESE_TYPE_OPTIONS.some((option) => option.value === value);
}

export const SORT_OPTIONS: { value: CheeseSort; label: string }[] = [
  { value: 'rating', label: 'Betyg, högst först' },
  { value: 'name', label: 'Namn, A–Ö' },
  { value: 'recent', label: 'Senast provad' },
];

export function isSort(value: string | null): value is CheeseSort {
  return SORT_OPTIONS.some((option) => option.value === value);
}
