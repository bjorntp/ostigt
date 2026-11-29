import { z } from 'zod';
import type { SaveTasting } from '../domain/Tasting/SaveTasting';
import type { Tasting } from '../domain/Tasting/Tasting';
import { emptyToNull, parseLocalDate, parsePrice, toIsoDate, todayIso } from '../utils/format';

/** Form fields are kept as strings while editing and converted to a SaveTasting on submit. */
export const tastingFields = {
  tastedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Välj ett datum'),
  rating: z.number().min(0.5).max(5).nullable(),
  notes: z.string().max(5000, 'Högst 5000 tecken'),
  price: z.string().regex(/^\s*(\d+([.,]\d{1,2})?)?\s*$/, 'Ange ett pris, t.ex. 89,50'),
  whereBought: z.string().max(200, 'Högst 200 tecken'),
};

export const tastingFormSchema = z.object(tastingFields);

export type TastingFormValues = z.infer<typeof tastingFormSchema>;

export function emptyTastingForm(): TastingFormValues {
  return { tastedOn: todayIso(), rating: null, notes: '', price: '', whereBought: '' };
}

export function tastingFormFrom(tasting: Tasting): TastingFormValues {
  return {
    tastedOn: toIsoDate(tasting.tastedOn),
    rating: tasting.rating,
    notes: tasting.notes ?? '',
    price: tasting.price == null ? '' : String(tasting.price),
    whereBought: tasting.whereBought ?? '',
  };
}

export function toSaveTasting(values: TastingFormValues): SaveTasting {
  return {
    tastedOn: parseLocalDate(values.tastedOn),
    rating: values.rating,
    notes: emptyToNull(values.notes),
    price: parsePrice(values.price),
    whereBought: emptyToNull(values.whereBought),
  };
}

/** True when the user filled in anything beyond the default date. */
export function hasTastingInput(values: TastingFormValues): boolean {
  return (
    values.rating != null ||
    values.notes.trim() !== '' ||
    values.price.trim() !== '' ||
    values.whereBought.trim() !== ''
  );
}
