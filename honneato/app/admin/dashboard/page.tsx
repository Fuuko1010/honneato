"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Production } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const [productions, setProductions] = useState<Production[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [venue, setVenue] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    fetchProductions();
  }, []);

  async function fetchProductions() {
    setLoading(true);
    const res = await fetch("/api/admin/productions");
    if (res.status === 401) { router.push("/admin/login"); return; }
    const data = await res.json();
    setProductions(data.productions ?? []);
    setLoading(false);
  }

  async function createProduction(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setFormError("");
    const res = await fetch("/api/admin/productions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, venue, start_date: startDate || null, end_date: endDate || null }),
    });
    const data = await res.json();
    if (!res.ok) { setFormError(data.error); setCreating(false); return; }
    setTitle(""); setVenue(""); setStartDate(""); setEndDate("");
    setShowForm(false);
    fetchProductions();
    setCreating(false);
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* ヘッダー */}
      <header className="bg-white border-b border-stone-100 px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-orange-500 font-bold text-lg">ホンネート</Link>
        <button onClick={logout} className="text-sm text-stone-400 hover:text-stone-600 transition">
          ログアウト
        </button>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-stone-800">公演一覧</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-orange-500 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-orange-600 transition"
          >
            ＋ 公演を追加
          </button>
        </div>

        {/* 公演作成フォーム */}
        {showForm && (
          <div className="bg-white rounded-2xl border border-stone-200 p-6 mb-6">
            <h2 className="font-bold text-stone-800 mb-4">新しい公演を追加</h2>
            <form onSubmit={createProduction} className="space-y-3">
              <div>
                <label className="block text-sm text-stone-600 mb-1">公演名 *</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="例：春の公演2025"
                  className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-stone-800 focus:outline-none focus:ring-2 focus:ring-orange-300"
                />
              </div>
              <div>
                <label className="block text-sm text-stone-600 mb-1">会場</label>
                <input
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="例：○○ホール"
                  className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-stone-800 focus:outline-none focus:ring-2 focus:ring-orange-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-stone-600 mb-1">開始日</label>
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                    className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-stone-800 focus:outline-none focus:ring-2 focus:ring-orange-300" />
                </div>
                <div>
                  <label className="block text-sm text-stone-600 mb-1">終了日</label>
                  <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
                    className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-stone-800 focus:outline-none focus:ring-2 focus:ring-orange-300" />
                </div>
              </div>
              {formError && <p className="text-red-500 text-sm">{formError}</p>}
              <div className="flex gap-2">
                <button type="submit" disabled={creating}
                  className="flex-1 bg-orange-500 text-white py-2.5 rounded-xl font-semibold hover:bg-orange-600 transition disabled:opacity-50">
                  {creating ? "作成中…" : "作成する"}
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 border border-stone-200 rounded-xl text-stone-600 hover:bg-stone-50 transition">
                  キャンセル
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 公演リスト */}
        {loading ? (
          <div className="text-center py-12 text-stone-400">読み込み中…</div>
        ) : productions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center">
            <p className="text-4xl mb-4">🎭</p>
            <p className="text-stone-500 mb-2">まだ公演がありません</p>
            <p className="text-sm text-stone-400">「＋ 公演を追加」から始めてください</p>
          </div>
        ) : (
          <div className="space-y-3">
            {productions.map((p) => (
              <Link
                key={p.id}
                href={`/admin/productions/${p.id}`}
                className="block bg-white rounded-2xl border border-stone-200 p-5 hover:border-orange-300 hover:shadow-sm transition"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-stone-800">{p.title}</h3>
                    {p.venue && <p className="text-sm text-stone-400 mt-0.5">📍 {p.venue}</p>}
                    {p.start_date && (
                      <p className="text-sm text-stone-400 mt-0.5">
                        📅 {p.start_date}{p.end_date ? ` 〜 ${p.end_date}` : ""}
                      </p>
                    )}
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${p.is_active ? "bg-green-100 text-green-700" : "bg-stone-100 text-stone-500"}`}>
                    {p.is_active ? "受付中" : "終了"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
