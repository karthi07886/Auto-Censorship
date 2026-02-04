export type Category = 'blood' | 'weapons' | 'nudity' | 'text' | 'symbols' | 'violence';

export interface Preferences {
  blurType: 'blur' | 'pixelate' | 'blackout';
  intensity: number; // 1-50
  categories: Record<Category, boolean>;
  autoProcess: boolean;
}

export interface BoundingBox {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

export interface Detection {
  id: string;
  label: string;
  category: Category;
  score: number;
  box: BoundingBox;
}

export interface AnalysisResult {
  detections: Detection[];
  processedAt: string;
}

export type ProcessingStatus = 'idle' | 'uploading' | 'analyzing' | 'complete' | 'error';
