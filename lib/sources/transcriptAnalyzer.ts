import type { TranscriptItem } from "@/lib/extraction/types";
import type { SourceAnalysisResult, TrackedSource, YouTubeChannelLookupResult } from "@/lib/sources/types";
import type { BodyPart, Creator, Tip, TipCategory } from "@/lib/types";
import type { YouTubeRecentVideo } from "@/lib/youtube/types";
import { secondsToTimestamp } from "@/lib/utils/time";

type VideoTranscript = {
  transcript: TranscriptItem[];
  unavailableReason?: string;
  video: YouTubeRecentVideo;
};

type CueTemplate = {
  applicationSteps: string[];
  bodyParts: BodyPart[];
  category: TipCategory;
  cautions: string[];
  exercises: string[];
  shortText: string;
  tags: string[];
  targetUsers: string[];
  tipTypes: string[];
  title: string;
};

type TranscriptChunk = {
  endSec: number;
  score: number;
  startSec: number;
  text: string;
};

const sourceAvatarUrl = "/mock/creator-source.svg";

const scoringKeywords = [
  "squat",
  "leg",
  "quad",
  "hamstring",
  "calf",
  "glute",
  "press",
  "row",
  "pulldown",
  "shoulder",
  "raise",
  "warm",
  "heavy",
  "set",
  "rep",
  "failure",
  "mindset",
  "work",
  "coach",
  "posture",
  "healthy",
  "balance",
  "stronger",
  "machine",
  "weight"
];

function includesAny(text: string, values: string[]) {
  return values.some((value) => text.includes(value));
}

function normalize(value: string) {
  return value.toLowerCase();
}

function chunkTranscript(transcript: TranscriptItem[], windowSec = 75): TranscriptChunk[] {
  const chunks = new Map<number, TranscriptChunk>();

  transcript.forEach((item) => {
    const bucketStart = Math.floor(item.startSec / windowSec) * windowSec;
    const existing =
      chunks.get(bucketStart) ??
      ({
        startSec: bucketStart,
        endSec: bucketStart + windowSec,
        text: "",
        score: 0
      } satisfies TranscriptChunk);

    existing.endSec = Math.max(existing.endSec, item.startSec + (item.durationSec ?? 4));
    existing.text = `${existing.text} ${item.text}`.trim();
    chunks.set(bucketStart, existing);
  });

  return Array.from(chunks.values())
    .map((chunk) => {
      const text = normalize(chunk.text);
      const keywordScore = scoringKeywords.reduce(
        (score, keyword) => score + (text.includes(keyword) ? 2 : 0),
        0
      );
      const densityScore = Math.min(6, Math.floor(chunk.text.length / 140));
      const noisePenalty = includesAny(text, ["music", "applause", "foreign"]) ? 2 : 0;

      return {
        ...chunk,
        score: keywordScore + densityScore - noisePenalty
      };
    })
    .filter((chunk) => chunk.text.length > 80)
    .sort((a, b) => b.score - a.score);
}

