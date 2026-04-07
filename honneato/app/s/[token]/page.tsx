"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Step = "form" | "level" | "confirm" | "sending";

const LEVEL_OPTIONS = [
  {
    value: "L1",
    label: "要約のみ",
    sub: "感想の大意のみ伝わります",
    color: "border-green-300 bg-green-50",
    selected: "border-green-500 bg-green-100 ring-2 ring-green-400",
  },
  {
    value: "L2",
    label: "詳細（回は伏せる）",
    sub: "より具体的なフィードバックが届きます",
    color: "border-blue-300 bg-blue-50",
    selected: "border-blue-500 bg-blue-100 ring-2 ring-blue-400",
  },
  {
    value: "L3",
    label: "詳細 ＋ 回情報あり",
    sub: "どの回か劇団に伝えます",
    color: "border-amber-300 bg-amber-50",
    selected: "border-amber-500 bg-amber-100 ring-2 ring-amber-400",
  },
];

export default function SurveyPage() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const [step, setStep] = useState<Step>("form");
  const [text, setText] = useState("");
  const [level, setLevel] = useState<"L1" | "L2" | "L3">("L2");
  const [error, setError] = useState("");

  async function submit() {
    setStep("sending");
    setError("");
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, text, level }),
      });
      if (!res.ok) throw new Error("送信に失敗しました");
      router.push(`/s/${token}/done`);
    } catch {
      setError("送信中にエラーが発生しました。もう一度お試しください。");
      setStep("confirm");
    }
  }

  if (step === "sending") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-stone-500">AIが匿名化しています…</p>
          <p className="text-xs text-stone-400 mt-2">原文は処理後すぐに削除されます</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* ヘッダー */}
      <div className="bg-white border-b border-stone-100 px-4 py-3 flex items-center gap-2">
        <span className="text-orange-500 font-bold text-lg">ホンネート</span>
        <span className="text-stone-300">|</span>
        <span className="text-sm text-stone-500">本音のアンケート</span>
      </div>

      <div className="max-w-lg mx-auto px-4 py-8">
        {/* 安心バナー */}
        <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 mb-6 flex gap-3">
          <span className="text-xl">🔒</span>
          <div>
            <p className="text-sm font-semibold text-orange-700">あなたの感想は完全に匿名です</p>
            <p className="text-xs text-orange-600 mt-0.5">
              原文は誰も見ません。AIが匿名化した後、すぐに削除されます。
            </p>
          </div>
        </div>

        {/* STEP 1: テキスト入力 */}
        {step === "form" && (
          <div>
            <h1 className="text-xl font-bold text-stone-800 mb-2">感想を書いてください</h1>
            <p className="text-sm text-stone-500 mb-4">
              良かった点も悪かった点も、スタッフへの感想も。何でも書いてください。
            </p>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="例）演技はとても引き込まれました。ただ、入場の列がかなり長くて…"
              className="w-full min-h-[200px] border border-stone-200 rounded-xl p-4 text-stone-800 placeholder:text-stone-300 focus:outline-none focus:ring-2 focus:ring-orange-300 resize-none text-base"
            />
            <p className="text-xs text-stone-400 mt-2 text-right">{text.length} 文字</p>
            <button
              onClick={() => setStep("level")}
              disabled={text.trim().length < 10}
              className="w-full mt-4 bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              次へ（公開レベルを選ぶ）
            </button>
          </div>
        )}

        {/* STEP 2: 公開レベル */}
        {step === "level" && (
          <div>
            <button
              onClick={() => setStep("form")}
              className="text-sm text-stone-400 mb-4 flex items-center gap-1 hover:text-stone-600"
            >
              ← 戻る
            </button>
            <h2 className="text-xl font-bold text-stone-800 mb-2">どこまで共有しますか？</h2>
            <p className="text-sm text-stone-500 mb-5">
              いずれの場合も、原文は一切共有されません。
            </p>
            <div className="space-y-3 mb-6">
              {LEVEL_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setLevel(opt.value as "L1" | "L2" | "L3")}
                  className={`w-full text-left border-2 rounded-xl p-4 transition ${
                    level === opt.value ? opt.selected : opt.color
                  }`}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        level === opt.value ? "border-current" : "border-stone-300"
                      }`}
                    >
                      {level === opt.value && (
                        <span className="w-2.5 h-2.5 rounded-full bg-current" />
                      )}
                    </span>
                    <span className="font-semibold text-stone-800">{opt.label}</span>
                  </div>
                  <p className="text-xs text-stone-500 ml-7">{opt.sub}</p>
                </button>
              ))}
            </div>
            <button
              onClick={() => setStep("confirm")}
              className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 transition"
            >
              確認する
            </button>
          </div>
        )}

        {/* STEP 3: 確認 */}
        {step === "confirm" && (
          <div>
            <button
              onClick={() => setStep("level")}
              className="text-sm text-stone-400 mb-4 flex items-center gap-1 hover:text-stone-600"
            >
              ← 戻る
            </button>
            <h2 className="text-xl font-bold text-stone-800 mb-5">送信前の確認</h2>

            <div className="bg-white rounded-xl border border-stone-200 p-4 mb-4">
              <p className="text-xs text-stone-400 mb-1">あなたの感想（原文 / 劇団には届きません）</p>
              <p className="text-stone-700 text-sm leading-relaxed whitespace-pre-wrap">{text}</p>
            </div>

            <div className="bg-white rounded-xl border border-stone-200 p-4 mb-6">
              <p className="text-xs text-stone-400 mb-1">選択した公開レベル</p>
              <p className="font-semibold text-stone-800">
                {LEVEL_OPTIONS.find((o) => o.value === level)?.label}
              </p>
            </div>

            <div className="bg-stone-50 rounded-xl p-4 mb-6 text-xs text-stone-500">
              送信ボタンを押した後、AIが匿名化処理を行います。
              原文は処理完了後すぐに削除され、誰も閲覧できません。
            </div>

            {error && (
              <p className="text-red-500 text-sm mb-4 bg-red-50 p-3 rounded-lg">{error}</p>
            )}

            <button
              onClick={submit}
              className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 transition"
            >
              送信する
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
