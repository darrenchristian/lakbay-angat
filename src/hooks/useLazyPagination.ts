import { useCallback, useEffect, useRef, useState } from 'react';

export interface LazyPaginationOptions {
  /** Number of items to show initially and append per scroll batch. */
  pageSize?: number;
  /** Reset key (e.g. JSON/string of active search + filters) to collapse back to pageSize. */
  resetKey?: string;
}

export function useLazyPagination<T>(
  items: T[],
  { pageSize = 9, resetKey = '' }: LazyPaginationOptions = {}
) {
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setVisibleCount(pageSize);
  }, [pageSize, resetKey]);

  const hasMore = visibleCount < items.length;
  const remaining = Math.max(0, items.length - visibleCount);

  const loadMore = useCallback(() => {
    setVisibleCount((prev) => Math.min(items.length, prev + pageSize));
  }, [items.length, pageSize]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((prev) => Math.min(items.length, prev + pageSize));
        }
      },
      { rootMargin: '260px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, items.length, pageSize, visibleCount]);

  return {
    visibleItems: items.slice(0, visibleCount),
    visibleCount: Math.min(visibleCount, items.length),
    totalCount: items.length,
    hasMore,
    remaining,
    loadMore,
    sentinelRef,
  };
}