function cueFromText(text: string): CueTemplate {
  const lower = normalize(text);

  if (includesAny(lower, ["abductor", "hip flexor", "groin", "squat really deep", "deep squat", "bottom of the squat"])) {
    return {
      title: "딥 스쿼트 전에는 어덕터/고관절을 먼저 열기",
      category: "부상 방지",
      bodyParts: ["하체", "사두", "둔근"],
      exercises: ["스쿼트", "어덕터 워밍업"],
      tipTypes: ["자막 분석", "워밍업", "하단 안정성"],
      tags: ["스쿼트", "어덕터", "워밍업"],
      shortText:
        "자막 구간에서 깊게 앉는 스쿼트 전 고관절과 내전근을 먼저 풀어 하단 자세를 안정시키는 흐름이 확인됩니다.",
      applicationSteps: [
        "스쿼트 본세트 전 어덕터나 고관절 워밍업을 가볍게 넣는다.",
        "하단에서 골반과 무릎 경로가 흔들리지 않는지 확인한다.",
        "워밍업은 실패까지 가지 말고 안정감 확인용으로 끝낸다."
      ],
      targetUsers: ["딥 스쿼트 하단에서 자세가 무너지는 사람", "스미스 스쿼트에서 고관절이 타이트한 사람"],
      cautions: ["워밍업을 본운동처럼 몰아붙이면 본세트 퍼포먼스가 떨어질 수 있다."]
    };
  }

  if (includesAny(lower, ["bulgarian", "split squat", "one leg", "leg press", "balanced"])) {
    return {
      title: "편측 하체 운동은 원레그 프레스 힘으로 이어질 수 있음",
      category: "운동 팁",
      bodyParts: ["하체", "사두", "둔근"],
      exercises: ["불가리안 스플릿 스쿼트", "원레그 레그프레스"],
      tipTypes: ["자막 분석", "편측 운동", "좌우 밸런스"],
      tags: ["편측운동", "레그프레스", "하체밸런스"],
      shortText:
        "자막에서 불가리안 스플릿 스쿼트와 한쪽 다리 레그프레스의 힘 전이가 연결되어 언급됩니다.",
      applicationSteps: [
        "불가리안 스플릿 스쿼트의 좌우 반복 수 차이를 기록한다.",
        "원레그 레그프레스는 약한 쪽 기준으로 무게를 정한다.",
        "양쪽 깊이와 속도가 맞을 때만 중량을 올린다."
      ],
      targetUsers: ["하체 좌우 힘 차이가 큰 사람", "레그프레스에서 한쪽 안정성이 부족한 사람"],
      cautions: ["불안정한 머신에서 무리하게 중량을 올리면 무릎과 고관절 부담이 커질 수 있다."]
    };
  }

  if (includesAny(lower, ["calf", "calves"])) {
    return {
      title: "종아리는 생각날 때가 아니라 주간 루틴에 고정하기",
      category: "루틴",
      bodyParts: ["하체"],
      exercises: ["카프레이즈"],
      tipTypes: ["자막 분석", "운동 빈도", "약점 보완"],
      tags: ["종아리", "카프레이즈", "빈도"],
      shortText:
        "자막 구간에서 종아리 운동을 주간 루틴 안에 다시 고정하려는 내용이 확인됩니다.",
      applicationSteps: [
        "하체 루틴 안에 카프레이즈를 고정 항목으로 넣는다.",
        "세트 수보다 주간 노출 빈도를 먼저 안정화한다.",
        "여행이나 일정 변동 뒤에는 빠진 빈도부터 복구한다."
      ],
      targetUsers: ["종아리 운동을 자주 빼먹는 사람", "약점 부위를 꾸준히 넣고 싶은 사람"],
      cautions: ["빈도 증가 시 아킬레스건과 발목 피로를 함께 확인한다."]
    };
  }

  if (includesAny(lower, ["mindset", "entitled", "back to work", "champions", "should have won", "get better"])) {
    return {
      title: "결과 핑계보다 바로 다시 훈련으로 돌아가기",
      category: "이론",
      bodyParts: ["하체"],
      exercises: ["훈련 마인드셋"],
      tipTypes: ["자막 분석", "마인드셋", "경쟁"],
      tags: ["마인드셋", "훈련태도", "경쟁"],
      shortText:
        "자막 구간에서 원하는 결과가 나오지 않아도 억울함에 머무르지 말고 다시 일하라는 메시지가 확인됩니다.",
      applicationSteps: [
        "기록이나 대회 결과가 기대와 달라도 다음 훈련 계획을 먼저 정한다.",
        "불만보다 보완할 준비 요소 하나를 고른다.",
        "루틴 기록에 다음 행동을 적고 바로 실행한다."
      ],
      targetUsers: ["결과에 오래 흔들리는 사람", "비교와 평가 때문에 루틴이 무너지는 사람"],
      cautions: ["정신력 문제로만 돌리지 말고 회복, 식단, 부상 변수도 같이 점검한다."]
    };
  }

  if (includesAny(lower, ["posture", "shoulder", "shoulders healthy", "raise", "delt"])) {
    return {
      title: "어깨 건강/자세 구간은 원본 동작 확인이 필요함",
      category: "운동 팁",
      bodyParts: ["어깨", "후면삼각근"],
      exercises: ["어깨 보조운동"],
      tipTypes: ["자막 분석", "자세 큐", "부상 방지"],
      tags: ["어깨", "자세", "부상방지"],
      shortText:
        "자막에서 어깨 건강이나 자세 관련 표현이 확인됩니다. 실제 동작 각도는 원본 timestamp에서 확인하는 편이 안전합니다.",
      applicationSteps: [
        "가벼운 무게로 통증 없는 가동범위를 먼저 확인한다.",
        "어깨가 으쓱하거나 말리지 않는지 원본 동작을 보며 맞춘다.",
        "통증이 있으면 반복 수보다 동작 범위를 먼저 줄인다."
      ],
      targetUsers: ["어깨 보조운동에서 통증이 있는 사람", "자세 교정성 운동을 루틴에 넣고 싶은 사람"],
      cautions: ["어깨 통증은 개인차가 커서 영상 큐만으로 무리하게 따라 하면 안 된다."]
    };
  }

  if (includesAny(lower, ["coach", "program", "training", "workout"])) {
    return {
      title: "훈련 프로그램은 혼자 감으로 하기보다 기준을 두고 점검하기",
      category: "루틴",
      bodyParts: ["하체"],
      exercises: ["훈련 프로그램"],
      tipTypes: ["자막 분석", "루틴 점검", "코칭"],
      tags: ["프로그램", "코칭", "루틴"],
      shortText:
        "자막에서 코치, 프로그램, 훈련 구성 관련 표현이 확인되어 루틴 점검형 카드로 분류했습니다.",
      applicationSteps: [
        "운동 선택, 세트 수, 강도 기준을 기록한다.",
        "최근 영상의 루틴 흐름과 내 루틴의 빈도를 비교한다.",
        "약점 부위가 반복적으로 빠지면 고정 항목으로 옮긴다."
      ],
      targetUsers: ["루틴을 감으로 바꾸는 사람", "코칭이나 프로그램 기준이 필요한 사람"],
      cautions: ["제목과 자막 일부만으로 전체 프로그램을 단정하면 안 된다."]
    };
  }

  return {
    title: "자막 기반 훈련 인사이트 후보",
    category: "이론",
    bodyParts: ["하체"],
    exercises: ["훈련 인사이트"],
    tipTypes: ["자막 분석", "후보"],
    tags: ["자막분석", "원본확인", "후보"],
    shortText:
      "영상 제목이 아니라 자막 구간에서 운동 관련 표현이 많은 부분을 골라 만든 후보 카드입니다. 원본 timestamp 확인이 필요합니다.",
    applicationSteps: [
      "카드의 timestamp로 원본 구간을 확인한다.",
      "실제 동작이나 맥락이 운동 팁인지 확인한다.",
      "유효한 팁이면 루틴 또는 저장 목록에 남긴다."
    ],
    targetUsers: ["새 source의 최근 영상을 빠르게 훑고 싶은 사용자"],
    cautions: ["LLM 분석 전 단계라 세부 운동명은 일부 부정확할 수 있다."]
  };
}

