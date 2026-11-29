import { cheeseFormSchema, emptyCheeseForm, toSaveCheese, toFormField } from './cheeseForm';

describe('cheeseForm', () => {
  it('uses null for every empty field and no first tasting when nothing was filled in', () => {
    const request = toSaveCheese({ ...emptyCheeseForm(), name: '  Brie ' }, true);
    expect(request).toEqual({
      name: 'Brie',
      producer: null,
      origin: null,
      milk: null,
      ageMonths: null,
      wouldBuyAgain: null,
      types: [],
      firstTasting: null,
    });
  });

  it('includes the first tasting when it has a rating', () => {
    const values = {
      ...emptyCheeseForm(),
      name: 'Comté',
      ageMonths: '24',
      rating: 4.5,
      price: '89,50',
      tastedOn: '2026-11-01',
    };
    expect(toSaveCheese(values, true)).toMatchObject({
      ageMonths: 24,
      firstTasting: {
        tastedOn: new Date(2026, 10, 1),
        rating: 4.5,
        price: 89.5,
        notes: null,
        whereBought: null,
      },
    });
  });

  it('never sends a first tasting when editing', () => {
    expect(toSaveCheese({ ...emptyCheeseForm(), name: 'x', rating: 3 }, false).firstTasting).toBeNull();
  });

  it('rejects a blank name and bad numbers', () => {
    const result = cheeseFormSchema.safeParse({
      ...emptyCheeseForm(),
      name: ' ',
      ageMonths: '2.5',
      price: 'abc',
    });
    expect(result.success).toBe(false);
    const fields = result.error?.issues.map((issue) => issue.path[0]);
    expect(fields).toEqual(expect.arrayContaining(['name', 'ageMonths', 'price']));
  });

  it('maps backend field names to form fields', () => {
    expect(toFormField('name')).toBe('name');
    expect(toFormField('firstTasting.rating')).toBe('rating');
    expect(toFormField('types[2]')).toBe('types');
    expect(toFormField('unknown')).toBeUndefined();
  });
});
