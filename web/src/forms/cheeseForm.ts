import { z } from 'zod';
import type { Cheese } from '../domain/Cheese/Cheese';
import type { SaveCheese } from '../domain/Cheese/SaveCheese';
import { emptyToNull } from '../utils/format';
import { emptyTastingForm, hasTastingInput, tastingFields, toSaveTasting } from './tastingForm';

export const cheeseFormSchema = z.object({
  name: z.string().trim().min(1, 'Ge osten ett namn').max(200, 'Högst 200 tecken'),
  producer: z.string().max(200, 'Högst 200 tecken'),
  origin: z.string().max(100, 'Högst 100 tecken'),
  milk: z.enum(['COW', 'GOAT', 'SHEEP', 'BUFFALO', 'MIXED']).nullable(),
  ageMonths: z.string().regex(/^\s*\d*\s*$/, 'Ange hela månader'),
  wouldBuyAgain: z.boolean().nullable(),
  types: z.array(
    z.enum([
      'FRESH',
      'BLOOMY_RIND',
      'WASHED_RIND',
      'BLUE',
      'SEMI_SOFT',
      'SEMI_HARD',
      'HARD',
      'EXTRA_HARD',
      'PASTA_FILATA',
      'BRINED',
      'WHEY',
    ]),
  ),
  // The first tasting, only shown when adding a cheese.
  ...tastingFields,
});

export type CheeseFormValues = z.infer<typeof cheeseFormSchema>;

export function emptyCheeseForm(): CheeseFormValues {
  return {
    name: '',
    producer: '',
    origin: '',
    milk: null,
    ageMonths: '',
    wouldBuyAgain: null,
    types: [],
    ...emptyTastingForm(),
  };
}

export function cheeseFormFrom(cheese: Cheese): CheeseFormValues {
  return {
    ...emptyCheeseForm(),
    name: cheese.name,
    producer: cheese.producer ?? '',
    origin: cheese.origin ?? '',
    milk: cheese.milk,
    ageMonths: cheese.ageMonths == null ? '' : String(cheese.ageMonths),
    wouldBuyAgain: cheese.wouldBuyAgain,
    types: cheese.types,
  };
}

/** @param includeTasting true when creating; the first tasting is only sent if the user filled it in. */
export function toSaveCheese(values: CheeseFormValues, includeTasting: boolean): SaveCheese {
  const age = values.ageMonths.trim();
  return {
    name: values.name.trim(),
    producer: emptyToNull(values.producer),
    origin: emptyToNull(values.origin),
    milk: values.milk,
    ageMonths: age === '' ? null : Number(age),
    wouldBuyAgain: values.wouldBuyAgain,
    types: values.types,
    firstTasting: includeTasting && hasTastingInput(values) ? toSaveTasting(values) : null,
  };
}

/** Maps backend field names (e.g. "firstTasting.rating") to form field names. */
export function toFormField(serverField: string): keyof CheeseFormValues | undefined {
  const field = serverField.replace(/^firstTasting\./, '').replace(/\[\d+\]$/, '');
  return field in emptyCheeseForm() ? (field as keyof CheeseFormValues) : undefined;
}
