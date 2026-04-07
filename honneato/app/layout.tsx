import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ホンネート — 演劇アンケート匿名化サービス",
  description:
    "気を使わず、本音で感想を書けるアンケートサービス。AIが完全に匿名化するので、誰にも特定されません。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
