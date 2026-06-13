"use client";

import { Search } from "lucide-react";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
};

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <label className="relative block">
      <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="인클라인, 상부가슴, 렛풀다운, 탑세트..."
        className="h-12 w-full rounded-md border border-zinc-200 bg-white pl-11 pr-4 text-sm font-semibold text-ink outline-none transition placeholder:text-zinc-400 focus:border-ink"
      />
    </label>
  );
}
