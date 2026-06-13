import type { BodyPart, Creator, Tip, TipCategory } from "@/lib/types";
import type { SourceAnalysisResult, TrackedSource, YouTubeChannelLookupResult } from "@/lib/sources/types";
import type { YouTubeRecentVideo } from "@/lib/youtube/types";

const sourceAvatarUrl = "/mock/creator-source.svg";

function normalize(value: string) {
  return value.toLowerCase();
}

function classifyVideo(title: string): {
  category: TipCategory;
  bodyParts: BodyPart[];
  exercises: string[];
  tipTypes: string[];
  tags: string[];
  startSec: number;
  shortText: string;
} {
  const text = normalize(title);

  if (/leg|squat|quad|hamstring|calf|glute|하체|스쿼트|레그|종아리/.test(text)) {
    return {
      category: "루틴",
      bodyParts: ["하체", "사두", "햄스트링"],
      exercises: ["하체 루틴"],
      tipTypes: ["초기 분류", "루틴", "원본 확인 필요"],
      tags: ["하체", "루틴", "초기분류"],
      startSec: 0,
      shortText:
        "최근 업로드 제목 기준으로 하체 루틴 영상으로 우선 분류했습니다. 자막 분석을 붙이면 운동별 팁 카드로 더 잘게 나눌 수 있습니다."
    };
  }

  if (/chest|bench|press|incline|fly|가슴|벤치|인클라인/.test(text)) {
    return {
      category: "운동 팁",
      bodyParts: ["가슴", "상부가슴"],
      exercises: ["가슴 운동"],
      tipTypes: ["초기 분류", "프레스", "원본 확인 필요"],
      tags: ["가슴", "프레스", "초기분류"],
      startSec: 0,
      shortText:
        "최근 업로드 제목 기준으로 가슴/프레스 계열 영상으로 우선 분류했습니다. 실제 팁 추출은 자막 분석 단계에서 확정됩니다."
    };
  }

  if (/back|row|pulldown|lat|등|로우|렛풀|광배/.test(text)) {
    return {
      category: "운동 팁",
      bodyParts: ["등", "광배"],
      exercises: ["등 운동"],
      tipTypes: ["초기 분류", "등 타겟", "원본 확인 필요"],
      tags: ["등", "광배", "초기분류"],
      startSec: 0,
      shortText:
        "최근 업로드 제목 기준으로 등 운동 영상으로 우선 분류했습니다. 자막 분석을 붙이면 팔꿈치 경로와 타겟 큐를 분리할 수 있습니다."
    };
  }

  if (/shoulder|delt|raise|어깨|사레레|레이즈/.test(text)) {
    return {
      category: "운동 팁",
      bodyParts: ["어깨", "측면삼각근"],
      exercises: ["어깨 운동"],
      tipTypes: ["초기 분류", "자세 큐", "원본 확인 필요"],
      tags: ["어깨", "레이즈", "초기분류"],
      startSec: 0,
      shortText:
        "최근 업로드 제목 기준으로 어깨 운동 영상으로 우선 분류했습니다. 실제 추출 단계에서 자세 큐와 세트법을 분리할 수 있습니다."
    };
  }

  if (/diet|cut|meal|nutrition|식단|다이어트|커팅/.test(text)) {
    return {
      category: "식단",
      bodyParts: ["식단"],
      exercises: ["식단 관리"],
      tipTypes: ["초기 분류", "영양", "원본 확인 필요"],
      tags: ["식단", "다이어트", "초기분류"],
      startSec: 0,
      shortText:
        "최근 업로드 제목 기준으로 식단/다이어트 관련 영상으로 우선 분류했습니다. 상세 분석에서는 식단 전략과 운동 강도 조절을 나눌 수 있습니다."
    };
  }

  return {
    category: "이론",
    bodyParts: ["하체"],
    exercises: ["훈련 인사이트"],
    tipTypes: ["초기 분류", "원본 확인 필요"],
    tags: ["영상분석", "초기분류", "원본확인"],
    startSec: 0,
    shortText:
      "최근 업로드 제목만으로는 구체 운동을 확정하기 어려워 훈련 인사이트 후보로 분류했습니다. 자막 분석 후 팁 단위로 재분류가 필요합니다."
  };
}

export function buildSourceAnalysis(result: YouTubeChannelLookupResult): SourceAnalysisResult {
  const sourceId = `source_${result.channel.channelId}`;
  const now = new Date().toISOString();
  const source: TrackedSource = {
    id: sourceId,
    channelId: result.channel.channelId,
    name: result.channel.title,
    channelUrl: result.channel.url,
    addedAt: now,
    lastAnalyzedAt: now,
    latestVideoId: result.videos[0]?.videoId,
    recentVideos: result.videos
  };

  const creator: Creator = {
    id: sourceId,
    name: result.channel.title,
    handle: `@${result.channel.title.replace(/\s+/g, "")}`,
    avatarUrl: sourceAvatarUrl,
    channelUrl: result.channel.url,
    sourceType: "youtube",
    specialties: ["최근 업로드", "자동 분류", "YouTube source"],
    description:
      "사용자가 지정한 YouTube 채널입니다. 최근 업로드를 가져와 메타데이터 기반 초기 분류 카드로 변환했습니다.",
    isOfficial: false
  };

  const tips = result.videos.map((video, index) => buildTipFromVideo(video, creator, index));

  return {
    source,
    creator,
    tips
  };
}

function buildTipFromVideo(video: YouTubeRecentVideo, creator: Creator, index: number): Tip {
  const classification = classifyVideo(video.title);
  const startSec = classification.startSec;

  return {
    id: `generated_${creator.id}_${video.videoId}`,
    title: `${video.title} - ${classification.tags[0]} 후보`,
    creatorId: creator.id,
    creatorName: creator.name,
    creatorHandle: creator.handle,
    creatorAvatarUrl: creator.avatarUrl,
    videoId: video.videoId,
    videoTitle: video.title,
    sourceUrl: video.url,
    thumbnailUrl: video.thumbnailUrl ?? `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`,
    startSec,
    endSec: startSec + 180,
    category: classification.category,
    bodyParts: classification.bodyParts,
    exercises: classification.exercises,
    tipTypes: classification.tipTypes,
    tags: classification.tags,
    shortText: classification.shortText,
    detailSummary:
      "이 카드는 최근 영상 5개 자동 수집 실험을 위한 초기 분류 결과입니다. 다음 단계에서는 자막과 LLM 분석으로 실제 팁 문장, 적용 방법, 주의사항을 생성합니다.",
    applicationSteps: [
      "영상 제목과 업로드 메타데이터로 우선 분류한다.",
      "자막이 확보되면 광고/잡담 구간을 제외하고 운동 팁 후보를 나눈다.",
      "확정된 팁만 피드 카드로 다시 저장한다."
    ],
    targetUsers: ["새 유튜버를 등록한 직후 최근 업로드를 빠르게 훑고 싶은 사용자"],
    cautions: ["현재 카드는 제목 기반 초기 분류라 실제 운동 팁 확정 결과가 아닙니다."],
    visualRequired: true,
    confidence: Math.max(0.52, 0.68 - index * 0.03),
    createdAt: video.publishedAt || new Date().toISOString()
  };
}
