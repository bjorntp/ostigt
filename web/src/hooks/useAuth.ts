import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ostigtClient } from '../config/clients/OstigtClient';
import { queryKeys } from '../config/queryClient';
import type { User } from '../domain/User/User';
import { MeResponseDTO } from '../dto/Auth/MeResponseDTO';

/** The logged-in user, or null when not logged in. */
export function useMe() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: async (): Promise<User | null> => {
      const dto = await ostigtClient.getMe();
      return dto && MeResponseDTO.toUser(dto);
    },
    staleTime: Infinity,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ username, password }: { username: string; password: string }) =>
      ostigtClient.login(username, password),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.me }),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => ostigtClient.logout(),
    onSettled: () => {
      queryClient.clear();
      queryClient.setQueryData(queryKeys.me, null);
    },
  });
}
