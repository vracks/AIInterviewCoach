export interface AnswerScore {
  overallScore: number;
  technicalAccuracy: number;
  completeness: number;
  clarity: number;
  depth: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
}

export interface ScoreResponse {
  sessionId: string;
  score: AnswerScore;
}

export interface ImproveAnswerRequest {
  sessionId: string;
  originalAnswer: string;
}

export interface ImproveAnswerResponse {
  sessionId: string;
  improvedAnswer: string;
  explanation: string;
}

export interface SessionSummary {
  averageScore: number;
  questions: QuestionBreakdown[];
  topStrengths: string[];
  areasToImprove: string[];
  overallFeedback: string;
}

export interface QuestionBreakdown {
  question: string;
  answer: string;
  score: AnswerScore;
}
