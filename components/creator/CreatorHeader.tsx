import Image from "next/image";
import { ExternalLink, ShieldAlert } from "lucide-react";
import type { Creator } from "@/lib/types";

type CreatorHeaderProps = {
  creator: Creator;
};

export function CreatorHeader({ creator }: CreatorHeaderProps) {
  return (
    <header className="border-b border-zinc-200 px-5 py-6">
      <div className="flex items-start gap-4">
        <Image
          src={creator.avatarUrl}
          alt=""
          width={76}
          height={76}
          className="h-20 w-20 shrink-0 rounded-full border border-zinc-200 bg-zinc-100"
          priority
          unoptimized
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-black uppercase tracking-normal text-lift-green">Source Profile</p>
          <h1 className="mt-1 truncate text-2xl font-black tracking-normal">{creator.name}</h1>
          <p className="text-sm font-semibold text-zinc-500">{creator.handle}</p>
          <a
            href={creator.channelUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 px-4 text-sm font-bold text-ink hover:bg-zinc-50"
          >
            채널 보기
            <ExternalLink size={16} />
          </a>
        </div>
      </div>

      <div className="mt-5 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
        <div className="flex gap-2">
          <ShieldAlert size={18} className="mt-0.5 shrink-0" />
          <p>
            이 프로필은 공식 계정이 아닙니다. LiftFeed가 공개 영상에서 추출한 운동 팁을 출처별로 정리한
            Source Profile입니다.
          </p>
        </div>
      </div>

      <p className="mt-4 text-sm leading-6 text-zinc-700">{creator.description}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {creator.specialties.map((tag) => (
          <span key={tag} className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold text-zinc-700">
            #{tag}
          </span>
        ))}
      </div>
    </header>
  );
}
