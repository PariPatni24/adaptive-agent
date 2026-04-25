import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { SYSTEM_PROMPT, buildUserPrompt } from "@/lib/prompts";
import { ChatRequest, AnalysisResult, ChatMessage } from "@/lib/types";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const MODEL = process.env.GROQ_MODEL || "llama-3.1-8b-instant";
const MAX_HISTORY = 6; // Keep last 6 messages (3 turns) to stay within context limits

function extractJSON(raw: string): AnalysisResult | null {
  // Try direct parse first
  try {
    const parsed = JSON.parse(raw.trim());
    return validateShape(parsed);
  } catch {
    // Try extracting JSON from within the string
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]);
        return validateShape(parsed);
      } catch {
        return null;
      }
    }
    return null;
  }
}

function validateShape(obj: unknown): AnalysisResult | null {
  if (!obj || typeof obj !== "object") return null;
  const o = obj as Record<string, unknown>;

  const urgency = String(o.urgency || "").toLowerCase();
  const validUrgency = ["low", "medium", "high"].includes(urgency)
    ? (urgency as "low" | "medium" | "high")
    : "low";

  if (!o.reply || typeof o.reply !== "string") return null;

  return {
    intent: typeof o.intent === "string" ? o.intent : "unknown",
    tone: typeof o.tone === "string" ? o.tone : "neutral",
    urgency: validUrgency,
    extracted_outcome:
      typeof o.extracted_outcome === "string"
        ? o.extracted_outcome
        : "Not specified",
    response_style:
      typeof o.response_style === "string"
        ? o.response_style
        : "standard",
    reply: o.reply as string,
  };
}

function fallbackResult(raw: string): AnalysisResult {
  // Best-effort fallback when JSON parsing completely fails
  return {
    intent: "unknown",
    tone: "neutral",
    urgency: "low",
    extracted_outcome: "Could not extract",
    response_style: "standard",
    reply:
      raw.length > 10
        ? raw.replace(/```json?|```/g, "").trim()
        : "I'm sorry, I encountered an issue processing your request. Please try again.",
  };
}

export async function POST(req: NextRequest) {
  try {
    const body: ChatRequest = await req.json();
    const { message, history = [] } = body;

    // Validate input
    if (!message || typeof message !== "string" || message.trim().length === 0) {
      return NextResponse.json(
        { error: "Message cannot be empty" },
        { status: 400 }
      );
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is not configured" },
        { status: 500 }
      );
    }

    // Build conversation history (trimmed)
    const trimmedHistory: ChatMessage[] = history.slice(-MAX_HISTORY);

    const messages: Groq.Chat.ChatCompletionMessageParam[] = [
      { role: "system", content: SYSTEM_PROMPT },
      ...trimmedHistory.map((msg) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      })),
      { role: "user", content: buildUserPrompt(message.trim()) },
    ];

    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 1024,
    });

    const rawContent = completion.choices[0]?.message?.content || "";

    const parsed = extractJSON(rawContent);
    const result: AnalysisResult = parsed || fallbackResult(rawContent);

    return NextResponse.json(result);
  } catch (error: unknown) {
    console.error("Chat API error:", error);

    const message =
      error instanceof Error ? error.message : "An unexpected error occurred";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
