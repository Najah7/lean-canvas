import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { toFailure } from "@/features/canvas/api/failure";
import { i18n as canvasI18n } from "@/features/canvas/i18n";
import { toListed, type SortKey } from "@/features/canvas/models/canvasList";
import { getCanvases, getGetCanvasesQueryKey } from "@/generated/orval/endpoints/canvas/canvas";

export function useListCanvases({ search, sort }: { search: string; sort: SortKey }) {
  const { data, dataUpdatedAt, error, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useInfiniteQuery({
      // Starts with the key of the list, so that refreshing the list reaches every search and order.
      queryKey: [...getGetCanvasesQueryKey(), { sort, search }],
      queryFn: ({ pageParam, signal }) => getCanvases({ sort, q: search, pageToken: pageParam }, { signal }),
      initialPageParam: undefined as string | undefined,
      getNextPageParam: (page) => page.data.nextPageToken,
      // Keeps the list on screen while a search runs, but not across orders: the rows would be read as the new one.
      placeholderData: (previous, previousQuery) => {
        const { sort: previousSort } = (previousQuery?.queryKey.at(-1) ?? {}) as { sort?: SortKey };
        return previousSort === sort ? keepPreviousData(previous) : undefined;
      },
      retry: false,
    });

  return {
    /** Null while loading, and when it could not be read. */
    canvases:
      data?.pages.flatMap((page) =>
        page.data.canvases.map((canvas) => toListed(canvas, canvasI18n("ja", "untitled"))),
      ) ?? null,
    /** When the list was read, which is null on the server. */
    now: data ? new Date(dataUpdatedAt) : null,
    failure: error ? toFailure(error) : null,
    /** True while what is listed still answers the previous search. */
    stale: isPlaceholderData,
    nextPage: {
      available: hasNextPage,
      loading: isFetchingNextPage,
      load: () => void fetchNextPage(),
    },
  };
}
