"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import type { Production, FinalReport } from "@/lib/types";

export default function ProductionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [production, setProduction] = useState<Production | null>(null);
  const [entryCount, setEntryCount] = useState(0);
  const [report, setReport] = useState<FinalReport | null>(null);
  const [qrUrl, setQrUrl] = useState("");
  const [loadingReport, setLoadingReport] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  async function fetchData() {
    const res = await fetch(`/api/admin/productions/${id}`);
    if (res.status === 401) { router.push("/admin/login"); return; }
    if (!res.ok) { router.push("/admin/dashboard"); return; }
    const data = await res.json();
    setProduction(data.production);
    setEntryCount(data.entry_count);

    // QR URL を生成
    const surveyUrl = `${window.location.origin}/s/${data.production.survey_token}`;
    setQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(surveyUrl)}`);
  }

  async function generateReport() {
    setLoadingReport(true);
    const res = await fetch("/api/admin/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ production_id: id }),
    });
    const data = await res.json();
    if (res.ok) setReport(data.report);
    setLoadingReport(false);
  }

  async function copyLink() {
    const url = `${window.location.origin}/s/${production?.survey_token}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!production) return (
    <div className="min-h-screen flex items-center justify-center text-stone-400">読み込み中…</div>
  );

  const surveyUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/s/${production.survey_token}`;

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="bg-white border-b border-stone-100 px-4 py-3 flex items-center gap-3">
        <Link href="/admin/dashboard" className="text-stone-400 hover:text-stone-600 text-sm">← 一覧に戻る</Link>
        <span className="text-stone-200">|</span>
        <span className="text-orange-500 font-bold">ホンネート</span>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* 公演情報 */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <div className="flex items-start justify-between mb-2">
            <h1 className="text-2xl font-bold text-stone-800">{production.title}</h1>
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${production.is_active ? "bg-green-100 text-green-700" : "bg-stone-100 text-stone-500"}`}>
              {production.is_active ? "受付中" : "終了"}
            </span>
          </div>
          {production.venue && <p className="text-stone-500 text-sm">📍 {production.venue}</p>}
          {production.start_date && (
            <p className="text-stone-500 text-sm mt-0.5">
              📅 {production.start_date}{production.end_date ? ` 〜 ${production.end_date}` : ""}
            </p>
          )}
          <div className="mt-4 bg-orange-50 rounded-xl p-4">
            <p className="text-2xl font-bold text-orange-500">{entryCount}<span className="text-base font-normal text-stone-500 ml-1">件の匿名回答</span></p>
          </div>
        </div>

        {/* QRコード & アンケートリンク */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-bold text-stone-800 mb-4">📱 アンケートQRコード</h2>
          <p className="text-sm text-stone-500 mb-4">
            このQRコードを印刷して配布するか、URLをLINE等で共有してください。
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {qrUrl && (
              <img src={qrUrl} alt="QRコード" className="w-40 h-40 border border-stone-200 rounded-xl" />
            )}
            <div className="flex-1 w-full">
              <div className="bg-stone-50 rounded-xl p-3 font-mono text-xs text-stone-600 break-all mb-3">
                {surveyUrl}
              </div>
              <button
                onClick={copyLink}
                className="w-full bg-stone-800 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-stone-700 transition"
              >
                {copied ? "✅ コピーしました" : "URLをコピー"}
              </button>
              <a
                href={qrUrl}
                download={`${production.title}-qr.png`}
                className="mt-2 block w-full text-center border border-stone-200 text-stone-600 py-2.5 rounded-xl text-sm font-semibold hover:bg-stone-50 transition"
              >
                QRコードをダウンロード
              </a>
            </div>
          </div>
        </div>

        {/* 終演後総評レポート */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-bold text-stone-800 mb-2">📊 終演後総評レポート</h2>
          <p className="text-sm text-stone-500 mb-4">
            全回答を統合した匿名化レポートを生成します。原文は含まれません。
          </p>

          {!report ? (
            <button
              onClick={generateReport}
              disabled={loadingReport || entryCount === 0}
              className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loadingReport ? "レポートを生成中…（少し待ってください）" : entryCount === 0 ? "回答がまだありません" : "総評レポートを生成する"}
            </button>
          ) : (
            <div className="space-y-5">
              <div className="bg-stone-50 rounded-xl p-4">
                <p className="text-xs text-stone-400 mb-1">総評</p>
                <p className="text-stone-700 leading-relaxed">{report.overall_summary}</p>
                <p className="text-xs text-stone-400 mt-2">集計件数: {report.total_count}件</p>
              </div>

              {/* 良い点 */}
              {Array.isArray(report.good_points) && report.good_points.length > 0 && (
                <div>
                  <h3 className="font-semibold text-green-700 mb-2">✅ 良かった点</h3>
                  <div className="space-y-2">
                    {report.good_points.map((g: { theme: string; detail: string }, i: number) => (
                      <div key={i} className="bg-green-50 rounded-xl p-3 border border-green-100">
                        <p className="font-medium text-green-800 text-sm">{g.theme}</p>
                        <p className="text-green-700 text-sm mt-0.5">{g.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 改善点 */}
              {Array.isArray(report.bad_points) && report.bad_points.length > 0 && (
                <div>
                  <h3 className="font-semibold text-amber-700 mb-2">💡 改善の声</h3>
                  <div className="space-y-2">
                    {report.bad_points.map((b: { theme: string; detail: string }, i: number) => (
                      <div key={i} className="bg-amber-50 rounded-xl p-3 border border-amber-100">
                        <p className="font-medium text-amber-800 text-sm">{b.theme}</p>
                        <p className="text-amber-700 text-sm mt-0.5">{b.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* スタッフ */}
              {report.staff_summary && (
                <div>
                  <h3 className="font-semibold text-blue-700 mb-2">🎫 スタッフ・運営</h3>
                  <div className="space-y-2">
                    {report.staff_summary.reception && (
                      <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                        <p className="text-xs font-semibold text-blue-600 mb-0.5">受付・入場</p>
                        <p className="text-blue-700 text-sm">{report.staff_summary.reception}</p>
                      </div>
                    )}
                    {report.staff_summary.seating && (
                      <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                        <p className="text-xs font-semibold text-blue-600 mb-0.5">客席・導線</p>
                        <p className="text-blue-700 text-sm">{report.staff_summary.seating}</p>
                      </div>
                    )}
                    {report.staff_summary.merchandise && (
                      <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                        <p className="text-xs font-semibold text-blue-600 mb-0.5">物販・終演後</p>
                        <p className="text-blue-700 text-sm">{report.staff_summary.merchandise}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <button
                onClick={generateReport}
                disabled={loadingReport}
                className="w-full border border-stone-200 text-stone-600 py-2 rounded-xl text-sm hover:bg-stone-50 transition"
              >
                レポートを再生成する
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
