"use client";

export type TopTabItem<T extends string> = {
  id: T;
  label: string;
  count?: number;
};

type TopTabsProps<T extends string> = {
  tabs: TopTabItem<T>[];
  activeTab: T;
  onChange: (tab: T) => void;
};

export function TopTabs<T extends string>({ tabs, activeTab, onChange }: TopTabsProps<T>) {
  return (
    <div className="scrollbar-none flex gap-2 overflow-x-auto px-5 py-3">
      {tabs.map((tab) => {
        const active = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`h-9 shrink-0 rounded-full border px-4 text-sm font-bold transition ${
              active
                ? "border-ink bg-ink text-white"
                : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-ink"
            }`}
          >
            {tab.label}
            {typeof tab.count === "number" ? (
              <span className={`ml-1 ${active ? "text-zinc-200" : "text-zinc-400"}`}>{tab.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
