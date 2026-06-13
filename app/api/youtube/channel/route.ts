import { NextResponse } from "next/server";
import { fetchRecentVideos, resolveYouTubeChannel } from "@/lib/youtube/rss";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");

  if (!url) {
    return NextResponse.json({ error: "url query is required" }, { status: 400 });
  }

  try {
    const channel = await resolveYouTubeChannel(url);
    const videos = await fetchRecentVideos(channel.channelId, 5);

    return NextResponse.json({
      channel,
      videos
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "YouTube source lookup failed"
      },
      { status: 400 }
    );
  }
}
