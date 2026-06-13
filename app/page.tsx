import { TipFeed } from "@/components/feed/TipFeed";
import { mockCreators } from "@/lib/data/mockCreators";
import { mockTips } from "@/lib/data/mockTips";

export default function HomePage() {
  return <TipFeed creators={mockCreators} tips={mockTips} />;
}
