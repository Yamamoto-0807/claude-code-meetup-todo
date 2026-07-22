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

// SPEC §7: high → medium → low、同一優先度内は作成順。
// 安定ソート (ES2019 以降) にランクだけを渡し、同順位は入力順のまま残す。
// つまり「入力配列が作成順であること」が前提 — ストアは作成順に push するので成立する。
// createdAt は seedTodos() が全件に同じ値を入れるため、順序の根拠には使えない。
export function sortByPriority<T extends { priority: Priority }>(todos: T[]): T[] {
  return [...todos].sort(
    (a, b) => PRIORITY_RANK[normalizePriority(a.priority)] - PRIORITY_RANK[normalizePriority(b.priority)]
  );
}
