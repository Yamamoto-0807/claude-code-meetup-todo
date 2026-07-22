import { promises as fs } from "fs";
import path from "path";
import { normalizePriority, type Priority } from "./priority";

export type Todo = {
  id: string;
  title: string;
  dueDate: string | null;
  completed: boolean;
  createdAt: string;
  priority: Priority;
};

// テストから保存先を差し替えられるよう、モジュール読み込み時ではなく都度解決する。
function dataDir(): string {
  return process.env.MEETUP_TODO_DATA_DIR ?? path.join(process.cwd(), "data");
}

function dataFile(): string {
  return path.join(dataDir(), "todos.json");
}

function seedTodos(): Todo[] {
  const day = (offset: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${dd}`;
  };
  const now = new Date().toISOString();
  return [
    { id: "t1", title: "週報を提出する", dueDate: day(-2), completed: false, createdAt: now, priority: "high" },
    { id: "t2", title: "リリースノートをレビューする", dueDate: day(0), completed: false, createdAt: now, priority: "medium" },
    { id: "t3", title: "検証環境のライブラリを更新する", dueDate: day(7), completed: false, createdAt: now, priority: "low" },
    { id: "t4", title: "朝会の議事録を共有する", dueDate: null, completed: true, createdAt: now, priority: "high" },
  ];
}

// 壊れたファイルを黙って UI に流さないための最低限の形状チェック。
function isTodoShape(value: unknown): value is Todo {
  if (typeof value !== "object" || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === "string" &&
    typeof t.title === "string" &&
    typeof t.completed === "boolean" &&
    typeof t.createdAt === "string" &&
    (typeof t.dueDate === "string" || t.dueDate === null)
  );
}

async function load(): Promise<Todo[]> {
  try {
    const raw = await fs.readFile(dataFile(), "utf-8");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(isTodoShape)) {
      throw new Error("todos.json の形式が不正です");
    }
    // priority が無い旧データを救済する。次の書き戻しで正規化済みの値が永続化される。
    return parsed.map((t) => ({ ...t, priority: normalizePriority(t.priority) }));
  } catch {
    const todos = seedTodos();
    await save(todos);
    return todos;
  }
}

async function save(todos: Todo[]): Promise<void> {
  await fs.mkdir(dataDir(), { recursive: true });
  await fs.writeFile(dataFile(), JSON.stringify(todos, null, 2), "utf-8");
}

export async function listTodos(): Promise<Todo[]> {
  return load();
}

export async function addTodo(
  title: string,
  dueDate: string | null,
  priority: Priority
): Promise<Todo> {
  const todos = await load();
  const todo: Todo = {
    id: Math.random().toString(36).slice(2, 10),
    title,
    dueDate,
    completed: false,
    createdAt: new Date().toISOString(),
    priority,
  };
  todos.push(todo);
  await save(todos);
  return todo;
}

// SPEC §3: チェック操作のたびに completed を反転する (一方通行にしない)。
export async function toggleTodo(id: string): Promise<Todo | null> {
  const todos = await load();
  const todo = todos.find((t) => t.id === id);
  if (!todo) return null;
  todo.completed = !todo.completed;
  await save(todos);
  return todo;
}

export async function deleteTodo(id: string): Promise<boolean> {
  const todos = await load();
  const next = todos.filter((t) => t.id !== id);
  if (next.length === todos.length) return false;
  await save(next);
  return true;
}
