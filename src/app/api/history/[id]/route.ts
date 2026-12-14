import { NextResponse } from "next/server";
import { getViewer } from "@/lib/server/viewer";

const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

export async function GET(_request: Request, ctx: RouteContext<"/api/history/[id]">) {
  const { id } = await ctx.params;
  if (!isUuid(id)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const { supabase, user } = await getViewer();
  if (!supabase || !user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { data, error } = await supabase
    .from("history")
    .select("id, tool, mode, input, output, created_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error || !data) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json(data);
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/history/[id]">) {
  const { id } = await ctx.params;
  if (!isUuid(id)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const { supabase, user } = await getViewer();
  if (!supabase || !user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { error } = await supabase.from("history").delete().eq("id", id).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: "Could not delete that item." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
