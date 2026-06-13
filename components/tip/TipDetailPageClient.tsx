"use client";

import Link from "next/link";
import { TipActionButtons } from "@/components/tip/TipActionButtons";
import { TipDetailHeader } from "@/components/tip/TipDetailHeader";
import { TipMeta } from "@/components/tip/TipMeta";
import { useSourceAnalysis } from "@/lib/hooks/useSourceAnalysis";
import type { Creator, Tip } from "@/lib/types";
import { secondsToTimestamp } from "@/lib/utils/time";

type TipDetailPageClientProps = {
  creators: Creator[];
  id: string;
  tips: Tip[];
};

function isGeneratedTip(tip: Tip) {
  return tip.id.startsWith("generated_");
}

function isLegacyGeneratedTip(tip: Tip) {
  return isGeneratedTip(tip) && tip.tipTypes.some((type) => type.includes("초기 분류"));
}

function analysisStatusLabel(tip: Tip) {
  if (tip.tipTypes.some((type) => type.includes("자막 분석"))) {
    return "자막 기반 분석";
  }

  if (tip.tipTypes.some((type) => type.includes("자막 없음"))) {
    return "자막 분석 대기";
  }

  if (isLegacyGeneratedTip(tip)) {
    return "이전 초기 분류";
  }

  return "분석 카드";
}

function enrichLegacyGeneratedTip(tip: Tip): Tip {
  if (!isLegacyGeneratedTip(tip)) {
    return tip;
  }

  const primaryExercise = tip.exercises[0] ?? "훈련 인사이트";
  const primaryBodyPart = tip.bodyParts[0] ?? "운동";

  return {
    ...tip,
    shortText:
      `"${tip.videoTitle}"는 현재 저장소에 남아 있는 이전 초기 분류 카드입니다. ${primaryBodyPart}/${primaryExercise} 후보로 잡혔지만, 자막 기반 재분석 전까지는 원본 구간 확인이 필요합니다.`,
    detailSummary:
      `"${tip.videoTitle}" 상세입니다. 이 카드는 최근 업로드 수집 단계에서 ${primaryBodyPart} · ${primaryExercise} 후보로 분류된 영상별 카드이며, 아직 자막 기반 팁 확정 결과는 아닙니다. /sources에서 같은 유튜버를 다시 분석하면 자막 timestamp 기반 내용으로 교체됩니다.`,
    applicationSteps: [
      `"${tip.videoTitle}" 원본을 열어 실제 운동이 시작되는 구간을 확인한다.`,
      `${primaryExercise} 관련 내용이 맞으면 저장하거나 루틴 키워드와 연결한다.`,
      "더 정확한 팁 카드가 필요하면 /sources에서 해당 유튜버를 다시 분석해 자막 기반 결과로 갱신한다."
    ],
    targetUsers: [`${tip.creatorName}의 최근 업로드를 영상별로 먼저 분류해보고 싶은 사용자`],
    cautions: ["이 카드는 예전 제목 기반 초기 분류라 실제 운동 팁으로 확정된 내용은 아닙니다."]
  };
}

