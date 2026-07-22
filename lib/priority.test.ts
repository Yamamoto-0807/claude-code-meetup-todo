import { describe, it, expect } from "vitest";
import { isPriority, normalizePriority, sortByPriority, type Priority } from "./priority";

// SPEC §7: 各タスクに優先度 high / medium / low を持たせる
describe("isPriority", () => {
  it("returns true for the three valid priorities", () => {
    expect(isPriority("high")).toBe(true);
    expect(isPriority("medium")).toBe(true);
    expect(isPriority("low")).toBe(true);
  });

  it("returns false for an unknown string", () => {
    expect(isPriority("urgent")).toBe(false);
  });

  it("returns false for a differently cased value", () => {
    expect(isPriority("High")).toBe(false);
  });

  it("returns false for null and undefined", () => {
    expect(isPriority(null)).toBe(false);
    expect(isPriority(undefined)).toBe(false);
  });
});

// SPEC §7: 未指定の場合は medium とする
describe("normalizePriority", () => {
  it("keeps a valid priority as is", () => {
    expect(normalizePriority("high")).toBe("high");
    expect(normalizePriority("medium")).toBe("medium");
    expect(normalizePriority("low")).toBe("low");
  });

  it("falls back to medium when the value is missing", () => {
    expect(normalizePriority(undefined)).toBe("medium");
  });

  it("falls back to medium when the value is invalid", () => {
    expect(normalizePriority("urgent")).toBe("medium");
    expect(normalizePriority(1)).toBe("medium");
  });
});

// SPEC §7: 「優先度順」は high → medium → low、同一優先度内は作成順
describe("sortByPriority", () => {
  const item = (id: string, priority: Priority) => ({ id, priority });

  it("orders high, then medium, then low", () => {
    const sorted = sortByPriority([
      item("a", "low"),
      item("b", "high"),
      item("c", "medium"),
    ]);
    expect(sorted.map((t) => t.id)).toEqual(["b", "c", "a"]);
  });

  it("keeps creation order within the same priority", () => {
    const sorted = sortByPriority([
      item("a", "medium"),
      item("b", "high"),
      item("c", "medium"),
      item("d", "high"),
      item("e", "medium"),
    ]);
    expect(sorted.map((t) => t.id)).toEqual(["b", "d", "a", "c", "e"]);
  });

  it("returns an empty array unchanged", () => {
    expect(sortByPriority([])).toEqual([]);
  });

  it("does not mutate the input array", () => {
    const input = [item("a", "low"), item("b", "high")];
    sortByPriority(input);
    expect(input.map((t) => t.id)).toEqual(["a", "b"]);
  });
});
