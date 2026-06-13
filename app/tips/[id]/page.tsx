import { TipDetailPageClient } from "@/components/tip/TipDetailPageClient";
import { mockCreators } from "@/lib/data/mockCreators";
import { mockTips } from "@/lib/data/mockTips";

type TipPageProps = {
  params: {
    id: string;
  };
};

export function generateStaticParams() {
  return mockTips.map((tip) => ({ id: tip.id }));
}

export default function TipPage({ params }: TipPageProps) {
  return <TipDetailPageClient creators={mockCreators} id={params.id} tips={mockTips} />;
}
