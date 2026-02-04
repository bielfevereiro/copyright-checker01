
export interface CopyrightResult {
  isCopyrighted: 'YES' | 'NO' | 'UNKNOWN';
  songName: string;
  artist: string;
  owner: string;
  labels: string[];
  licensingInfo: string;
  confidence: number;
  sources: Array<{ title: string; uri: string }>;
  analysisReasoning: string;
  riskScore: number; // 0 to 100
  riskLevel: 'Low' | 'Medium' | 'High';
}

export enum Platform {
  YOUTUBE = 'YouTube',
  INSTAGRAM = 'Instagram',
  TIKTOK = 'TikTok',
  OTHER = 'Other'
}

export type View = 'home' | 'about' | 'privacy' | 'terms' | 'contact';
