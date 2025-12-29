
export enum Role {
  USER = 'user',
  ASSISTANT = 'assistant',
  SYSTEM = 'system'
}

// User interface for authentication data
export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: Date;
}

export interface TafseerReference {
  name: string;
  author: string;
  description: string;
  focus: string;
}
