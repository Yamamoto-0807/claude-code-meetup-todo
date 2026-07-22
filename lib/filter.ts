export type Filter = "all" | "active" | "done";

export const FILTER_LABELS: { key: Filter; label: string }[] = [
  { key: "all", label: "すべて" },
  { key: "active", label: "未完了" },
  { key: "done", label: "完了済み" },
];

// SPEC §5: すべて = 全件 / 未完了 = completed false のみ / 完了済み = completed true のみ。
export function filterTodos<T extends { completed: boolean }>(
  todos: T[],
  filter: Filter
): T[] {
  if (filter === "active") return todos.filter((t) => !t.completed);
  if (filter === "done") return todos.filter((t) => t.completed);
  return [...todos];
}
