import { describe, expect, it } from "vitest";
import { formatSort, nextSort, parseSort, sortRows } from "@/lib/budget/sort";

type R = { name: string; amount: number | null };
const rows: R[] = [
  { name: "rent", amount: 1200 },
  { name: "Item 10", amount: null },
  { name: "item 2", amount: 50 },
  { name: "", amount: 50 },
  { name: "Car", amount: 300 },
];
const getters = { name: (r: R) => r.name, amount: (r: R) => r.amount };
const names = (rs: R[]) => rs.map((r) => r.name);

describe("sortRows", () => {
  it("keeps the table's order with no sort", () => {
    expect(sortRows(rows, null, getters)).toEqual(rows);
    expect(sortRows(rows, { key: "nope", dir: "asc" }, getters)).toEqual(rows);
  });

  it("sorts text ignoring case, numbers inside text by value, and blanks last", () => {
    expect(names(sortRows(rows, { key: "name", dir: "asc" }, getters))).toEqual(["Car", "item 2", "Item 10", "rent", ""]);
    expect(names(sortRows(rows, { key: "name", dir: "desc" }, getters))).toEqual(["rent", "Item 10", "item 2", "Car", ""]);
  });

  it("sorts numbers by value, keeps ties in order, and puts blanks last both ways", () => {
    expect(names(sortRows(rows, { key: "amount", dir: "asc" }, getters))).toEqual(["item 2", "", "Car", "rent", "Item 10"]);
    expect(names(sortRows(rows, { key: "amount", dir: "desc" }, getters))).toEqual(["rent", "Car", "item 2", "", "Item 10"]);
  });

  it("does not change the rows it was given", () => {
    const copy = [...rows];
    sortRows(rows, { key: "amount", dir: "desc" }, getters);
    expect(rows).toEqual(copy);
  });
});

describe("sort state", () => {
  it("cycles ascending, descending, off, and starts over on a new column", () => {
    const a = nextSort(null, "amount");
    expect(a).toEqual({ key: "amount", dir: "asc" });
    const b = nextSort(a, "amount");
    expect(b).toEqual({ key: "amount", dir: "desc" });
    expect(nextSort(b, "amount")).toBeNull();
    expect(nextSort(b, "name")).toEqual({ key: "name", dir: "asc" });
  });

  it("reads back what it stores, and ignores anything else", () => {
    const keys = ["name", "amount"];
    expect(parseSort(formatSort({ key: "amount", dir: "desc" }), keys)).toEqual({ key: "amount", dir: "desc" });
    expect(parseSort(undefined, keys)).toBeNull();
    expect(parseSort("", keys)).toBeNull();
    expect(parseSort("amount", keys)).toBeNull();
    expect(parseSort("amount.sideways", keys)).toBeNull();
    expect(parseSort("drop table.asc", keys)).toBeNull();
    expect(parseSort(".asc", keys)).toBeNull();
  });
});