export function TipDetailPageClient({ creators, id, tips }: TipDetailPageClientProps) {
  const { generatedTips, generatedCreators, isLoaded } = useSourceAnalysis();
  const allTips = [...generatedTips, ...tips];
  const allCreators = [...generatedCreators, ...creators];
  const rawTip = allTips.find((item) => item.id === id);
  const tip = rawTip ? enrichLegacyGeneratedTip(rawTip) : undefined;
  const creator = tip ? allCreators.find((item) => item.id === tip.creatorId) : undefined;

  if (!tip && !isLoaded) {
    return (
      <section className="px-5 py-12">
        <p className="text-sm font-black text-zinc-500">분석 카드 불러오는 중</p>
        <h1 className="mt-2 text-2xl font-black tracking-normal">상세 정보를 준비하고 있습니다</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-600">
          새로 분석한 유튜버의 카드는 브라우저 저장소에서 불러옵니다.
        </p>
      </section>
    );
  }

  if (!tip) {
    return (
      <section className="px-5 py-12">
        <p className="text-sm font-black text-lift-red">Not found</p>
        <h1 className="mt-2 text-2xl font-black tracking-normal">상세 정보를 찾을 수 없습니다</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-600">
          이 카드는 다른 브라우저 저장소에 있거나, source 분석 결과가 초기화된 상태일 수 있습니다.
        </p>
        <Link
          href="/sources"
          className="mt-6 inline-flex h-11 items-center rounded-md bg-ink px-5 text-sm font-black text-white"
        >
          유튜버 다시 분석하기
        </Link>
      </section>
    );
  }

  return (
    <article>
      <TipDetailHeader creator={creator} tip={tip} />

      <div className="space-y-6 border-t border-zinc-200 px-5 py-5">
        <TipMeta tip={tip} />

        {isGeneratedTip(tip) ? (
          <section className="rounded-md border border-emerald-100 bg-emerald-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-black text-emerald-700">분석 상태</p>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-emerald-700">
                {analysisStatusLabel(tip)}
              </span>
            </div>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-black text-zinc-500">분석 영상</dt>
                <dd className="mt-1 font-bold leading-6 text-zinc-800">{tip.videoTitle}</dd>
              </div>
              <div>
                <dt className="font-black text-zinc-500">선택 구간</dt>
                <dd className="mt-1 font-bold text-zinc-800">
                  {secondsToTimestamp(tip.startSec)}~{secondsToTimestamp(tip.endSec)}
                </dd>
              </div>
              <div>
                <dt className="font-black text-zinc-500">분류</dt>
                <dd className="mt-1 font-bold text-zinc-800">
                  {tip.bodyParts.join(", ")} · {tip.exercises.join(", ")}
                </dd>
              </div>
              <div>
                <dt className="font-black text-zinc-500">신뢰도</dt>
                <dd className="mt-1 font-bold text-zinc-800">{Math.round(tip.confidence * 100)}%</dd>
              </div>
            </dl>
            {isLegacyGeneratedTip(tip) ? (
              <p className="mt-3 rounded-md bg-white px-3 py-2 text-sm font-semibold leading-6 text-amber-900">
                이 카드는 예전 제목 기반 초기 분류 결과입니다. `/sources`에서 해당 유튜버를 다시 분석하면 자막 기반
                상세 내용으로 교체됩니다.
              </p>
            ) : null}
          </section>
        ) : null}

        <section className="rounded-md border border-zinc-200 bg-white p-4">
          <p className="text-xs font-black text-zinc-500">피드 요약</p>
          <p className="mt-2 text-sm font-semibold leading-7 text-zinc-800">{tip.shortText}</p>
        </section>

        <section className="rounded-md bg-zinc-50 p-4">
          <p className="text-xs font-black text-zinc-500">핵심</p>
          <p className="mt-2 text-base font-bold leading-7 text-ink">{tip.detailSummary}</p>
        </section>

        <section>
          <h2 className="text-lg font-black tracking-normal">적용 방법</h2>
          <ol className="mt-3 space-y-3">
            {tip.applicationSteps.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm leading-6 text-zinc-700">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-xs font-black text-white">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <div>
            <h2 className="text-lg font-black tracking-normal">적용 대상</h2>
            <ul className="mt-3 space-y-2">
              {tip.targetUsers.map((user) => (
                <li
                  key={user}
                  className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm font-semibold text-zinc-700"
                >
                  {user}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-lg font-black tracking-normal">주의사항</h2>
            <ul className="mt-3 space-y-2">
              {tip.cautions.map((caution) => (
                <li
                  key={caution}
                  className="rounded-md border border-red-100 bg-red-50 px-3 py-2 text-sm font-semibold text-red-900"
                >
                  {caution}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="rounded-md border border-zinc-200 bg-white p-4">
          <p className="text-xs font-black text-zinc-500">원본</p>
          <p className="mt-2 text-sm font-bold leading-6 text-zinc-800">
            {tip.creatorName} / {tip.videoTitle} / {secondsToTimestamp(tip.startSec)}~
            {secondsToTimestamp(tip.endSec)}
          </p>
          <p className="mt-2 text-xs leading-5 text-zinc-500">
            이 내용은 원본 영상의 일부 구간에서 AI가 추출한 팁이며, 크리에이터가 직접 작성한 게시물이 아닙니다.
          </p>
        </section>

        <TipActionButtons tip={tip} />
      </div>
    </article>
  );
}
