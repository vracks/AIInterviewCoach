export type InterviewRole = 'JAVA_DEVELOPER' | 'BACKEND_ENGINEER' | 'ML_ENGINEER';
export type DifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD';

export interface StartInterviewRequest {
  role: InterviewRole;
  difficulty: DifficultyLevel;
}

export interface StartInterviewResponse {
  sessionId: string;
  firstQuestion: string;
  role: InterviewRole;
  difficulty: DifficultyLevel;
}

export interface RoleOption {
  value: InterviewRole;
  label: string;
  description: string;
  icon: string;
}

export interface DifficultyOption {
  value: DifficultyLevel;
  label: string;
  description: string;
}
