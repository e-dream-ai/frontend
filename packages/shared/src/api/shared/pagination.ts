import { useInfiniteQuery } from "@tanstack/react-query";
import type {
  DefaultError,
  InfiniteData,
  QueryKey,
  UseInfiniteQueryOptions,
  UseInfiniteQueryResult,
} from "@tanstack/react-query";

type PageCounter<TPage> = (page: TPage) => number;

type PagedInfiniteQueryOptions<TPage, TError, TData> = Omit<
  UseInfiniteQueryOptions<TPage, TError, TData, QueryKey, number>,
  "initialPageParam"
>;

export const usePagedInfiniteQuery = <
  TPage,
  TError = DefaultError,
  TData = InfiniteData<TPage, number>,
>(
  options: PagedInfiniteQueryOptions<TPage, TError, TData>,
): UseInfiniteQueryResult<TData, TError> =>
  useInfiniteQuery({ ...options, initialPageParam: 0 });

export const nextPageByCount =
  <TPage>(
    countItems: PageCounter<TPage>,
    countTotal: PageCounter<TPage>,
    { stopOnEmptyPage = false } = {},
  ) =>
  (lastPage: TPage, allPages: TPage[]): number | undefined => {
    if (stopOnEmptyPage && !countItems(lastPage)) return undefined;
    const loaded = allPages.reduce((sum, page) => sum + countItems(page), 0);
    return loaded < countTotal(lastPage) ? allPages.length : undefined;
  };
