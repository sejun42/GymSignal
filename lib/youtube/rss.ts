import type { YouTubeChannelInfo, YouTubeRecentVideo } from "@/lib/youtube/types";

function decodeXml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function firstMatch(value: string, pattern: RegExp): string | undefined {
  const match = value.match(pattern);
  return match?.[1] ? decodeXml(match[1].trim()) : undefined;
}

function extractChannelId(input: string): string | undefined {
  const trimmed = input.trim();

  if (/^UC[a-zA-Z0-9_-]{20,}$/.test(trimmed)) {
    return trimmed;
  }

  return (
    trimmed.match(/youtube\.com\/channel\/(UC[a-zA-Z0-9_-]{20,})/)?.[1] ??
    trimmed.match(/channel_id=(UC[a-zA-Z0-9_-]{20,})/)?.[1]
  );
}

function extractHandle(input: string): string | undefined {
  const trimmed = input.trim();

  if (trimmed.startsWith("@")) {
    return trimmed.slice(1);
  }

  return trimmed.match(/youtube\.com\/@([^/?#]+)/)?.[1];
}

async function fetchText(url: string) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "LiftFeed local MVP"
    },
    next: {
      revalidate: 300
    }
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.text();
}

async function resolveVideoAuthorUrl(videoUrl: string): Promise<string | undefined> {
  const oembed = new URL("https://www.youtube.com/oembed");
  oembed.searchParams.set("url", videoUrl);
  oembed.searchParams.set("format", "json");

  const response = await fetch(oembed, {
    headers: {
      "user-agent": "LiftFeed local MVP"
    },
    next: {
      revalidate: 300
    }
  });

  if (!response.ok) {
    return undefined;
  }

  const data = (await response.json()) as { author_url?: string };
  return data.author_url;
}

async function resolveChannelIdFromPage(channelUrl: string): Promise<string | undefined> {
  const html = await fetchText(channelUrl);

  return (
    html.match(/"channelId":"(UC[a-zA-Z0-9_-]{20,})"/)?.[1] ??
    html.match(/"externalId":"(UC[a-zA-Z0-9_-]{20,})"/)?.[1] ??
    html.match(/<meta itemprop="channelId" content="(UC[a-zA-Z0-9_-]{20,})">/)?.[1] ??
    html.match(/\/feeds\/videos\.xml\?channel_id=(UC[a-zA-Z0-9_-]{20,})/)?.[1]
  );
}

export async function resolveYouTubeChannel(input: string): Promise<YouTubeChannelInfo> {
  const directChannelId = extractChannelId(input);
  let channelId = directChannelId;
  let sourceUrl = input.trim();

  if (!channelId) {
    const handle = extractHandle(input);
    if (handle) {
      sourceUrl = `https://www.youtube.com/@${handle}`;
      channelId = await resolveChannelIdFromPage(sourceUrl);
    }
  }

  if (!channelId && /youtu\.be|youtube\.com\/watch/.test(input)) {
    const authorUrl = await resolveVideoAuthorUrl(input);
    if (authorUrl) {
      sourceUrl = authorUrl;
      channelId = await resolveChannelIdFromPage(authorUrl);
    }
  }

  if (!channelId) {
    throw new Error("채널 ID를 찾지 못했습니다. /channel/UC... URL이나 @handle을 입력해보세요.");
  }

  const feed = await fetchText(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`);
  const title = firstMatch(feed, /<title>([^<]+)<\/title>/) ?? "YouTube Source";

  return {
    channelId,
    title: title.replace(/^YouTube video feed$/, "YouTube Source"),
    url: `https://www.youtube.com/channel/${channelId}`
  };
}

export async function fetchRecentVideos(channelId: string, maxResults = 5): Promise<YouTubeRecentVideo[]> {
  const feed = await fetchText(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`);
  const entries = feed.match(/<entry>[\s\S]*?<\/entry>/g) ?? [];

  return entries.slice(0, maxResults).map((entry) => {
    const videoId = firstMatch(entry, /<yt:videoId>([^<]+)<\/yt:videoId>/) ?? "";
    const title = firstMatch(entry, /<title>([^<]+)<\/title>/) ?? "Untitled video";
    const publishedAt = firstMatch(entry, /<published>([^<]+)<\/published>/) ?? "";
    const url =
      firstMatch(entry, /<link rel="alternate" href="([^"]+)"/) ??
      `https://www.youtube.com/watch?v=${videoId}`;
    const thumbnailUrl = firstMatch(entry, /<media:thumbnail url="([^"]+)"/);

    return {
      videoId,
      title,
      url,
      publishedAt,
      thumbnailUrl
    };
  });
}
