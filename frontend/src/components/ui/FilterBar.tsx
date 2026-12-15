"use client";

interface FilterBarProps<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export function FilterBar<T extends string>({ label, options, value, onChange }: FilterBarProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-[7px]">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`min-h-12 rounded-[5px] px-[17px] text-[12px] font-semibold transition-colors duration-[180ms] ${
              active ? "bg-ink text-white" : "border border-line bg-paper text-ink hover:border-green"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
