import { EMPTY_CHEESE_FILTER } from '../../domain/Cheese/CheeseFilter';
import { ClientHelper } from './ClientHelper';
import { ostigtClient } from './OstigtClient';

function json(body: unknown, status = 200, contentType = 'application/json') {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': contentType } });
}

/** Axios (fetch adapter) passes a Request or a URL string; normalise to the request URL and headers. */
function call(index: number) {
  const [input, init] = fetchMock.mock.calls[index]!;
  const request = input instanceof Request ? input : new Request(String(input), init);
  return { url: new URL(request.url), method: request.method, headers: request.headers, request };
}

const fetchMock = vi.fn<typeof fetch>();

describe('OstigtClient', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    document.cookie = 'XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it('sends filters as repeated query params', async () => {
    fetchMock.mockResolvedValueOnce(json([]));

    await ostigtClient.getCheeses({ ...EMPTY_CHEESE_FILTER, milk: 'GOAT', types: ['BLUE', 'BLOOMY_RIND'] });

    const { url, request } = call(0);
    expect(url.pathname).toBe('/api/cheeses');
    expect(url.searchParams.get('milk')).toBe('GOAT');
    expect(url.searchParams.getAll('type')).toEqual(['BLUE', 'BLOOMY_RIND']);
    expect(url.searchParams.has('q')).toBe(false);
    expect(request.credentials).toBe('include');
  });

  it('fetches a CSRF cookie before the first write and sends it as a header', async () => {
    fetchMock.mockImplementationOnce(async () => {
      document.cookie = 'XSRF-TOKEN=abc123';
      return new Response(null, { status: 200 });
    });
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

    await ostigtClient.deleteCheese('c1');

    expect(call(0).url.pathname).toBe('/api/auth/csrf');
    const { url, method, headers } = call(1);
    expect([method, url.pathname]).toEqual(['DELETE', '/api/cheeses/c1']);
    expect(headers.get('X-XSRF-TOKEN')).toBe('abc123');
  });

  it('returns null from getMe when not logged in', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }));
    await expect(ostigtClient.getMe()).resolves.toBeNull();
  });

  it('exposes problem details on validation errors', async () => {
    document.cookie = 'XSRF-TOKEN=abc123';
    fetchMock.mockResolvedValueOnce(
      json(
        { status: 400, detail: 'Validation failed', errors: { name: 'must not be blank' } },
        400,
        'application/problem+json',
      ),
    );

    const error = await ostigtClient.createCheese({} as never).catch((e: unknown) => e);

    expect(ClientHelper.isValidationError(error)).toBe(true);
    expect(ClientHelper.getFieldErrors(error)).toEqual({ name: 'must not be blank' });
    expect(ClientHelper.getErrorMessage(error)).toBe('Några uppgifter är felaktiga. Kontrollera fälten.');
  });
});
