export type YouTubeChannelInfo = {
  channelId: string;
  title: string;
  url: string;
};

export type YouTubeRecentVideo = {
  videoId: string;
  title: string;
  url: string;
  publishedAt: string;
  thumbnailUrl?: string;
};
