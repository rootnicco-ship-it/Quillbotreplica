import { NextResponse } from "next/server";
import { TOOL_LABELS, type ToolId } from "@/lib/config";
import { getViewer } from "@/lib/server/viewer";

const PAGE_SIZE = 30;

/** Lists the signed-in user's saved writing history (newest first). */
export async function GET(request: Request) {
  const { supabase, user } = await getViewer();
  if (!supabase || !user) return NextResponse.json({ error: "Sign in to see your history." }, { status: 401 });

  const url = new URL(request.url);
  const tool = url.searchParams.get("tool");
  const q = url.searchParams.get("q")?.trim().slice(0, 100);
  const page = Math.max(0, Number(url.searchParams.get("page") ?? 0) || 0);

  let query = supabase
    .from("history")
    .select("id, tool, mode, input, output, created_at", { count: "exact" })
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);

  if (tool && tool in TOOL_LABELS) query = query.eq("tool", tool as ToolId);
  if (q) query = query.ilike("input", `%${q.replace(/[%_]/g, "")}%`);

  const { data, count, error } = await query;
  if (error) {
    console.error("history list", error.message);
    return NextResponse.json({ error: "Could not load your history. Check that the database tables exist." }, { status: 500 });
  }
  return NextResponse.json({ items: data ?? [], total: count ?? 0, pageSize: PAGE_SIZE });
}

/** Deletes all history for the signed-in user. */
export async function DELETE() {
  const { supabase, user } = await getViewer();
  if (!supabase || !user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { error } = await supabase.from("history").delete().eq("user_id", user.id);
  if (error) return NextResponse.json({ error: "Could not clear your history." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
