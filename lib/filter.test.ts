import { describe, it, expect } from "vitest";
import { filterTodos } from "./filter";

const todos = [
  { id: "a", completed: false },
  { id: "b", completed: true },
  { id: "c", completed: false },
];

describe("filterTodos", () => {
  // SPEC §5: 「すべて」は全タスクを表示する
  it("returns every todo for the all filter", () => {
    expect(filterTodos(todos, "all").map((t) => t.id)).toEqual(["a", "b", "c"]);
  });

  // SPEC §5: 「未完了」は completed が false のタスクのみ
  it("returns only incomplete todos for the active filter", () => {
    expect(filterTodos(todos, "active").map((t) => t.id)).toEqual(["a", "c"]);
  });

  // SPEC §5: 「完了済み」は completed が true のタスクのみ
  it("returns only completed todos for the done filter", () => {
    expect(filterTodos(todos, "done").map((t) => t.id)).toEqual(["b"]);
  });

  it("keeps the original order", () => {
    const all = filterTodos(todos, "all");
    expect(all.map((t) => t.id)).toEqual(todos.map((t) => t.id));
  });

  it("returns an empty array when nothing matches", () => {
    expect(filterTodos([{ id: "a", completed: false }], "done")).toEqual([]);
  });

  it("does not mutate the input array", () => {
    const input = [...todos];
    filterTodos(input, "active");
    expect(input.map((t) => t.id)).toEqual(["a", "b", "c"]);
  });
});
