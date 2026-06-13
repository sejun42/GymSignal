import type { Creator, Tip } from "@/lib/types";
import type { YouTubeChannelInfo, YouTubeRecentVideo } from "@/lib/youtube/types";

export type TrackedSource = {
  id: string;
  channelId: string;
  name: string;
  channelUrl: string;
  addedAt: string;
  lastAnalyzedAt?: string;
  latestVideoId?: string;
  recentVideos: YouTubeRecentVideo[];
};

export type SourceAnalysisResult = {
  source: TrackedSource;
  creator: Creator;
  tips: Tip[];
};

export type YouTubeChannelLookupResult = {
  channel: YouTubeChannelInfo;
  videos: YouTubeRecentVideo[];
};
