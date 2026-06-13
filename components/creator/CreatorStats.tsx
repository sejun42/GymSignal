type CreatorStatsProps = {
  extractedTipCount: number;
  recentVideoCount: number;
  bodyParts: string[];
};

export function CreatorStats({ extractedTipCount, recentVideoCount, bodyParts }: CreatorStatsProps) {
  const stats = [
    { label: "추출 팁", value: `${extractedTipCount}` },
    { label: "최근 영상", value: `${recentVideoCount}` },
    { label: "주요 부위", value: bodyParts.slice(0, 2).join(", ") || "-" }
  ];

  return (
    <div className="grid grid-cols-3 border-b border-zinc-200 bg-white">
      {stats.map((stat) => (
        <div key={stat.label} className="border-r border-zinc-200 px-3 py-4 last:border-r-0">
          <p className="truncate text-center text-lg font-black tracking-normal">{stat.value}</p>
          <p className="mt-1 text-center text-xs font-bold text-zinc-500">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
