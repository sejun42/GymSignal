import type { Creator } from "@/lib/types";

export const mockCreators: Creator[] = [
  {
    id: "creator_001",
    name: "운동유튜버A",
    handle: "@creator_a",
    avatarUrl: "/mock/creator-a.svg",
    channelUrl: "https://youtube.com/@creator_a",
    sourceType: "youtube",
    specialties: ["가슴", "등", "머신 세팅", "보디빌딩 루틴"],
    description: "보디빌딩 실전 팁과 머신 세팅 설명이 많은 출처입니다.",
    isOfficial: false
  },
  {
    id: "creator_002",
    name: "바벨연구소",
    handle: "@barbell_lab",
    avatarUrl: "/mock/creator-b.svg",
    channelUrl: "https://youtube.com/@barbell_lab",
    sourceType: "youtube",
    specialties: ["하체", "세트법", "운동 강도", "자세 큐"],
    description: "리프팅 동작과 세트 구성에 대한 설명이 촘촘한 출처입니다.",
    isOfficial: false
  },
  {
    id: "creator_003",
    name: "핏루틴 메모",
    handle: "@fitmemo",
    avatarUrl: "/mock/creator-c.svg",
    channelUrl: "https://youtube.com/@fitmemo",
    sourceType: "youtube",
    specialties: ["식단", "다이어트", "루틴", "회복"],
    description: "식단과 루틴 관리 팁을 짧고 실용적으로 다루는 출처입니다.",
    isOfficial: false
  },
  {
    id: "creator_004",
    name: "Chris Bumstead",
    handle: "@ChrisBumstead",
    avatarUrl: "/mock/creator-cbum.svg",
    channelUrl: "https://www.youtube.com/@ChrisBumstead",
    sourceType: "youtube",
    specialties: ["하체", "보디빌딩", "클래식 피지크", "루틴", "마인드셋"],
    description:
      "클래식 피지크 선수 Chris Bumstead의 공개 영상에서 하체 루틴과 훈련 태도 관련 포인트를 추출한 테스트 출처입니다.",
    isOfficial: false
  }
];
