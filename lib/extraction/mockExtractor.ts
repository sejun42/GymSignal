import type { ExtractedTip, ExtractTipsInput } from "@/lib/extraction/types";

export function mockExtractTips(input: ExtractTipsInput): ExtractedTip[] {
  const first = input.transcript[0];
  const last = input.transcript[input.transcript.length - 1];
  const startSec = first?.startSec ?? 0;
  const endSec = last ? last.startSec + (last.durationSec ?? 45) : startSec + 90;
  const transcriptPreview = input.transcript
    .slice(0, 4)
    .map((item) => item.text)
    .join(" ");

  return [
    {
      id: `extracted_${input.videoId}_001`,
      creatorId: input.creatorId,
      creatorName: input.creatorName,
      videoId: input.videoId,
      videoTitle: input.videoTitle,
      startSec,
      endSec,
      category: "운동 팁",
      bodyParts: ["가슴"],
      exercises: ["추출 대기"],
      tipTypes: ["mock extraction", "자세 큐"],
      shortText:
        transcriptPreview.length > 0
          ? `${transcriptPreview.slice(0, 120)}${transcriptPreview.length > 120 ? "..." : ""}`
          : "자막 입력이 들어오면 이 위치에 짧은 피드형 운동 팁이 생성됩니다.",
      detailSummary:
        "현재는 LLM 호출 없이 입력된 timestamp transcript를 받아 ExtractedTip 형태로 돌려주는 mock extractor입니다.",
      applicationSteps: [
        "timestamp transcript를 ExtractTipsInput으로 전달한다.",
        "나중에 LLM 응답을 같은 ExtractedTip 구조로 매핑한다.",
        "원본 영상 ID와 시작/종료 초를 유지해 YouTube timestamp 링크를 만든다."
      ],
      targetUsers: ["LLM 추출 로직을 붙이기 전 데이터 흐름을 검증하는 개발자"],
      cautions: ["이 함수는 실제 자막 분석이 아니라 인터페이스 검증용 mock입니다."],
      visualRequired: false,
      confidence: 0.5
    }
  ];
}
