"use client";

import { useMemo, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/admin/icons";

/** Slices an already-fetched array into pages; resets to page 1 whenever `resetKey` changes (e.g. filters). */
export function usePagination<T>(items: T[], pageSize: number, resetKey?: string) {
  const [page, setPage] = useState(1);
  const [lastResetKey, setLastResetKey] = useState(resetKey);

  if (resetKey !== lastResetKey) {
    setLastResetKey(resetKey);
    if (page !== 1) setPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const pageItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, safePage, pageSize]);

  const rangeStart = items.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const rangeEnd = Math.min(safePage * pageSize, items.length);

  return { page: safePage, setPage, totalPages, pageItems, rangeStart, rangeEnd, total: items.length };
}

function getPageWindow(current: number, total: number): (number | "…")[] {
  const delta = 1;
  const range: (number | "…")[] = [];
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) {
      range.push(i);
    } else if (range[range.length - 1] !== "…") {
      range.push("…");
    }
  }
  return range;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  rangeStart,
  rangeEnd,
  total,
  itemLabel = "items",
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  rangeStart: number;
  rangeEnd: number;
  total: number;
  itemLabel?: string;
}) {
  if (totalPages <= 1) return null;

  const pages = getPageWindow(page, totalPages);

  return (
    <div className="flex items-center justify-between gap-4 flex-wrap pt-3 mt-1 border-t border-[#F0F1F3]">
      <p className="text-[#6B7280] text-xs">
        Showing <span className="font-semibold text-[#374151]">{rangeStart}–{rangeEnd}</span> of{" "}
        <span className="font-semibold text-[#374151]">{total}</span> {itemLabel}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          aria-label="Previous page"
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#374151] border border-[#DCE0E8] hover:border-[#0066FF] hover:text-[#0066FF] disabled:opacity-40 disabled:hover:border-[#DCE0E8] disabled:hover:text-[#374151] disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
        >
          <ChevronLeftIcon className="w-4 h-4" />
        </button>
        {pages.map((p, i) =>
          p === "…" ? (
            <span key={`gap-${i}`} className="w-8 h-8 flex items-center justify-center text-[#9CA3AF] text-sm">
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              aria-current={p === page ? "page" : undefined}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors cursor-pointer shrink-0 ${
                p === page ? "bg-[#0066FF] text-white" : "text-[#374151] hover:bg-[#F7F9FC]"
              }`}
            >
              {p}
            </button>
          )
        )}
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          aria-label="Next page"
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#374151] border border-[#DCE0E8] hover:border-[#0066FF] hover:text-[#0066FF] disabled:opacity-40 disabled:hover:border-[#DCE0E8] disabled:hover:text-[#374151] disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
        >
          <ChevronRightIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