function pickBestChunks(transcript: TranscriptItem[]) {
  const chunks = chunkTranscript(transcript);
  const selected: TranscriptChunk[] = [];

  for (const chunk of chunks) {
    const tooClose = selected.some((item) => Math.abs(item.startSec - chunk.startSec) < 90);
    if (!tooClose) {
      selected.push(chunk);
    }

    if (selected.length >= 2) {
      break;
    }
  }

  return selected;
}

function fallbackTip(video: YouTubeRecentVideo, creator: Creator, index: number, reason?: string): Tip {
  const reasonText = reason ?? "공개 자동자막을 찾지 못했습니다.";

  return {
    id: `generated_${creator.id}_${video.videoId}_fallback`,
    title: `${video.title} - 자막 분석 대기`,
    creatorId: creator.id,
    creatorName: creator.name,
    creatorHandle: creator.handle,
    creatorAvatarUrl: creator.avatarUrl,
    videoId: video.videoId,
    videoTitle: video.title,
    sourceUrl: video.url,
    thumbnailUrl: video.thumbnailUrl ?? `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`,
    startSec: 0,
    endSec: 180,
    category: "이론",
    bodyParts: ["하체"],
    exercises: ["영상 분석"],
    tipTypes: ["자막 없음", "원본 확인 필요"],
    tags: ["자막없음", "분석대기", "원본확인"],
    shortText: `이 영상은 최근 업로드 수집에는 성공했지만 자막 분석은 완료되지 않았습니다. 원본 영상에서 운동 구간을 직접 확인해야 합니다.`,
    detailSummary:
      `"${video.title}"는 최근 업로드 5개에 포함됐지만 자막 기반 분석을 완료하지 못했습니다. 사유는 ${reasonText}입니다. 이 카드는 실제 팁 확정 결과가 아니라 원본 확인 대기 상태입니다.`,
    applicationSteps: [
      "원본 영상을 열어 운동이 실제로 시작되는 구간을 확인한다.",
      "자막 또는 transcript가 확보되면 /sources에서 해당 유튜버를 다시 분석한다.",
      "분석이 끝난 카드만 저장하거나 루틴에 연결한다."
    ],
    targetUsers: ["자막 없는 영상도 source 목록에서 놓치고 싶지 않은 사용자"],
    cautions: ["이 카드는 실제 운동 팁 추출 결과가 아닙니다."],
    visualRequired: true,
    confidence: Math.max(0.3, 0.45 - index * 0.03),
    createdAt: video.publishedAt || new Date().toISOString()
  };
}

