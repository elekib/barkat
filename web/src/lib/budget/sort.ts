/**
 * Sorting a table by one of its columns. Pure, so the screens and the tests share it.
 *
 * A column is sorted ascending on the first click, descending on the second, and back to the table's own
 * order on the third. Blank values (null, empty text) always go last, whichever way the column is sorted,
 * so the rows that are filled in stay at the top. Rows that tie keep their own order.
 */

export type SortDir = "asc" | "desc";
export type Sort = { key: string; dir: SortDir } | null;
export type SortValue = string | number | null | undefined;
export type Getters<T> = Record<string, (row: T) => SortValue>;

/** The tables that can be sorted. Each keeps its own sort in a cookie named `sort-<table>`. */
export const SORT_TABLES = ["accounts", "bills", "oneoffs", "income", "year"] as const;
export type SortTable = (typeof SORT_TABLES)[number];

export const sortCookie = (table: SortTable) => `sort-${table}`;

/** Read a stored sort ("key.asc" or "key.desc"). Anything else, or a key the table does not have, means no sort. */
export function parseSort(raw: string | undefined, keys: readonly string[]): Sort {
  if (!raw) return null;
  const dot = raw.lastIndexOf(".");
  const key = raw.slice(0, dot);
  const dir = raw.slice(dot + 1);
  if (dot <= 0 || !keys.includes(key) || (dir !== "asc" && dir !== "desc")) return null;
  return { key, dir };
}

export function formatSort(sort: Sort): string {
  return sort ? `${sort.key}.${sort.dir}` : "";
}

/** What a click on a column's heading does: ascending, then descending, then off. */
export function nextSort(current: Sort, key: string): Sort {
  if (current?.key !== key) return { key, dir: "asc" };
  return current.dir === "asc" ? { key, dir: "desc" } : null;
}

const blank = (v: SortValue) => v === null || v === undefined || (typeof v === "string" && v.trim() === "");

/** Text compares like a person reads it: case ignored, "Item 2" before "Item 10". */
const collator = new Intl.Collator(undefined, { sensitivity: "base", numeric: true });

export function compareValues(a: SortValue, b: SortValue): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return collator.compare(String(a), String(b));
}

/** The rows in the order `sort` asks for. A new array; the input is left as it is. */
export function sortRows<T>(rows: readonly T[], sort: Sort, getters: Getters<T>): T[] {
  const get = sort ? getters[sort.key] : undefined;
  if (!sort || !get) return [...rows];
  const sign = sort.dir === "asc" ? 1 : -1;
  return rows
    .map((row, i) => ({ row, i, v: get(row) }))
    .sort((x, y) => {
      const bx = blank(x.v);
      const by = blank(y.v);
      if (bx || by) return bx === by ? x.i - y.i : bx ? 1 : -1;
      return sign * compareValues(x.v, y.v) || x.i - y.i;
    })
    .map((x) => x.row);
}
