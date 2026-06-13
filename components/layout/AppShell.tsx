import Link from "next/link";
import { Dumbbell } from "lucide-react";
import { AuthStatus } from "@/components/auth/AuthStatus";
import { BottomNav } from "@/components/layout/BottomNav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#eef1f4] text-ink">
      <div className="mx-auto min-h-screen w-full max-w-2xl bg-white shadow-feed">
        <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 px-5 py-3 backdrop-blur">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="flex min-w-0 items-center gap-2" aria-label="LiftFeed 홈">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-white">
                <Dumbbell size={19} strokeWidth={2.4} />
              </span>
              <span className="min-w-0">
                <span className="block text-lg font-black leading-5 tracking-normal">LiftFeed</span>
                <span className="block truncate text-xs font-semibold text-zinc-500">
                  AI가 영상에서 추출한 운동 팁
                </span>
              </span>
            </Link>
            <AuthStatus />
          </div>
        </header>
        <main className="pb-24">{children}</main>
        <BottomNav />
      </div>
    </div>
  );
}
