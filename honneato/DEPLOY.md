# ホンネート デプロイ手順

コードは書かなくてOKです。この手順通りに進めてください。

---

## 必要なもの（事前準備）

- [ ] GitHubアカウント（持っている）
- [ ] Anthropic APIキー（まだ）→ 下記「Step 0」参照
- [ ] Supabaseアカウント（まだなら無料で作れます）

---

## Step 0｜Anthropic APIキーを取得する

1. https://console.anthropic.com/ を開く
2. Googleアカウントでサインアップ
3. 左メニュー「API Keys」→「Create Key」
4. 名前は何でもOK（例: honneato）
5. 表示されたキー（`sk-ant-api03-...`）をコピーして保存

> ⚠️ キーは一度しか表示されません。必ずメモしてください。

---

## Step 1｜Supabaseでデータベースを作る

1. https://supabase.com/ を開く
2. 「Start your project」→ GitHubでサインアップ
3. 「New project」をクリック
   - Name: `honneato`（なんでもOK）
   - Database Password: 安全なパスワードを設定（メモしておく）
   - Region: `Northeast Asia (Tokyo)` を選択
4. プロジェクトが作成されるまで待つ（1〜2分）
5. 左メニュー「SQL Editor」を開く
6. `supabase/schema.sql` の中身を全コピーして貼り付け → 「Run」をクリック
7. 左メニュー「Project Settings」→「API」を開く
   - `Project URL` → コピー → メモ
   - `anon public` キー → コピー → メモ
   - `service_role` キー → コピー → メモ（⚠️ 外部に漏らさないこと）

---

## Step 2｜GitHubにコードをアップロードする

1. https://github.com/ を開く
2. 右上「+」→「New repository」
   - Repository name: `honneato`
   - Public / Private はどちらでもOK
   - 「Create repository」をクリック
3. 作成されたページの指示に従いコードをアップロード
   （「uploading an existing file」リンクから honneato フォルダをドラッグ＆ドロップ）

---

## Step 3｜Vercelにデプロイする

1. https://vercel.com/ を開く
2. 「Continue with GitHub」でサインアップ
3. 「Add New Project」→ GitHubの `honneato` リポジトリを選択
4. 「Environment Variables」に以下を入力：

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Step1でメモしたProject URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Step1でメモしたanon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Step1でメモしたservice_role key |
| `ANTHROPIC_API_KEY` | Step0でメモしたAPIキー |
| `ADMIN_JWT_SECRET` | 自分で考えた32文字以上のランダム文字列 |

5. 「Deploy」をクリック
6. デプロイ完了後、URLが発行されます（例: `https://honneato.vercel.app`）

---

## デプロイ完了後の使い方

### 劇団が使う場合
1. `https://あなたのURL/admin/register` を開く
2. 劇団名・メール・パスワードを登録
3. 「公演を追加」で公演を作成
4. QRコードが自動生成される → 印刷して配布

### 観客が使う場合
- QRコードをスマホで読む → アンケート入力 → 送信
- 処理後すぐに原文は削除される

---

## ローカルで試す場合（開発環境）

```bash
# 1. honneato フォルダに移動
cd honneato

# 2. .env.local を作成
cp .env.example .env.local
# → .env.local を開いて各値を入力

# 3. パッケージをインストール
npm install

# 4. 起動
npm run dev
```

ブラウザで http://localhost:3000 を開く。
