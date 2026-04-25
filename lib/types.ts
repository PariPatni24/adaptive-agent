export type UrgencyLevel = "low" | "medium" | "high";

export interface AnalysisResult {
  intent: string;
  tone: string;
  urgency: UrgencyLevel;
  extracted_outcome: string;
  response_style: string;
  reply: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequest {
  message: string;
  history: ChatMessage[];
}

export interface DisplayMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  analysis?: AnalysisResult;
  timestamp: Date;
}
