export type Priority = "high" | "medium" | "low";

export const DEFAULT_PRIORITY: Priority = "medium";

export const PRIORITY_LABELS: Record<Priority, string> = {
  high: "高",
  medium: "中",
  low: "低",
};

const PRIORITY_RANK: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function isPriority(value: unknown): value is Priority {
  return value === "high" || value === "medium" || value === "low";
}

export function normalizePriority(value: unknown): Priority {
  return isPriority(value) ? value : DEFAULT_PRIORITY;
}

// 同一優先度内は作成順を保つ。ストアは作成順に push するので、
// 安定ソート (ES2019 以降) にランクだけを渡せば入力順がそのまま残る。
// createdAt でのタイブレークはしない — seedTodos() が 4 件に同じ値を入れるため。
export function sortByPriority<T extends { priority: Priority }>(todos: T[]): T[] {
  return [...todos].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
}
