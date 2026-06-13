import { notFound } from "next/navigation";
import { CreatorHeader } from "@/components/creator/CreatorHeader";
import { CreatorStats } from "@/components/creator/CreatorStats";
import { CreatorTipFeed } from "@/components/creator/CreatorTipFeed";
import { mockCreators } from "@/lib/data/mockCreators";
import { mockTips } from "@/lib/data/mockTips";

type CreatorPageProps = {
  params: {
    id: string;
  };
};

export function generateStaticParams() {
  return mockCreators.map((creator) => ({ id: creator.id }));
}

export default function CreatorPage({ params }: CreatorPageProps) {
  const creator = mockCreators.find((item) => item.id === params.id);

  if (!creator) {
    notFound();
  }

  const creatorTips = mockTips.filter((tip) => tip.creatorId === creator.id);
  const bodyPartCounts = new Map<string, number>();

  creatorTips.forEach((tip) => {
    tip.bodyParts.forEach((part) => {
      bodyPartCounts.set(part, (bodyPartCounts.get(part) ?? 0) + 1);
    });
  });

  const commonBodyParts = Array.from(bodyPartCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([part]) => part);

  return (
    <section>
      <CreatorHeader creator={creator} />
      <CreatorStats
        bodyParts={commonBodyParts}
        extractedTipCount={creatorTips.length}
        recentVideoCount={new Set(creatorTips.map((tip) => tip.videoId)).size}
      />
      <CreatorTipFeed creator={creator} tips={creatorTips} />
    </section>
  );
}
