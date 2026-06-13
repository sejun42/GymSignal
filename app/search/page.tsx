import { SearchExperience } from "@/components/search/SearchExperience";
import { mockCreators } from "@/lib/data/mockCreators";
import { mockTips } from "@/lib/data/mockTips";

export default function SearchPage() {
  return <SearchExperience creators={mockCreators} tips={mockTips} />;
}
