
export type Difficulty = "easy" | "medium" | "hard";
export type GameState = "start" | "quiz" | "results"; 

export interface Question {
  id: number; 
  question: string;
  options: string[];
  correctAnswer: number; 
  difficulty: Difficulty;
  originalCorrect?: string; 
}

export interface OpenTdbQuestion {
  category: string;
  type: string;
  difficulty: Difficulty;
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
}

export interface OpenTdbResponse {
  response_code: number;
  results: OpenTdbQuestion[];
}