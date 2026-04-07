import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { signAdminToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { email, password, name } = await req.json();

    if (!email || !password || !name) {
      return NextResponse.json({ error: "すべての項目を入力してください" }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "パスワードは8文字以上にしてください" }, { status: 400 });
    }

    // メール重複チェック
    const { data: existing } = await supabaseAdmin
      .from("companies")
      .select("id")
      .eq("email", email)
      .single();

    if (existing) {
      return NextResponse.json({ error: "このメールアドレスは既に登録されています" }, { status: 409 });
    }

    // slugを生成（名前からURLフレンドリーな文字列）
    const slug =
      name
        .toLowerCase()
        .replace(/[\s　]+/g, "-")
        .replace(/[^a-z0-9\-]/g, "")
        .slice(0, 30) +
      "-" +
      Math.random().toString(36).slice(2, 7);

    // パスワードハッシュ（簡易：本番はbcryptを推奨）
    const encoder = new TextEncoder();
    const data = encoder.encode(password + process.env.ADMIN_JWT_SECRET);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const passwordHash = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");

    const { data: company, error } = await supabaseAdmin
      .from("companies")
      .insert({ email, name, slug, password_hash: passwordHash })
      .select()
      .single();

    if (error || !company) {
      console.error(error);
      return NextResponse.json({ error: "登録に失敗しました" }, { status: 500 });
    }

    const token = await signAdminToken(company.id);

    const res = NextResponse.json({ ok: true });
    res.cookies.set("honneato_admin", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7日
      path: "/",
    });
    return res;
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "サーバーエラー" }, { status: 500 });
  }
}
