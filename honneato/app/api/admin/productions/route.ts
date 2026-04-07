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

// 公演一覧取得
export async function GET(req: NextRequest) {
  const companyId = await getCompanyId(req);
  if (!companyId) return NextResponse.json({ error: "未ログイン" }, { status: 401 });

  const { data, error } = await supabaseAdmin
    .from("productions")
    .select("*")
    .eq("company_id", companyId)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "取得失敗" }, { status: 500 });
  return NextResponse.json({ productions: data });
}

// 公演作成
export async function POST(req: NextRequest) {
  const companyId = await getCompanyId(req);
  if (!companyId) return NextResponse.json({ error: "未ログイン" }, { status: 401 });

  const { title, venue, start_date, end_date } = await req.json();
  if (!title) return NextResponse.json({ error: "公演名は必須です" }, { status: 400 });

  const { data, error } = await supabaseAdmin
    .from("productions")
    .insert({ company_id: companyId, title, venue, start_date, end_date })
    .select()
    .single();

  if (error || !data) return NextResponse.json({ error: "作成失敗" }, { status: 500 });
  return NextResponse.json({ production: data });
}
