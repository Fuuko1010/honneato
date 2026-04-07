-- =============================================
-- ホンネート データベーススキーマ
-- Supabase の SQL Editor に貼り付けて実行してください
-- =============================================

-- 劇団・団体テーブル
create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text not null,
  slug text unique not null,        -- URLに使う識別子 (例: gekidan-xxx)
  password_hash text not null default '',  -- SHA-256ハッシュ
  created_at timestamptz default now()
);

-- 公演テーブル
create table if not exists productions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id) on delete cascade,
  title text not null,
  venue text,
  start_date date,
  end_date date,
  survey_token text unique not null default encode(gen_random_bytes(16), 'hex'),
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 回（ショータイム）テーブル
create table if not exists showtimes (
  id uuid primary key default gen_random_uuid(),
  production_id uuid references productions(id) on delete cascade,
  show_date date not null,
  show_time time not null,
  label text,  -- 例: "4/7 19:00回"
  created_at timestamptz default now()
);

-- 匿名化済み回答テーブル
-- ※ 原文（raw_text）はここには保存されない。API処理後に即破棄。
create table if not exists anonymized_entries (
  id uuid primary key default gen_random_uuid(),
  production_id uuid references productions(id) on delete cascade,
  visibility_level text check (visibility_level in ('L1', 'L2', 'L3')) not null,
  risk_level text check (risk_level in ('low', 'medium', 'high')) not null default 'low',
  summary text,                    -- 30字以内の要約
  good_points text[],              -- 良い点（配列）
  bad_points text[],               -- 改善点（配列）
  staff_reception text,            -- スタッフ: 受付・入場
  staff_seating text,              -- スタッフ: 客席・導線
  staff_merchandise text,          -- スタッフ: 物販・終演後
  include_in_daily boolean default false,   -- 日次通知に含める
  include_in_final boolean default false,   -- 終演後総評に含める
  anonymization_note text,         -- 除去した情報のメモ（内部用）
  submitted_at timestamptz default now()
);

-- 日次レポートテーブル（生成済みキャッシュ）
create table if not exists daily_reports (
  id uuid primary key default gen_random_uuid(),
  production_id uuid references productions(id) on delete cascade,
  report_date date not null,
  good_summary text[],
  bad_summary text[],
  staff_summary jsonb,
  response_count integer default 0,
  created_at timestamptz default now(),
  unique(production_id, report_date)
);

-- 終演後総評テーブル
create table if not exists final_reports (
  id uuid primary key default gen_random_uuid(),
  production_id uuid references productions(id) on delete cascade,
  overall_summary text,
  good_points jsonb,     -- カテゴリ別まとめ
  bad_points jsonb,
  staff_summary jsonb,
  total_count integer default 0,
  created_at timestamptz default now()
);

-- インデックス
create index if not exists idx_productions_token on productions(survey_token);
create index if not exists idx_entries_production on anonymized_entries(production_id);
create index if not exists idx_entries_daily on anonymized_entries(production_id, include_in_daily);
create index if not exists idx_daily_reports on daily_reports(production_id, report_date);

-- RLS（行レベルセキュリティ）はサービスロールキーを使う前提で無効
alter table companies disable row level security;
alter table productions disable row level security;
alter table showtimes disable row level security;
alter table anonymized_entries disable row level security;
alter table daily_reports disable row level security;
alter table final_reports disable row level security;
