export type Mode = 'interview' | 'lecture' | 'qa' | 'language' | 'meditation';

export interface SessionConfig {
  mode: Mode;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  language: 'English' | 'Hindi';
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface SessionHistory {
  id: string;
  config: SessionConfig;
  messages: Message[];
  feedback?: string;
  timestamp: number;
}
