export function todayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// SPEC §6: 期限日当日はまだ期限内。期限切れは期限日の翌日以降なので `<` で比較する。
export function isOverdue(dueDate: string | null, today: string = todayStr()): boolean {
  if (!dueDate) return false;
  return dueDate < today;
}

// SPEC §6: 期限切れ表示の対象は未完了タスクのみ。完了済みタスクには表示しない。
export function shouldShowOverdue(
  todo: { completed: boolean; dueDate: string | null },
  today: string = todayStr()
): boolean {
  if (todo.completed) return false;
  return isOverdue(todo.dueDate, today);
}

// YYYY-MM-DD の形式と、実在する日付かどうかを検証する。
// Date を使うと環境のタイムゾーンに引きずられるため、数値の範囲で判定する。
export function isValidDateStr(value: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return false;
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (month < 1 || month > 12 || day < 1) return false;
  const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= daysInMonth[month - 1];
}

export function formatDue(dueDate: string | null): string {
  if (!dueDate) return "期限なし";
  return dueDate.replaceAll("-", "/");
}
