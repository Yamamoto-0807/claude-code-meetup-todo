import { NextResponse } from "next/server";
import { addTodo, listTodos } from "@/lib/store";
import { DEFAULT_PRIORITY, isPriority, type Priority } from "@/lib/priority";
import { isValidDateStr } from "@/lib/date";

export async function GET() {
  const todos = await listTodos();
  return NextResponse.json(todos);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const dueDate = typeof body?.dueDate === "string" && body.dueDate !== "" ? body.dueDate : null;
  const rawPriority = body?.priority;

  if (title === "") {
    return NextResponse.json({ error: "タスク名を入力してください" }, { status: 400 });
  }
  // 絵文字やサロゲートペアを 2 文字と数えないよう、コードポイント単位で長さを見る。
  if ([...title].length > 100) {
    return NextResponse.json({ error: "タスク名は100文字以内で入力してください" }, { status: 400 });
  }
  if (dueDate !== null && !isValidDateStr(dueDate)) {
    return NextResponse.json(
      { error: "期限日はYYYY-MM-DD形式で入力してください" },
      { status: 400 }
    );
  }

  // 未指定は medium。指定があるのに不正な値はエラーにする。
  const unspecified = rawPriority === undefined || rawPriority === null || rawPriority === "";
  if (!unspecified && !isPriority(rawPriority)) {
    return NextResponse.json(
      { error: "優先度は high / medium / low のいずれかを指定してください" },
      { status: 400 }
    );
  }
  const priority: Priority = unspecified ? DEFAULT_PRIORITY : rawPriority;

  const todo = await addTodo(title, dueDate, priority);
  return NextResponse.json(todo, { status: 201 });
}
