import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { verifyAdminToken, getTokenFromCookies } from "@/lib/auth";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function getCompanyId(req: NextRequest): Promise<string | null> {
  const cookie = req.headers.get("cookie");
  const token = getTokenFromCookies(cookie);
  if (!token) return null;
  const payload = await verifyAdminToken(token);
  return payload?.companyId ?? null;
}

// 終演後総評レポートを生成 or 取得
export async function POST(req: NextRequest) {
  const companyId = await getCompanyId(req);
  if (!companyId) return NextResponse.json({ error: "未ログイン" }, { status: 401 });

  const { production_id } = await req.json();
  if (!production_id) return NextResponse.json({ error: "production_idが必要です" }, { status: 400 });

  // 権限チェック
  const { data: production } = await supabaseAdmin
    .from("productions")
    .select("id, title")
    .eq("id", production_id)
    .eq("company_id", companyId)
    .single();
  if (!production) return NextResponse.json({ error: "権限がありません" }, { status: 403 });

  // 既存レポートがあれば返す
  const { data: existing } = await supabaseAdmin
    .from("final_reports")
    .select("*")
    .eq("production_id", production_id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();
  if (existing) return NextResponse.json({ report: existing });

  // 匿名化済みエントリを取得（全件）
  const { data: entries } = await supabaseAdmin
    .from("anonymized_entries")
    .select("good_points, bad_points, staff_reception, staff_seating, staff_merchandise, summary, risk_level")
    .eq("production_id", production_id)
    .eq("include_in_final", true);

  if (!entries || entries.length === 0) {
    return NextResponse.json({ error: "まだ回答がありません" }, { status: 400 });
  }

  // Claude に総評生成を依頼
  const entriesText = entries
    .map((e, i) => {
      const parts = [
        `【回答${i + 1}】`,
        e.good_points?.length ? `良い点: ${e.good_points.join(" / ")}` : null,
        e.bad_points?.length ? `改善点: ${e.bad_points.join(" / ")}` : null,
        e.staff_reception ? `受付: ${e.staff_reception}` : null,
        e.staff_seating ? `客席: ${e.staff_seating}` : null,
        e.staff_merchandise ? `物販: ${e.staff_merchandise}` : null,
      ].filter(Boolean);
      return parts.join("\n");
    })
    .join("\n\n");

  const prompt = `以下は演劇「${production.title}」の匿名化済みアンケート（${entries.length}件）です。
これを統合して、劇団向けの終演後総評レポートをJSON形式で生成してください。

【重要ルール】
- 個人が特定される記述は含めない
- 1件だけの意見をそのまま転記しない（傾向・抽象化した表現にする）
- 事実の捏造は禁止
- 原文の言い回しは使わない

【匿名化済みデータ】
${entriesText}

【出力形式（JSONのみ）】
{
  "overall_summary": "公演全体の総評（150字以内）",
  "good_points": [
    {"theme": "テーマ名", "detail": "詳細（傾向として）"},
    ...
  ],
  "bad_points": [
    {"theme": "テーマ名", "detail": "詳細（傾向として）"},
    ...
  ],
  "staff_summary": {
    "reception": "受付・入場の総評（あれば）",
    "seating": "客席・導線の総評（あれば）",
    "merchandise": "物販・終演後の総評（あれば）"
  }
}`;

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    messages: [{ role: "user", content: prompt }],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return NextResponse.json({ error: "レポート生成失敗" }, { status: 500 });

  const reportData = JSON.parse(jsonMatch[0]);

  const { data: saved, error: saveError } = await supabaseAdmin
    .from("final_reports")
    .insert({
      production_id,
      overall_summary: reportData.overall_summary,
      good_points: reportData.good_points,
      bad_points: reportData.bad_points,
      staff_summary: reportData.staff_summary,
      total_count: entries.length,
    })
    .select()
    .single();

  if (saveError || !saved) return NextResponse.json({ error: "保存失敗" }, { status: 500 });
  return NextResponse.json({ report: saved });
}
