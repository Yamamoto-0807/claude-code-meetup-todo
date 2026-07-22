import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { promises as fs } from "fs";
import os from "os";
import path from "path";
import { addTodo, deleteTodo, listTodos, toggleTodo } from "./store";

// store は MEETUP_TODO_DATA_DIR があればそこを保存先にする。
// 実行のたびに使い捨てディレクトリへ向け、開発用の data/todos.json を壊さない。
let tmpDir: string;

beforeEach(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "meetup-todo-test-"));
  process.env.MEETUP_TODO_DATA_DIR = tmpDir;
});

afterEach(async () => {
  delete process.env.MEETUP_TODO_DATA_DIR;
  await fs.rm(tmpDir, { recursive: true, force: true });
});

const writeTodos = (todos: unknown) =>
  fs.writeFile(path.join(tmpDir, "todos.json"), JSON.stringify(todos), "utf-8");

describe("listTodos", () => {
  it("seeds sample todos when no file exists", async () => {
    const todos = await listTodos();
    expect(todos).toHaveLength(4);
    expect(todos.every((t) => typeof t.priority === "string")).toBe(true);
  });

  // SPEC §1: 作成順(古い順)。addTodo が push するので保存順がそのまま並び順になる。
  it("keeps todos in creation order", async () => {
    await writeTodos([]);
    await addTodo("1 番目", null, "low");
    await addTodo("2 番目", null, "high");
    const todos = await listTodos();
    expect(todos.map((t) => t.title)).toEqual(["1 番目", "2 番目"]);
  });

  // SPEC §7: 未指定の場合は medium とする (priority を持たない既存データの読み込み)
  it("defaults a missing priority to medium", async () => {
    await writeTodos([
      { id: "x", title: "旧データ", dueDate: null, completed: false, createdAt: "2026-01-01T00:00:00.000Z" },
    ]);
    const todos = await listTodos();
    expect(todos[0].priority).toBe("medium");
  });

  it("reseeds when the file holds malformed elements", async () => {
    await writeTodos([1, "x"]);
    const todos = await listTodos();
    expect(todos).toHaveLength(4);
    expect(todos.every((t) => typeof t.id === "string" && typeof t.title === "string")).toBe(true);
  });

  it("reseeds when the file is not an array", async () => {
    await writeTodos({ nope: true });
    expect(await listTodos()).toHaveLength(4);
  });
});

describe("addTodo", () => {
  // SPEC §7: 追加時に優先度を指定できる / SPEC §2: 期限日は任意
  it("stores the given priority and due date", async () => {
    await writeTodos([]);
    const todo = await addTodo("タスク", "2026-07-01", "high");
    expect(todo.priority).toBe("high");
    expect(todo.dueDate).toBe("2026-07-01");
    expect(todo.completed).toBe(false);
    expect(await listTodos()).toHaveLength(1);
  });

  // SPEC §2: 期限日は任意 (null を許容する)
  it("accepts a null due date", async () => {
    await writeTodos([]);
    expect((await addTodo("期限なし", null, "medium")).dueDate).toBeNull();
  });

  // SPEC データ仕様: createdAt は ISO 8601
  it("stamps createdAt as an ISO 8601 string", async () => {
    await writeTodos([]);
    const { createdAt } = await addTodo("タスク", null, "medium");
    expect(createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    expect(new Date(createdAt).toISOString()).toBe(createdAt);
  });

  // SPEC データ仕様: id は一意
  it("gives each todo a distinct id", async () => {
    await writeTodos([]);
    const a = await addTodo("1", null, "medium");
    const b = await addTodo("2", null, "medium");
    expect(a.id).not.toBe(b.id);
  });
});

describe("toggleTodo", () => {
  // SPEC §3: 未完了 → 完了 → 未完了。一方通行にならないこと (リグレッション: 6bf3039)
  it("flips completed back and forth on repeated calls", async () => {
    await writeTodos([]);
    const { id } = await addTodo("タスク", null, "medium");

    expect((await toggleTodo(id))?.completed).toBe(true);
    expect((await toggleTodo(id))?.completed).toBe(false);
    expect((await toggleTodo(id))?.completed).toBe(true);
  });

  it("persists the flipped state", async () => {
    await writeTodos([]);
    const { id } = await addTodo("タスク", null, "medium");
    await toggleTodo(id);
    const todos = await listTodos();
    expect(todos.find((t) => t.id === id)?.completed).toBe(true);
  });

  it("returns null for an unknown id", async () => {
    await writeTodos([]);
    expect(await toggleTodo("missing")).toBeNull();
  });
});

describe("deleteTodo", () => {
  it("removes the todo and reports success", async () => {
    await writeTodos([]);
    const { id } = await addTodo("消す", null, "medium");
    expect(await deleteTodo(id)).toBe(true);
    expect(await listTodos()).toHaveLength(0);
  });

  it("leaves other todos untouched", async () => {
    await writeTodos([]);
    const { id } = await addTodo("消す", null, "medium");
    await addTodo("残す", null, "medium");
    await deleteTodo(id);
    expect((await listTodos()).map((t) => t.title)).toEqual(["残す"]);
  });

  it("reports failure for an unknown id", async () => {
    await writeTodos([]);
    expect(await deleteTodo("missing")).toBe(false);
  });
});
