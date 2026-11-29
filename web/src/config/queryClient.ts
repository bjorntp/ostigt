import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import type { CheeseFilter } from '../domain/Cheese/CheeseFilter';
import { ClientHelper } from './clients/ClientHelper';

export const queryKeys = {
  me: ['me'] as const,
  cheeses: ['cheeses'] as const,
  cheeseList: (filter: CheeseFilter) => ['cheeses', 'list', filter] as const,
  cheese: (id: string) => ['cheeses', 'detail', id] as const,
};

/** A 401 anywhere means the session expired: clear the user so the app shows the login page. */
function onError(error: unknown) {
  if (ClientHelper.isUnauthorized(error)) {
    queryClient.setQueryData(queryKeys.me, null);
  }
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError }),
  mutationCache: new MutationCache({ onError }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Retrying a 4xx never helps.
      retry: (failureCount, error) => {
        const status = ClientHelper.getStatus(error);
        return (status == null || status >= 500) && failureCount < 2;
      },
    },
  },
});
