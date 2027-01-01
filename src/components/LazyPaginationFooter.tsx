import type { RefObject } from 'react';
import { ChevronDown, Loader2 } from 'lucide-react';

interface LazyPaginationFooterProps {
  visibleCount: number;
  totalCount: number;
  hasMore: boolean;
  remaining: number;
  itemLabel: string;
  onLoadMore: () => void;
  sentinelRef: RefObject<HTMLDivElement | null>;
}

export function LazyPaginationFooter({
  visibleCount,
  totalCount,
  hasMore,
  remaining,
  itemLabel,
  onLoadMore,
  sentinelRef,
}: LazyPaginationFooterProps) {
  if (totalCount === 0) return null;

  return (
    <div className="mt-10 sm:mt-12 flex flex-col items-center gap-3">
      <div ref={sentinelRef} aria-hidden="true" className="h-1 w-full" />

      <p className="text-xs sm:text-sm font-medium text-ink-500">
        Showing <strong className="text-navy-900">{visibleCount}</strong> of{' '}
        <strong className="text-navy-900">{totalCount}</strong> {itemLabel}
      </p>

      {hasMore ? (
        <button
          type="button"
          onClick={onLoadMore}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-navy-900 hover:opacity-92 text-gold-300 text-xs sm:text-sm font-bold shadow-md transition-all hover:-translate-y-0.5 cursor-pointer"
        >
          <Loader2 className="w-3.5 h-3.5 opacity-80" />
          <span>Load More ({remaining} remaining)</span>
          <ChevronDown className="w-4 h-4" />
        </button>
      ) : totalCount > 6 ? (
        <span className="px-3.5 py-1 rounded-full bg-ivory-100 border border-[#E5DFD3] text-[11px] font-semibold text-ink-500">
          You&apos;ve reached the end of the list
        </span>
      ) : null}
    </div>
  );
}
