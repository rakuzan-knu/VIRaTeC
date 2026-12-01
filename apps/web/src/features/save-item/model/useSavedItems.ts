import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { SavedItemDto, SavedItemRequestDto } from '@viratec/contracts';
import { useIsAuthenticated, useSessionStore } from '@/entities/session';
import {
  clearSavedItemsRequest,
  fetchSavedItems,
  removeSavedItemRequest,
  saveItemRequest,
} from '../api/savedItems';

const savedKeys = {
  all: ['saved-items'] as const,
  list: (userId: string | null) => [...savedKeys.all, userId ?? 'anonymous'] as const,
};

const isSameItem = (item: SavedItemDto, target: SavedItemRequestDto) =>
  item.kind === target.kind && item.refId === target.refId;

export function useSavedItems() {
  const isAuthenticated = useIsAuthenticated();
  const userId = useSessionStore((state) => state.user?.id ?? null);

  return useQuery({
    queryKey: savedKeys.list(userId),
    queryFn: fetchSavedItems,
    enabled: isAuthenticated && userId !== null,
    staleTime: 60_000,
  });
}

interface ToggleVariables {
  item: SavedItemRequestDto;
  save: boolean;
}

const TOGGLE_SAVED_MUTATION_KEY = ['saved-items', 'toggle'] as const;

export function useToggleSaved() {
  const queryClient = useQueryClient();
  const userId = useSessionStore((state) => state.user?.id ?? null);
  const key = savedKeys.list(userId);

  return useMutation({
    mutationKey: TOGGLE_SAVED_MUTATION_KEY,
    mutationFn: ({ item, save }: ToggleVariables) =>
      save ? saveItemRequest(item) : removeSavedItemRequest(item),
    onMutate: async ({ item, save }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<SavedItemDto[]>(key);
      const previousItem = previous?.find((saved) => isSameItem(saved, item));
      queryClient.setQueryData<SavedItemDto[]>(key, (items = []) => {
        const filtered = items.filter((saved) => !isSameItem(saved, item));
        return save
          ? [{ ...item, createdAt: new Date().toISOString(), project: null }, ...filtered]
          : filtered;
      });
      return { previousItem, mutationUserId: userId, mutationKey: key };
    },
    onError: (_error, { item, save }, context) => {
      if (!context) return;
      if ((useSessionStore.getState().user?.id ?? null) !== context.mutationUserId) return;
      queryClient.setQueryData<SavedItemDto[]>(context.mutationKey, (items = []) => {
        const filtered = items.filter((saved) => !isSameItem(saved, item));
        if (save) {
          return context.previousItem ? [context.previousItem, ...filtered] : filtered;
        }
        return context.previousItem ? [context.previousItem, ...filtered] : items;
      });
    },
    onSuccess: (items, _variables, context) => {
      if (!context) return;
      if ((useSessionStore.getState().user?.id ?? null) !== context.mutationUserId) return;
      if (queryClient.isMutating({ mutationKey: TOGGLE_SAVED_MUTATION_KEY }) <= 1) {
        queryClient.setQueryData(context.mutationKey, items);
      }
    },
    onSettled: (_data, _error, _variables, context) => {
      if (!context) return;
      if ((useSessionStore.getState().user?.id ?? null) !== context.mutationUserId) return;
      if (queryClient.isMutating({ mutationKey: TOGGLE_SAVED_MUTATION_KEY }) <= 1) {
        void queryClient.invalidateQueries({ queryKey: context.mutationKey });
      }
    },
  });
}

export function useClearSaved() {
  const queryClient = useQueryClient();
  const userId = useSessionStore((state) => state.user?.id ?? null);

  return useMutation({
    mutationFn: clearSavedItemsRequest,
    onSuccess: (items) => queryClient.setQueryData(savedKeys.list(userId), items),
  });
}

export const isItemSaved = (items: SavedItemDto[] | undefined, item: SavedItemRequestDto) =>
  Boolean(items?.some((saved) => isSameItem(saved, item)));
