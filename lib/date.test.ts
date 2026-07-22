import { describe, it, expect } from "vitest";
import { isOverdue, formatDue, isValidDateStr, shouldShowOverdue } from "./date";

describe("isOverdue", () => {
  // SPEC §6: 期限日のないタスクは期限切れにならない
  it("returns false when there is no due date", () => {
    expect(isOverdue(null, "2026-07-01")).toBe(false);
  });

  // SPEC §6: 「期限切れ」となるのは期限日を過ぎた日以降
  it("returns true when the due date is in the past", () => {
    expect(isOverdue("2026-06-30", "2026-07-01")).toBe(true);
  });

  // SPEC §6: 期限日当日はまだ期限内であり、「期限切れ」として扱わない
  it("returns false when the due date is today (still within the deadline)", () => {
    expect(isOverdue("2026-07-01", "2026-07-01")).toBe(false);
  });

  // SPEC §6: 「期限切れ」となるのは期限日の翌日以降 — 当日との境界
  it("returns true on the day after the due date", () => {
    expect(isOverdue("2026-07-01", "2026-07-02")).toBe(true);
  });

  it("returns false when the due date is in the future", () => {
    expect(isOverdue("2026-07-02", "2026-07-01")).toBe(false);
  });
});

// SPEC §6: 期限切れ表示の対象は未完了タスクのみ。完了済みタスクには表示しない。
describe("shouldShowOverdue", () => {
  const overdue = { completed: false, dueDate: "2026-06-30" };

  it("shows the badge for an incomplete, past-due todo", () => {
    expect(shouldShowOverdue(overdue, "2026-07-01")).toBe(true);
  });

  it("hides the badge for a completed todo even when past due", () => {
    expect(shouldShowOverdue({ ...overdue, completed: true }, "2026-07-01")).toBe(false);
  });

  it("hides the badge on the due date itself", () => {
    expect(shouldShowOverdue({ completed: false, dueDate: "2026-07-01" }, "2026-07-01")).toBe(false);
  });

  it("hides the badge when there is no due date", () => {
    expect(shouldShowOverdue({ completed: false, dueDate: null }, "2026-07-01")).toBe(false);
  });

  it("hides the badge for a completed todo with no due date", () => {
    expect(shouldShowOverdue({ completed: true, dueDate: null }, "2026-07-01")).toBe(false);
  });
});

describe("formatDue", () => {
  it("formats a due date with slashes", () => {
    expect(formatDue("2026-07-01")).toBe("2026/07/01");
  });

  it("returns a placeholder when there is no due date", () => {
    expect(formatDue(null)).toBe("期限なし");
  });
});

describe("isValidDateStr", () => {
  it("accepts a well-formed date", () => {
    expect(isValidDateStr("2026-07-01")).toBe(true);
  });

  it("accepts the last day of a leap February", () => {
    expect(isValidDateStr("2024-02-29")).toBe(true);
  });

  it("rejects February 29 in a non-leap year", () => {
    expect(isValidDateStr("2026-02-29")).toBe(false);
  });

  it("rejects an out-of-range month or day", () => {
    expect(isValidDateStr("2026-13-01")).toBe(false);
    expect(isValidDateStr("2026-07-32")).toBe(false);
    expect(isValidDateStr("2026-00-10")).toBe(false);
    expect(isValidDateStr("2026-07-00")).toBe(false);
  });

  it("rejects a wrong shape", () => {
    expect(isValidDateStr("2026/07/01")).toBe(false);
    expect(isValidDateStr("2026-7-1")).toBe(false);
    expect(isValidDateStr("9999")).toBe(false);
    expect(isValidDateStr("abc")).toBe(false);
    expect(isValidDateStr("")).toBe(false);
  });
});
