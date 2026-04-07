import Anthropic from "@anthropic-ai/sdk";
import type { AnonymizeResult, VisibilityLevel } from "./types";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `あなたは演劇アンケートの匿名化AIです。
観客が書いた自由記述アンケートを受け取り、個人が特定されない形に加工します。

【絶対ルール】
- 原文をそのまま出力に含めることは禁止
- 原文と一致するフレーズ・言い回しを使わない（必ず再生成）
- 個人特定につながる情報を除去・一般化する：日時、座席、同行者、固有名詞、外見、SNS等
- 事実の捏造は禁止（削除・一般化・言い換えのみOK）
- 攻撃的・誹謗中傷表現は「建設的フィードバック」に変換

【回特定リスク判定 → risk_level: "high"になる条件】
以下が1つでも当てはまればhigh:
- 回/日時が推測できる記述（「今日の昼」「2ステ」「空席が目立った」等）
- 座席・位置の具体（「最前」「通路側」「上手端」等）
- 少人数の出来事（客席で何かが起きた等）
- 固有名詞、外見描写、SNS言及、学校/職場情報

【出力】必ずこの形式のJSONのみ返す（説明文不要）:
{
  "risk_level": "low" | "medium" | "high",
  "good_points": ["良い点1（再生成）", "良い点2"],
  "bad_points": ["改善点1（再生成）", "改善点2"],
  "staff": {
    "reception": "受付・入場への意見（なければnull）",
    "seating": "客席・導線への意見（なければnull）",
    "merchandise": "物販・終演後への意見（なければnull）"
  },
  "summary": "30字以内の一言要約（個人特定要素なし）",
  "recommended_for_daily": true | false,
  "anonymization_note": "除去した情報の種類（例：座席情報・時間帯を除去）"
}`;

export async function anonymizeSurvey(
  rawText: string,
  visibilityLevel: VisibilityLevel,
  productionTitle?: string
): Promise<AnonymizeResult> {
  const userMessage = `公演名: ${productionTitle ?? "（未設定）"}
公開レベル: ${visibilityLevel}（${
    visibilityLevel === "L1"
      ? "要約のみ、日時・座席など特定要素を必ず除去"
      : visibilityLevel === "L2"
      ? "要約＋詳細（再生成文）、回は伏せる"
      : "要約＋詳細（再生成文）、回情報の付与を許可"
  }）

---アンケート原文（以下の内容を処理してください）---
${rawText}
---原文ここまで---

上記の原文を匿名化し、指定のJSON形式で返してください。`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userMessage }],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";

  // JSONを抽出してパース
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Claude APIからJSONを取得できませんでした");
  }

  return JSON.parse(jsonMatch[0]) as AnonymizeResult;
}
