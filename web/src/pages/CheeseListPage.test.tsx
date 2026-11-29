import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import type { ICheeseSummaryDTO } from '../dto/Cheese/CheeseSummaryDTO';
import { CheeseListPage } from './CheeseListPage';

const cheeses: ICheeseSummaryDTO[] = [
  {
    id: 'c1',
    name: 'Comté',
    producer: null,
    origin: 'France',
    milk: 'COW',
    types: ['HARD'],
    avgRating: 5,
    latestRating: 5,
    tastingCount: 1,
    lastTastedOn: '2026-11-01',
  },
  {
    id: 'c2',
    name: 'Garrotxa',
    producer: null,
    origin: 'Spain',
    milk: 'GOAT',
    types: ['SEMI_HARD', 'WASHED_RIND'],
    avgRating: 3,
    latestRating: 3,
    tastingCount: 1,
    lastTastedOn: '2026-10-01',
  },
];

/** A tiny fake of the backend: filters by milk and type like the real API does. */
function fakeApi(input: RequestInfo | URL) {
  const url = new URL(input instanceof Request ? input.url : String(input), 'http://localhost');
  const json = (body: unknown) =>
    new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });
  const milk = url.searchParams.get('milk');
  const types = url.searchParams.getAll('type');
  return json(
    cheeses.filter(
      (c) => (!milk || c.milk === milk) && (types.length === 0 || c.types.some((t) => types.includes(t))),
    ),
  );
}

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <CheeseListPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('CheeseListPage', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockImplementation(async (input) => fakeApi(input));
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it('lists cheeses with their rating and the total count', async () => {
    renderPage();

    const table = await screen.findByRole('table');
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows.map((row) => within(row).getByRole('link').textContent)).toEqual(['Comté', 'Garrotxa']);
    expect(within(rows[0]!).getByRole('img', { name: 'Betyg 5 av 5' })).toBeInTheDocument();
    expect(screen.getByText('2 av 2 ostar')).toBeInTheDocument();
  });

  it('filters by milk through the API', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByRole('table');

    const milkFilter = screen.getByRole('group', { name: 'Filtrera på mjölk' });
    await user.click(within(milkFilter).getByRole('button', { name: 'Get' }));

    expect(await screen.findByText('1 av 2 ostar')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Comté' })).not.toBeInTheDocument();
    expect(within(milkFilter).getByRole('button', { name: 'Get' })).toHaveAttribute('aria-pressed', 'true');
    const urls = fetchMock.mock.calls.map(([input]) =>
      input instanceof Request ? input.url : String(input),
    );
    expect(urls.some((url) => url.includes('milk=GOAT'))).toBe(true);
  });

  it('filters by any of the chosen cheese types', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByRole('table');

    const typeFilter = screen.getByRole('group', { name: 'Filtrera på typ' });
    await user.click(within(typeFilter).getByRole('button', { name: 'Kittost' }));
    expect(await screen.findByText('1 av 2 ostar')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Garrotxa' })).toBeInTheDocument();

    await user.click(within(typeFilter).getByRole('button', { name: 'Hårdost' }));
    expect(await screen.findByText('2 av 2 ostar')).toBeInTheDocument();
  });

  it('shows an empty state for a new journal', async () => {
    fetchMock.mockImplementation(
      async () => new Response('[]', { headers: { 'Content-Type': 'application/json' } }),
    );
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Din ostdagbok är tom' })).toBeInTheDocument();
  });
});
