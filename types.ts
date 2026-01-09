export interface ChatMessage {
  id: string;
  date: string;
  time: string;
  author: string;
  content: string;
  isSystem: boolean;
}

export interface ChatStats {
  totalMessages: number;
  participants: string[];
  dateRange: {
    start: string | null;
    end: string | null;
  };
}

export interface AiInsight {
  summary: string;
  mainTopics: string[];
  sentiment: 'Positive' | 'Neutral' | 'Negative' | 'Mixed';
  actionableItems: string[];
  funFact: string;
}

export enum ParseStatus {
  IDLE = 'IDLE',
  PARSING = 'PARSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export enum AiStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}