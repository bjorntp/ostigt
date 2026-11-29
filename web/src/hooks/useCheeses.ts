import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ostigtClient } from '../config/clients/OstigtClient';
import { queryKeys } from '../config/queryClient';
import type { CheeseFilter } from '../domain/Cheese/CheeseFilter';
import type { SaveCheese } from '../domain/Cheese/SaveCheese';
import type { SaveTasting } from '../domain/Tasting/SaveTasting';
import { CheeseDetailDTO } from '../dto/Cheese/CheeseDetailDTO';
import { CheeseRequestDTO } from '../dto/Cheese/CheeseRequestDTO';
import { CheeseSummaryDTO } from '../dto/Cheese/CheeseSummaryDTO';
import { TastingRequestDTO } from '../dto/Tasting/TastingRequestDTO';
import { TastingResponseDTO } from '../dto/Tasting/TastingResponseDTO';

// These hooks are the use-case layer: they call the client and map DTOs to and from domain objects.

export function useCheeseList(filter: CheeseFilter) {
  return useQuery({
    queryKey: queryKeys.cheeseList(filter),
    queryFn: async () => (await ostigtClient.getCheeses(filter)).map(CheeseSummaryDTO.toCheeseSummary),
    placeholderData: keepPreviousData,
  });
}

export function useCheese(id: string) {
  return useQuery({
    queryKey: queryKeys.cheese(id),
    queryFn: async () => CheeseDetailDTO.toCheese(await ostigtClient.getCheese(id)),
  });
}

/** Any change to a cheese or tasting can affect both lists and details. */
function useInvalidateCheeses() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.cheeses });
}

export function useCreateCheese() {
  const invalidate = useInvalidateCheeses();
  return useMutation({
    mutationFn: async (save: SaveCheese) =>
      CheeseDetailDTO.toCheese(await ostigtClient.createCheese(CheeseRequestDTO.from(save))),
    onSuccess: invalidate,
  });
}

export function useUpdateCheese(id: string) {
  const invalidate = useInvalidateCheeses();
  return useMutation({
    mutationFn: async (save: SaveCheese) =>
      CheeseDetailDTO.toCheese(await ostigtClient.updateCheese(id, CheeseRequestDTO.from(save))),
    onSuccess: invalidate,
  });
}

export function useDeleteCheese() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateCheeses();
  return useMutation({
    mutationFn: (id: string) => ostigtClient.deleteCheese(id),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.cheese(id) });
      return invalidate();
    },
  });
}

export function useAddTasting(cheeseId: string) {
  const invalidate = useInvalidateCheeses();
  return useMutation({
    mutationFn: async (save: SaveTasting) =>
      TastingResponseDTO.toTasting(await ostigtClient.addTasting(cheeseId, TastingRequestDTO.from(save))),
    onSuccess: invalidate,
  });
}

export function useUpdateTasting() {
  const invalidate = useInvalidateCheeses();
  return useMutation({
    mutationFn: async ({ id, save }: { id: string; save: SaveTasting }) =>
      TastingResponseDTO.toTasting(await ostigtClient.updateTasting(id, TastingRequestDTO.from(save))),
    onSuccess: invalidate,
  });
}

export function useDeleteTasting() {
  const invalidate = useInvalidateCheeses();
  return useMutation({ mutationFn: (id: string) => ostigtClient.deleteTasting(id), onSuccess: invalidate });
}
