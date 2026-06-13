"use client";

type FilterChipsProps = {
  chips: string[];
  onSelect: (chip: string) => void;
};

export function FilterChips({ chips, onSelect }: FilterChipsProps) {
  return (
    <div className="scrollbar-none flex gap-2 overflow-x-auto">
      {chips.map((chip) => (
        <button
          key={chip}
          type="button"
          onClick={() => onSelect(chip)}
          className="h-9 shrink-0 rounded-full border border-zinc-200 bg-white px-4 text-sm font-bold text-zinc-700 hover:border-zinc-400 hover:text-ink"
        >
          {chip}
        </button>
      ))}
    </div>
  );
}
