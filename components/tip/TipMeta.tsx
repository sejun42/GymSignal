import type { Tip } from "@/lib/types";

type TipMetaProps = {
  tip: Tip;
};

export function TipMeta({ tip }: TipMetaProps) {
  const groups = [
    { label: "부위", values: tip.bodyParts },
    { label: "운동", values: tip.exercises },
    { label: "유형", values: tip.tipTypes }
  ];

  return (
    <div className="space-y-3">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="mb-2 text-xs font-black text-zinc-500">{group.label}</p>
          <div className="flex flex-wrap gap-2">
            {group.values.map((value) => (
              <span
                key={`${group.label}-${value}`}
                className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-bold text-zinc-700"
              >
                {value}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