function buildTipFromChunk(video: YouTubeRecentVideo, creator: Creator, chunk: TranscriptChunk, chunkIndex: number): Tip {
  const cue = cueFromText(chunk.text);
  const timestampLabel = `${secondsToTimestamp(chunk.startSec)}~${secondsToTimestamp(chunk.endSec)}`;

  return {
    id: `generated_${creator.id}_${video.videoId}_${chunkIndex}`,
    title: cue.title,
    creatorId: creator.id,
    creatorName: creator.name,
    creatorHandle: creator.handle,
    creatorAvatarUrl: creator.avatarUrl,
    videoId: video.videoId,
    videoTitle: video.title,
    sourceUrl: video.url,
    thumbnailUrl: video.thumbnailUrl ?? `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`,
    startSec: chunk.startSec,
    endSec: chunk.endSec,
    category: cue.category,
    bodyParts: cue.bodyParts,
    exercises: cue.exercises,
    tipTypes: cue.tipTypes,
    tags: cue.tags,
    shortText: cue.shortText,
    detailSummary:
      `"${video.title}"의 ${timestampLabel} 자막 구간에서 ${cue.tags.join(", ")} 관련 표현이 집중적으로 확인돼 이 카드로 분류했습니다. 원본 영상 버튼을 누르면 해당 timestamp에서 실제 동작과 맥락을 바로 확인할 수 있습니다.`,
    applicationSteps: cue.applicationSteps,
    targetUsers: cue.targetUsers,
    cautions: cue.cautions,
    visualRequired: true,
    confidence: Math.min(0.88, 0.58 + chunk.score / 40),
    createdAt: video.publishedAt || new Date().toISOString()
  };
}

export function buildTranscriptSourceAnalysis(
  result: YouTubeChannelLookupResult,
  videoTranscripts: VideoTranscript[]
): SourceAnalysisResult {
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
    specialties: ["최근 업로드", "자막 분석", "YouTube source"],
    description:
      "사용자가 지정한 YouTube 채널입니다. 최근 업로드 5개의 공개 자동자막을 임시로 분석해 피드 카드를 생성합니다.",
    isOfficial: false
  };

  const tips = videoTranscripts.flatMap((item, videoIndex) => {
    const chunks = pickBestChunks(item.transcript);

    if (chunks.length === 0) {
      return [fallbackTip(item.video, creator, videoIndex, item.unavailableReason)];
    }

    return chunks.map((chunk, chunkIndex) => buildTipFromChunk(item.video, creator, chunk, chunkIndex));
  });

  return {
    source,
    creator,
    tips
  };
}
