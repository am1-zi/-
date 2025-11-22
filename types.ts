export interface ShootingScene {
  time: string;
  visual: string;
  audio: string;
  camera: string;
  thumbnail?: string; // Base64 data URL of the frame
}

export interface ScriptAnalysisResult {
  transcript: string;
  shooting_script: ShootingScene[];
  summary?: string;
  title_suggestions?: string[];
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  fileName?: string;
  result: ScriptAnalysisResult;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  ANALYZING = 'ANALYZING',
  EXTRACTING_FRAMES = 'EXTRACTING_FRAMES',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR',
}