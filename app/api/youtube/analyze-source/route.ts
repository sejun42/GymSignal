import { NextResponse } from "next/server";
import type { TranscriptItem } from "@/lib/extraction/types";
import { buildTranscriptSourceAnalysis } from "@/lib/sources/transcriptAnalyzer";
import { fetchAutoCaptionTranscript } from "@/lib/youtube/captions";
import { fetchRecentVideos, resolveYouTubeChannel } from "@/lib/youtube/rss";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function toUserFacingCaptionError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);

  if (message.includes("429")) {
    return "YouTube 자막 요청 제한으로 이번 영상의 자막을 가져오지 못했습니다.";
  }

  if (message.includes("no subtitles") || message.includes("There are no subtitles")) {
    return "공개 자동자막을 찾지 못했습니다.";
  }

  if (message.includes("timed out")) {
    return "자막 추출 시간이 초과됐습니다.";
  }

  return "자막 추출에 실패했습니다.";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");

  if (!url) {
    return NextResponse.json({ error: "url query is required" }, { status: 400 });
  }

  try {
    const channel = await resolveYouTubeChannel(url);
    const videos = await fetchRecentVideos(channel.channelId, 5);
    const videoTranscripts = [];

    for (const video of videos) {
      let transcript: TranscriptItem[] = [];
      let unavailableReason: string | undefined;

      try {
        transcript = await fetchAutoCaptionTranscript(video.videoId);
        if (transcript.length === 0) {
          unavailableReason = "공개 자동자막을 찾지 못했습니다.";
        }
      } catch (error) {
        unavailableReason = toUserFacingCaptionError(error);
      }

      videoTranscripts.push({
        video,
        transcript,
        unavailableReason
      });
    }

    const analysis = buildTranscriptSourceAnalysis({ channel, videos }, videoTranscripts);

    return NextResponse.json(analysis);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "YouTube source analysis failed"
      },
      { status: 400 }
    );
  }
}
