import type { Stat } from "@/lib/types";
import { CountUp } from "@/components/ui/CountUp";
import { Reveal } from "@/components/ui/Reveal";

export function KeyFigures({ stats }: { stats: Stat[] }) {
  const cols = stats.length >= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";
  return (
    <dl className={`grid gap-[22px] ${cols}`}>
      {stats.map((s, i) => (
        <Reveal key={s.label} delay={i * 90} className="flex flex-col gap-1.5 border-t border-line pt-3">
          <dt className="eyebrow order-2 text-gray">{s.label}</dt>
          <dd className="order-1 font-serif text-[46px] leading-none">
            <CountUp value={s.value} />
          </dd>
        </Reveal>
      ))}
    </dl>
  );
}
