export interface User {
  uid: string;
  coins: number;
  dailyGenerationsUsed: number;
  adCooldowns: (number | null)[];
  lastLoginDate: string; // ISO string
  captionHistory: GeneratedCaption[];
  imageHistory: ProcessedImage[];
  name: string;
  profilePicture: string | null;
}

export interface GeneratedCaption {
  id: string;
  topic: string;
  caption_primary: string;
  variants: string[];
  emojis: string[];
  hashtags: string[];
  timestamp: string;
}

export interface ProcessedImage {
  id: string;
  original: string; // base64
  processed: string; // base64
  tool: ToolType;
  timestamp: string;
}

export interface CoinPack {
    coins: number;
    price: number;
}

export type ToolType = 'upscale' | 'remove-bg' | 'text-to-image';
export type ActionType = 'caption' | ToolType;

export interface CanPerformActionResult {
    canProceed: boolean;
    cost: number;
    isFree: boolean;
}

export type ModalType = null | 'coins' | 'payment';