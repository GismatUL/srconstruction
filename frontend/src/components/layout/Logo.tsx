import Link from "next/link";

export function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const mark = tone === "dark" ? "text-ink" : "text-sand";
  const rule = tone === "dark" ? "bg-line" : "bg-[#6D7D70]";
  const word = tone === "dark" ? "text-ink" : "text-white";
  return (
    <Link href="/" className="inline-flex items-center gap-[9px]" aria-label="SR Development — home">
      <span className={`font-serif text-[25px] leading-none ${mark}`}>SR</span>
      <span aria-hidden className={`h-[25px] w-px ${rule}`} />
      <span className={`text-[9px] font-semibold uppercase tracking-[0.12em] ${word}`}>SR / Development</span>
    </Link>
  );
}
