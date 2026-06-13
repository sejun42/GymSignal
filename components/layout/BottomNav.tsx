"use client";

import Link from "next/link";
import { Home, ListChecks, Search, UserPlus } from "lucide-react";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "피드", icon: Home },
  { href: "/search", label: "검색", icon: Search },
  { href: "/sources", label: "소스", icon: UserPlus },
  { href: "/routine", label: "루틴", icon: ListChecks }
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-1/2 z-50 w-full max-w-2xl -translate-x-1/2 border-t border-zinc-200 bg-white/95 px-5 py-2 backdrop-blur">
      <div className="grid grid-cols-4 gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex h-12 flex-col items-center justify-center gap-1 rounded-md text-xs font-bold transition ${
                active ? "bg-ink text-white" : "text-zinc-500 hover:bg-zinc-100 hover:text-ink"
              }`}
            >
              <Icon size={18} strokeWidth={2.4} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
