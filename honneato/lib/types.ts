export type VisibilityLevel = "L1" | "L2" | "L3";
export type RiskLevel = "low" | "medium" | "high";

export interface Production {
  id: string;
  company_id: string;
  title: string;
  venue: string | null;
  start_date: string | null;
  end_date: string | null;
  survey_token: string;
  is_active: boolean;
  created_at: string;
}

export interface Showtime {
  id: string;
  production_id: string;
  show_date: string;
  show_time: string;
  label: string | null;
}

export interface AnonymizedEntry {
  id: string;
  production_id: string;
  visibility_level: VisibilityLevel;
  risk_level: RiskLevel;
  summary: string | null;
  good_points: string[] | null;
  bad_points: string[] | null;
  staff_reception: string | null;
  staff_seating: string | null;
  staff_merchandise: string | null;
  include_in_daily: boolean;
  include_in_final: boolean;
  submitted_at: string;
}

export interface DailyReport {
  id: string;
  production_id: string;
  report_date: string;
  good_summary: string[];
  bad_summary: string[];
  staff_summary: {
    reception: string | null;
    seating: string | null;
    merchandise: string | null;
  };
  response_count: number;
  created_at: string;
}

export interface FinalReport {
  id: string;
  production_id: string;
  overall_summary: string;
  good_points: { theme: string; detail: string }[];
  bad_points: { theme: string; detail: string }[];
  staff_summary: {
    reception: string | null;
    seating: string | null;
    merchandise: string | null;
  };
  total_count: number;
  created_at: string;
}

// Claude APIが返す匿名化結果
export interface AnonymizeResult {
  risk_level: RiskLevel;
  good_points: string[];
  bad_points: string[];
  staff: {
    reception: string | null;
    seating: string | null;
    merchandise: string | null;
  };
  summary: string;
  recommended_for_daily: boolean;
  anonymization_note: string;
}
