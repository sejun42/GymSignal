export type TipCategory =
  | "루틴"
  | "운동 팁"
  | "세트법"
  | "머신 세팅"
  | "자세 큐"
  | "부상 방지"
  | "식단"
  | "보충제"
  | "이론"
  | "주의사항";

export type BodyPart =
  | "가슴"
  | "상부가슴"
  | "중부가슴"
  | "하부가슴"
  | "등"
  | "광배"
  | "승모"
  | "중부승모"
  | "하부승모"
  | "어깨"
  | "전면삼각근"
  | "측면삼각근"
  | "후면삼각근"
  | "하체"
  | "사두"
  | "햄스트링"
  | "둔근"
  | "팔"
  | "이두"
  | "삼두"
  | "복근"
  | "식단";

export type Creator = {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string;
  channelUrl: string;
  sourceType: "youtube";
  specialties: string[];
  description: string;
  isOfficial: boolean;
};

export type Tip = {
  id: string;
  title: string;
  creatorId: string;
  creatorName: string;
  creatorHandle: string;
  creatorAvatarUrl: string;
  videoId: string;
  videoTitle: string;
  sourceUrl: string;
  thumbnailUrl: string;
  startSec: number;
  endSec: number;
  category: TipCategory;
  bodyParts: BodyPart[];
  exercises: string[];
  tipTypes: string[];
  tags: string[];
  shortText: string;
  detailSummary: string;
  applicationSteps: string[];
  targetUsers: string[];
  cautions: string[];
  visualRequired: boolean;
  confidence: number;
  createdAt: string;
};
