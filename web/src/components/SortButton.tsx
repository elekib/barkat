"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { MdArrowDownward, MdArrowUpward, MdUnfoldMore } from "react-icons/md";
import { focus } from "@/components/ui";
import { formatSort, nextSort, sortCookie, type Sort, type SortTable } from "@/lib/budget/sort";

const YEAR = 60 * 60 * 24 * 365;

/**
 * A column heading that sorts its table: ascending, descending, then back to the table's own order.
 * The choice is kept in a cookie for this browser, so it stays when the page reloads or another month opens.
 */
export function SortButton({
  table,
  column,
  label,
  sort,
  align = "l",
}: {
  table: SortTable;
  column: string;
  label: string;
  sort: Sort;
  align?: "l" | "r" | "c";
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const dir = sort?.key === column ? sort.dir : null;
  const next = nextSort(sort, column);
  const Icon = dir === "asc" ? MdArrowUpward : dir === "desc" ? MdArrowDownward : MdUnfoldMore;
  const state = dir === "asc" ? "sorted ascending" : dir === "desc" ? "sorted descending" : "not sorted";
  const action = !next ? "clear the sort" : next.dir === "asc" ? "sort ascending" : "sort descending";

  const click = () => {
    const value = formatSort(next);
    document.cookie = `${sortCookie(table)}=${value}; path=/; max-age=${value ? YEAR : 0}; samesite=lax`;
    start(() => router.refresh());
  };

  return (
    <button
      type="button"
      onClick={click}
      aria-label={`${label}, ${state}. Select to ${action}.`}
      title={`Select to ${action}`}
      className={`group inline-flex max-w-full items-center gap-0.5 rounded uppercase tracking-wider transition hover:text-ink ${
        align === "r" ? "flex-row-reverse" : ""
      } ${dir ? "text-ink" : ""} ${pending ? "opacity-60" : ""} ${focus}`}
    >
      <span className="truncate">{label}</span>
      <Icon aria-hidden className={`h-3.5 w-3.5 shrink-0 ${dir ? "" : "opacity-0 group-hover:opacity-60 group-focus-visible:opacity-60"}`} />
    </button>
  );
}
