"use client";

import Link from "next/link";
import { Bell, ClipboardList, Loader2, Radio, Trash2, UserPlus } from "lucide-react";
import { useState } from "react";
import { useSourceAnalysis } from "@/lib/hooks/useSourceAnalysis";

const exampleSources = [
  "https://www.youtube.com/@ChrisBumstead",
  "https://youtu.be/w8pYsRhLmUE",
  "UC4514FwdRy5gI6CdC9GPb0w"
];

export function SourceManager() {
  const [input, setInput] = useState("https://www.youtube.com/@ChrisBumstead");
  const { sources, summary, isAnalyzing, error, analyzeSource, clearGenerated } = useSourceAnalysis();

  async function handleAnalyze() {
    const result = await analyzeSource(input);

    if (result) {
      setInput(result.source.channelUrl);
    }
  }

  return (
    <section>
      <div className="border-b border-zinc-200 px-5 py-5">
        <p className="text-xs font-black uppercase tracking-normal text-lift-green">Source tracking</p>
        <h1 className="mt-1 text-2xl font-black tracking-normal">유튜버 지정하고 최근 영상 분석</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          채널 URL, @handle, 영상 URL, channel ID를 넣으면 최근 업로드 5개의 공개 자동자막을 분석해 피드 카드를 만듭니다.
        </p>
      </div>

      <div className="space-y-4 px-5 py-4">
        <div className="rounded-md border border-zinc-200 bg-white p-4">
          <label className="text-sm font-black" htmlFor="source-url">
            분석할 유튜버
          </label>
          <input
            id="source-url"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="https://www.youtube.com/@channel 또는 영상 URL"
            className="mt-3 h-12 w-full rounded-md border border-zinc-200 px-4 text-sm font-semibold outline-none focus:border-ink"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {exampleSources.map((source) => (
              <button
                key={source}
                type="button"
                onClick={() => setInput(source)}
                className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold text-zinc-700"
              >
                {source.includes("@") ? "@handle 예시" : source.includes("youtu.be") ? "영상 URL 예시" : "channel ID 예시"}
              </button>
            ))}
          </div>
          {error ? (
            <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm font-semibold text-red-900">{error}</p>
          ) : null}
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={isAnalyzing || input.trim().length === 0}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-black text-white disabled:cursor-wait disabled:opacity-60"
          >
            {isAnalyzing ? <Loader2 size={17} className="animate-spin" /> : <UserPlus size={17} />}
            최근 영상 5개 자막 분석해서 피드 생성
          </button>
        </div>

        <div className="grid grid-cols-3 rounded-md border border-zinc-200 bg-white">
          <Stat label="지정 유튜버" value={summary.sourceCount} />
          <Stat label="최근 영상" value={summary.videoCount} />
          <Stat label="생성 카드" value={summary.tipCount} />
        </div>

        <div className="rounded-md border border-zinc-200 bg-zinc-50 p-4">
          <div className="flex items-start gap-3">
            <Radio size={20} className="mt-0.5 shrink-0 text-lift-blue" />
            <div>
              <p className="text-sm font-black">신규 업로드 감지는 앱 알림보다 서버 알림이 맞습니다</p>
              <p className="mt-1 text-sm leading-6 text-zinc-600">
                YouTube 앱 푸시 알림은 웹앱이 직접 읽기 어렵습니다. 운영 단계에서는 YouTube WebSub 푸시 알림이나
                Data API/RSS 주기 확인으로 새 영상 ID를 잡고, 그때 자막 분석 작업을 실행하는 구조가 안정적입니다.
              </p>
            </div>
          </div>
        </div>

        {sources.length > 0 ? (
          <div className="rounded-md border border-zinc-200 bg-white">
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
              <p className="text-sm font-black">등록된 Source</p>
              <button
                type="button"
                onClick={clearGenerated}
                className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-xs font-bold text-zinc-500 hover:bg-zinc-100 hover:text-lift-red"
              >
                <Trash2 size={14} />
                초기화
              </button>
            </div>
            <div className="divide-y divide-zinc-200">
              {sources.map((source) => (
                <div key={source.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-black">{source.name}</p>
                      <p className="mt-1 truncate text-xs font-semibold text-zinc-500">{source.channelId}</p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-black text-lift-green">
                      {source.recentVideos.length}개
                    </span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {source.recentVideos.slice(0, 5).map((video) => (
                      <a
                        key={video.videoId}
                        href={video.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block truncate rounded-md bg-zinc-50 px-3 py-2 text-xs font-bold text-zinc-700 hover:bg-zinc-100"
                      >
                        {video.title}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="grid gap-2 sm:grid-cols-2">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-black text-white"
          >
            <ClipboardList size={17} />
            생성된 피드 보기
          </Link>
          <Link
            href="/search"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-zinc-200 bg-white px-4 text-sm font-black text-ink"
          >
            <Bell size={17} />
            분류 결과 검색
          </Link>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="border-r border-zinc-200 px-3 py-4 text-center last:border-r-0">
      <p className="text-xl font-black tracking-normal">{value}</p>
      <p className="mt-1 text-xs font-bold text-zinc-500">{label}</p>
    </div>
  );
}
