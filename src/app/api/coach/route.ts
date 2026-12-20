import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface CoachBody {
  summary?: {
    pocketMoney?: number;
    savingsTarget?: number;
    totalSpent?: number;
    remaining?: number;
    daysLeft?: number;
    byCategory?: { category?: string; amount?: number }[];
  };
  question?: string;
  fallbackTips?: { title?: string; detail?: string }[];
}

function num(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.round(value) : 0;
}

function text(value: unknown, max = 400): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function offline(body: CoachBody) {
  const tips = (Array.isArray(body.fallbackTips) ? body.fallbackTips : [])
    .filter((t) => typeof t?.title === "string" && typeof t?.detail === "string")
    .slice(0, 3)
    .map((t) => ({ title: text(t.title, 120), detail: text(t.detail, 300) }));
  return NextResponse.json({ tips, mode: "offline" as const });
}

export async function POST(request: Request) {
  let body: CoachBody = {};
  try {
    body = (await request.json()) as CoachBody;
  } catch {
    return offline(body);
  }

  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) return offline(body);

  const baseUrl = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
  const model = process.env.AI_MODEL || "gpt-4o-mini";

  const categories = (Array.isArray(body.summary?.byCategory) ? body.summary.byCategory : [])
    .map((c) => `${text(c.category, 30) || "Other"}: Rs ${num(c.amount)}`)
    .join(", ");

  const facts = [
    `Pocket money: Rs ${num(body.summary?.pocketMoney)}`,
    `Savings target: Rs ${num(body.summary?.savingsTarget)}`,
    `Total spent: Rs ${num(body.summary?.totalSpent)}`,
    `Remaining: Rs ${num(body.summary?.remaining)}`,
    `Days left in month: ${num(body.summary?.daysLeft)}`,
    categories ? `Spent per category: ${categories}` : "No expenses logged yet.",
  ].join("\n");

  const question = text(body.question, 300);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0.4,
        max_tokens: 400,
        messages: [
          {
            role: "system",
            content:
              "You are a friendly money coach for Indian students. Use Indian rupees (Rs) and short, practical advice. " +
              "You get only aggregate totals, never personal data. Reply with JSON only: " +
              '{"tips":[{"title":"short title","detail":"1-2 sentences with exact rupee amounts"}]} with exactly 3 tips. ' +
              "Do not give investment advice or mention that you are an AI.",
          },
          {
            role: "user",
            content: question
              ? `My budget this month:\n${facts}\n\nMy question: ${question}`
              : `My budget this month:\n${facts}\n\nGive me 3 tips to save more this month.`,
          },
        ],
      }),
    });

    if (!response.ok) return offline(body);

    const data = (await response.json()) as { choices?: { message?: { content?: unknown } }[] };
    const content = typeof data.choices?.[0]?.message?.content === "string" ? data.choices[0].message.content : "";
    const jsonText = content.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(jsonText) as { tips?: { title?: unknown; detail?: unknown }[] };
    const tips = (Array.isArray(parsed.tips) ? parsed.tips : [])
      .filter((t) => typeof t?.title === "string" && typeof t?.detail === "string")
      .slice(0, 3)
      .map((t) => ({ title: text(t.title, 120), detail: text(t.detail, 300) }));

    if (tips.length === 0) return offline(body);
    return NextResponse.json({ tips, mode: "ai" as const });
  } catch {
    return offline(body);
  } finally {
    clearTimeout(timeout);
  }
}
