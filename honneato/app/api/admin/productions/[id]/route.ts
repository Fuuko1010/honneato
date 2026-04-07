import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { verifyAdminToken, getTokenFromCookies } from "@/lib/auth";

async function getCompanyId(req: NextRequest): Promise<string | null> {
  const cookie = req.headers.get("cookie");
  const token = getTokenFromCookies(cookie);
  if (!token) return null;
  const payload = await verifyAdminToken(token);
  return payload?.companyId ?? null;
}

// 公演詳細 + 回答数取得
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const companyId = await getCompanyId(req);
  if (!companyId) return NextResponse.json({ error: "未ログイン" }, { status: 401 });

  const { data: production, error } = await supabaseAdmin
    .from("productions")
    .select("*")
    .eq("id", id)
    .eq("company_id", companyId)
    .single();

  if (error || !production) return NextResponse.json({ error: "見つかりません" }, { status: 404 });

  // 回答数を集計
  const { count } = await supabaseAdmin
    .from("anonymized_entries")
    .select("*", { count: "exact", head: true })
    .eq("production_id", id);

  return NextResponse.json({ production, entry_count: count ?? 0 });
}

// 公演削除
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const companyId = await getCompanyId(req);
  if (!companyId) return NextResponse.json({ error: "未ログイン" }, { status: 401 });

  const { error } = await supabaseAdmin
    .from("productions")
    .delete()
    .eq("id", id)
    .eq("company_id", companyId);

  if (error) return NextResponse.json({ error: "削除失敗" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
