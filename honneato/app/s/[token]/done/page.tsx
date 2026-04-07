import Link from "next/link";

export default function DonePage() {
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4">
      <div className="max-w-sm w-full text-center">
        <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-4xl">✅</span>
        </div>
        <h1 className="text-2xl font-bold text-stone-800 mb-3">
          ありがとうございました
        </h1>
        <p className="text-stone-500 leading-relaxed mb-8">
          あなたの感想は匿名化されました。
          <br />
          原文はすでに削除されています。
          <br />
          劇団には誰が書いたかわかりません。
        </p>
        <div className="bg-orange-50 rounded-xl p-4 mb-8 text-sm text-orange-700">
          本音を書いていただき、本当にありがとうございます。
          あなたの声が、より良い舞台づくりにつながります。
        </div>
        <Link
          href="/"
          className="text-sm text-stone-400 hover:text-stone-600 transition"
        >
          ホンネートについて知る →
        </Link>
      </div>
    </div>
  );
}
