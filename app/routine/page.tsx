import { RoutinePlanner } from "@/components/routine/RoutinePlanner";
import { mockCreators } from "@/lib/data/mockCreators";
import { mockTips } from "@/lib/data/mockTips";

export default function RoutinePage() {
  return <RoutinePlanner creators={mockCreators} tips={mockTips} />;
}
