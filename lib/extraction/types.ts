import type { TipCategory } from "@/lib/types";

export type TranscriptItem = {
  text: string;
  startSec: number;
  durationSec?: number;
};

export type ExtractTipsInput = {
  videoId: string;
  videoTitle: string;
  creatorId: string;
  creatorName: string;
  transcript: TranscriptItem[];
};

export type ExtractedTip = {
  id: string;
  creatorId: string;
  creatorName: string;
  videoId: string;
  videoTitle: string;
  startSec: number;
  endSec: number;
  category: TipCategory;
  bodyParts: string[];
  exercises: string[];
  tipTypes: string[];
  shortText: string;
  detailSummary: string;
  applicationSteps: string[];
  targetUsers: string[];
  cautions: string[];
  visualRequired: boolean;
  confidence: number;
};
