"use client";

import { useCallback, useEffect, useState } from "react";
import type { Todo } from "@/lib/store";
import { formatDue, shouldShowOverdue, todayStr } from "@/lib/date";
import {
  DEFAULT_PRIORITY,
  PRIORITY_LABELS,
  sortByPriority,
  type Priority,
} from "@/lib/priority";
import { FILTER_LABELS, filterTodos, type Filter } from "@/lib/filter";

type Sort = "created" | "priority";

const SORT_LABELS: { key: Sort; label: string }[] = [
  { key: "created", label: "作成順" },
  { key: "priority", label: "優先度順" },
];

const PRIORITY_OPTIONS: Priority[] = ["high", "medium", "low"];

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<Priority>(DEFAULT_PRIORITY);
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("created");
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  // 取得に失敗したまま黙って空リストを出すと「0 件」と区別がつかないので、
  // 失敗は必ず画面に出す。
  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/todos");
      if (!res.ok) throw new Error(`status ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error("unexpected payload");
      setTodos(data);
      setLoadError("");
    } catch {
      setLoadError("タスクを読み込めませんでした。開発サーバが起動しているか確認してください");
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, dueDate, priority }),
    });
    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? "登録に失敗しました");
      return;
    }
    setTitle("");
    setDueDate("");
    setPriority(DEFAULT_PRIORITY);
    await refresh();
  }

  // 失敗しても握り潰さない。握り潰すと画面が古いまま or 空のまま無言で残る。
  async function mutate(id: string, method: "PATCH" | "DELETE", failMessage: string) {
    setError("");
    try {
      const res = await fetch(`/api/todos/${id}`, { method });
      if (!res.ok) throw new Error(`status ${res.status}`);
    } catch {
      setError(failMessage);
      return;
    }
    await refresh();
  }

  const toggle = (id: string) => mutate(id, "PATCH", "完了状態を更新できませんでした");
  const remove = (id: string) => mutate(id, "DELETE", "タスクを削除できませんでした");

  const today = todayStr();
  const filtered = filterTodos(todos, filter);
  const visible = sort === "priority" ? sortByPriority(filtered) : filtered;

  return (
    <main>
      <h1>meetup-todo</h1>
      <form className="add-form" onSubmit={add}>
        <input
          type="text"
          placeholder="タスクを入力"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <select
          value={priority}
          aria-label="優先度"
          onChange={(e) => setPriority(e.target.value as Priority)}
        >
          {PRIORITY_OPTIONS.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </option>
          ))}
        </select>
        <button type="submit">追加</button>
      </form>
      {error && <p className="error">{error}</p>}
      {loadError && (
        <p className="error" role="alert">
          {loadError}{" "}
          <button type="button" className="retry" onClick={refresh}>
            再読み込み
          </button>
        </p>
      )}
      <div className="list-controls">
        <div className="filters">
          {FILTER_LABELS.map((f) => (
            <button
              key={f.key}
              className={filter === f.key ? "active" : ""}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <label className="sort-control">
          並び替え:
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            {SORT_LABELS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ul className="todo-list">
        {visible.map((t) => (
          <li key={t.id} className={`todo-item${t.completed ? " completed" : ""}`}>
            <input
              type="checkbox"
              checked={t.completed}
              onChange={() => toggle(t.id)}
            />
            <span className="title">{t.title}</span>
            <span className={`badge-priority priority-${t.priority}`}>
              {PRIORITY_LABELS[t.priority]}
            </span>
            {shouldShowOverdue(t, today) && (
              <span className="badge-overdue">期限切れ</span>
            )}
            <span className="due">{formatDue(t.dueDate)}</span>
            <button className="delete" onClick={() => remove(t.id)} aria-label="削除">
              ×
            </button>
          </li>
        ))}
        {visible.length === 0 && !loadError && <li className="empty">タスクがありません</li>}
      </ul>
    </main>
  );
}
