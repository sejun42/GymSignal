import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock3, Sparkles } from "lucide-react";
import type { Creator, Tip } from "@/lib/types";
import { secondsToTimestamp } from "@/lib/utils/time";

type TipDetailHeaderProps = {
  tip: Tip;
  creator?: Creator;
};

export function TipDetailHeader({ tip, creator }: TipDetailHeaderProps) {
  const creatorHref = creator?.id.startsWith("source_") ? "/sources" : `/creators/${tip.creatorId}`;

  return (
    <header>
      <div className="relative aspect-[16/9] bg-zinc-100">
        <Image
          src={tip.thumbnailUrl}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, 640px"
          className="object-cover"
          priority
          unoptimized
        />
        <Link
          href="/"
          className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-ink shadow-sm"
          aria-label="피드로 돌아가기"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/95 px-3 py-1 text-xs font-black text-ink shadow-sm">
          <Sparkles size={13} className="text-lift-green" />
          AI 추출 팁
        </div>
      </div>

      <div className="px-5 py-5">
        <Link href={creatorHref} className="flex items-center gap-3">
          <Image
            src={creator?.avatarUrl ?? tip.creatorAvatarUrl}
            alt=""
            width={44}
            height={44}
            className="h-11 w-11 rounded-full border border-zinc-200 bg-zinc-100"
            unoptimized
          />
          <span>
            <span className="block text-sm font-black">{tip.creatorName}</span>
            <span className="block text-xs font-semibold text-zinc-500">
              {tip.creatorHandle} · 공식 계정 아님
            </span>
          </span>
        </Link>

        <h1 className="mt-5 text-2xl font-black leading-8 tracking-normal">{tip.title}</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-600">{tip.videoTitle}</p>
        <div className="mt-3 flex items-center gap-2 text-sm font-bold text-zinc-700">
          <Clock3 size={16} />
          {secondsToTimestamp(tip.startSec)}~{secondsToTimestamp(tip.endSec)}
        </div>
      </div>
    </header>
  );
}
