import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { anonymizeSurvey } from "@/lib/claude";
import type { VisibilityLevel } from "@/lib/types";

export async function POST(req: NextRequest) {
  let rawText = ""; // スコープ外でも参照できるよう宣言

  try {
    const body = await req.json();
    rawText = (body.text ?? "") as string;
    const token = (body.token ?? "") as string;
    const level = (body.level ?? "L2") as VisibilityLevel;

    // --- バリデーション ---
    if (!token) {
      return NextResponse.json({ error: "トークンが必要です" }, { status: 400 });
    }
    if (!rawText || rawText.trim().length < 10) {
      return NextResponse.json({ error: "感想が短すぎます（10文字以上）" }, { status: 400 });
    }
    if (!["L1", "L2", "L3"].includes(level)) {
      return NextResponse.json({ error: "公開レベルが不正です" }, { status: 400 });
    }

    // --- 公演情報を取得 ---
    const { data: production, error: prodError } = await supabaseAdmin
      .from("productions")
      .select("id, title, is_active")
      .eq("survey_token", token)
      .single();

    if (prodError || !production) {
      return NextResponse.json({ error: "公演が見つかりません" }, { status: 404 });
    }
    if (!production.is_active) {
      return NextResponse.json({ error: "このアンケートは受付終了しています" }, { status: 403 });
    }

    // --- ★ Claude API で匿名化（原文はここだけで使う）---
    const anonymized = await anonymizeSurvey(rawText, level, production.title);

    // 原文をここで明示的に破棄（変数を空にする）
    rawText = "";

    // --- 匿名化結果のみDBに保存（原文は絶対に保存しない）---
    const { error: insertError } = await supabaseAdmin
      .from("anonymized_entries")
      .insert({
        production_id: production.id,
        visibility_level: level,
        risk_level: anonymized.risk_level,
        summary: anonymized.summary,
        good_points: anonymized.good_points,
        bad_points: anonymized.bad_points,
        staff_reception: anonymized.staff.reception,
        staff_seating: anonymized.staff.seating,
        staff_merchandise: anonymized.staff.merchandise,
        include_in_daily: anonymized.recommended_for_daily,
        include_in_final: true,
        anonymization_note: anonymized.anonymization_note,
      });

    if (insertError) {
      console.error("DB insert error:", insertError);
      return NextResponse.json({ error: "保存に失敗しました" }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    // エラー時も原文は絶対にレスポンスに含めない
    rawText = "";
    console.error("Submit error:", err);
    return NextResponse.json({ error: "サーバーエラーが発生しました" }, { status: 500 });
  }
}
