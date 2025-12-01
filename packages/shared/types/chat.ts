export type ChatMessageType = 'system' | 'user';

export interface ChatMessage {
  id: string;
  author: string;
  content: string;
  type: ChatMessageType;
  timestamp: number;
}

export interface OutgoingMessagePayload {
  author?: string;
  content: string;
}
