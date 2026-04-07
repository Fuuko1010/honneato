import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* ナビ */}
      <header className="border-b border-stone-100">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <span className="text-xl font-bold text-orange-500">ホンネート</span>
          <Link
            href="/admin/login"
            className="text-sm text-stone-500 hover:text-stone-800 transition"
          >
            劇団・団体の方はこちら →
          </Link>
        </div>
      </header>

      {/* ヒーロー */}
      <section className="max-w-3xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-block bg-orange-50 text-orange-600 text-sm font-medium px-3 py-1 rounded-full mb-6">
          演劇アンケート匿名化サービス
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-stone-900 leading-tight mb-6">
          もう気を使わなくていい。
          <br />
          <span className="text-orange-500">本音</span>で書いてください。
        </h1>
        <p className="text-lg text-stone-500 mb-10 leading-relaxed">
          あなたの感想は、AIが完全に匿名化します。
          <br />
          誰が書いたか、どの回に来たか、座席はどこか——
          <br />
          劇団にはわかりません。
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/admin/register"
            className="bg-orange-500 text-white px-8 py-3 rounded-xl font-semibold hover:bg-orange-600 transition text-center"
          >
            無料で始める（劇団・団体）
          </Link>
          <a
            href="#how"
            className="border border-stone-200 text-stone-700 px-8 py-3 rounded-xl font-semibold hover:bg-stone-50 transition text-center"
          >
            仕組みを見る
          </a>
        </div>
      </section>

      {/* 3つの特徴 */}
      <section id="how" className="bg-stone-50 py-16">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center text-stone-800 mb-12">
            なぜ本音が書けるのか
          </h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                icon: "🔒",
                title: "原文は誰も見ない",
                desc: "AIが処理した瞬間、原文は削除されます。劇団はもちろん、管理者も原文を見ることはできません。",
              },
              {
                icon: "🤖",
                title: "AIが完全に書き直す",
                desc: "あなたの言い回し・口癖・文体はすべて消えます。「同じ表現」が出力に残ることはありません。",
              },
              {
                icon: "📊",
                title: "劇団には集計だけ届く",
                desc: "劇団が受け取るのは匿名化された傾向・まとめのみ。誰が書いたかは永遠にわかりません。",
              },
            ].map((f) => (
              <div key={f.title} className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="font-bold text-stone-800 mb-2">{f.title}</h3>
                <p className="text-sm text-stone-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 公開レベル説明 */}
      <section className="max-w-3xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-stone-800 mb-4">
          どこまで共有するか、あなたが決める
        </h2>
        <p className="text-stone-500 mb-8">
          アンケートを送るとき、3段階の公開レベルから選べます。
        </p>
        <div className="space-y-4">
          {[
            {
              level: "L1",
              label: "要約のみ",
              color: "bg-green-50 border-green-200",
              badge: "bg-green-100 text-green-700",
              desc: "感想の大意だけが伝わります。日時・座席・同行者などの情報は完全に除去されます。",
            },
            {
              level: "L2",
              label: "要約 ＋ 詳細（再生成）",
              color: "bg-blue-50 border-blue-200",
              badge: "bg-blue-100 text-blue-700",
              desc: "より具体的なフィードバックが届きますが、原文ではなくAIが書き直した文章です。回の特定はできません。",
            },
            {
              level: "L3",
              label: "詳細 ＋ 回情報あり",
              color: "bg-amber-50 border-amber-200",
              badge: "bg-amber-100 text-amber-700",
              desc: "どの回の感想か伝えることができます。ただし原文は出力されず、AIの再生成文のみです。",
            },
          ].map((l) => (
            <div
              key={l.level}
              className={`border rounded-xl p-5 ${l.color}`}
            >
              <div className="flex items-center gap-3 mb-2">
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-full ${l.badge}`}
                >
                  {l.level}
                </span>
                <span className="font-semibold text-stone-800">{l.label}</span>
              </div>
              <p className="text-sm text-stone-600">{l.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-orange-500 py-16">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">
            無料で使い始められます
          </h2>
          <p className="text-orange-100 mb-8">
            登録はメールアドレスだけ。QRコードを印刷して配るだけで始められます。
          </p>
          <Link
            href="/admin/register"
            className="inline-block bg-white text-orange-500 px-8 py-3 rounded-xl font-bold hover:bg-orange-50 transition"
          >
            劇団・団体として登録する
          </Link>
        </div>
      </section>

      <footer className="text-center py-8 text-sm text-stone-400">
        © 2025 ホンネート
      </footer>
    </div>
  );
}
