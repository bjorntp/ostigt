import { CheeseDetailDTO } from './CheeseDetailDTO';
import { CheeseRequestDTO } from './CheeseRequestDTO';
import { CheeseSummaryDTO } from './CheeseSummaryDTO';

describe('cheese DTO mapping', () => {
  it('maps a detail DTO to a Cheese with dates', () => {
    const cheese = CheeseDetailDTO.toCheese({
      id: 'c1',
      name: 'Comté',
      producer: null,
      origin: 'France',
      milk: 'COW',
      ageMonths: 24,
      wouldBuyAgain: true,
      types: ['HARD'],
      avgRating: 4.5,
      tastings: [
        { id: 't1', tastedOn: '2026-11-01', rating: 4.5, notes: null, price: 89.5, whereBought: null },
      ],
      createdAt: '2026-11-01T10:00:00Z',
      updatedAt: '2026-11-02T10:00:00Z',
    });

    expect(cheese.tastings[0]?.tastedOn).toEqual(new Date(2026, 10, 1));
    expect(cheese.createdAt.toISOString()).toBe('2026-11-01T10:00:00.000Z');
    expect(cheese).not.toHaveProperty('tastings.0.cheeseId');
  });

  it('maps a missing last tasting date to null', () => {
    const summary = CheeseSummaryDTO.toCheeseSummary({
      id: 'c1',
      name: 'Brie',
      producer: null,
      origin: null,
      milk: null,
      types: [],
      avgRating: null,
      latestRating: null,
      tastingCount: 0,
      lastTastedOn: null,
    });
    expect(summary.lastTastedOn).toBeNull();
  });

  it('serializes SaveCheese with an ISO date and null for empty fields', () => {
    const dto = CheeseRequestDTO.from({
      name: 'Comté',
      producer: null,
      origin: null,
      milk: 'COW',
      ageMonths: null,
      wouldBuyAgain: null,
      types: ['HARD'],
      firstTasting: {
        tastedOn: new Date(2026, 10, 1),
        rating: 4,
        notes: null,
        price: null,
        whereBought: null,
      },
    });

    expect(dto.firstTasting).toEqual({
      tastedOn: '2026-11-01',
      rating: 4,
      notes: null,
      price: null,
      whereBought: null,
    });
    expect(JSON.parse(JSON.stringify(dto))).toHaveProperty('producer', null);
  });
});
