"use client";

import { TopTabs, type TopTabItem } from "@/components/layout/TopTabs";

export const feedFilterIds = [
  "전체",
  "오늘 루틴",
  "가슴",
  "등",
  "어깨",
  "하체",
  "팔",
  "식단",
  "세트법",
  "저장됨"
] as const;

export type FeedFilter = (typeof feedFilterIds)[number];

type TipFilterTabsProps = {
  activeFilter: FeedFilter;
  onChange: (filter: FeedFilter) => void;
  savedCount: number;
};

export function TipFilterTabs({ activeFilter, onChange, savedCount }: TipFilterTabsProps) {
  const tabs: TopTabItem<FeedFilter>[] = feedFilterIds.map((id) => ({
    id,
    label: id,
    count: id === "저장됨" && savedCount > 0 ? savedCount : undefined
  }));

  return <TopTabs tabs={tabs} activeTab={activeFilter} onChange={onChange} />;
}
