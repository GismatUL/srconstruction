import Link from "next/link";
import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";

interface ExplorerShellProps {
  projectSlug: string;
  projectName: string;
  step: 1 | 2 | 3;
  back: { href: string; label: string };
  meta: string;
  title: string;
  text: string;
  /** Links for the step tabs that are reachable from here. */
  stepHrefs: { building: string; floor?: string; apartment?: string };
  children: ReactNode;
}

/** Figma "Oscar / Explorer shell": dark top bar, intro, 3-step tabs, workspace, dark footer. */
export function ExplorerShell({ projectSlug, projectName, step, back, meta, title, text, stepHrefs, children }: ExplorerShellProps) {
  const steps = [
    { n: 1, label: "Building", href: stepHrefs.building },
    { n: 2, label: "Floor", href: stepHrefs.floor },
    { n: 3, label: "Apartment", href: stepHrefs.apartment },
  ] as const;

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <header className="bg-coal text-white">
        <div className="flex items-center justify-between gap-4 px-5 py-[11px] sm:px-16">
          <p className="text-[17px] font-semibold uppercase tracking-[0.04em]">
            SR &nbsp;/&nbsp; {projectName}
          </p>
          <Link
            href={`/projects/${projectSlug}`}
            className="inline-flex min-h-11 items-center rounded-[5px] border border-sand bg-sand px-3 text-[12px] font-semibold text-ink transition-colors hover:bg-[#e4c7a3]"
          >
            Close explorer <span aria-hidden className="ml-1.5">×</span>
          </Link>
        </div>
      </header>

      <main id="main" className="flex-1 px-5 py-[30px] sm:px-16">
        <Reveal className="space-y-[7px]">
          <Link href={back.href} className="link-draw inline-block text-[13px] font-semibold text-gray">
            ← {back.label}
          </Link>
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-gray">{meta}</p>
          <h1 className="font-serif text-[42px] leading-tight sm:text-[60px]">{title}</h1>
          <p className="text-[14px] text-gray">{text}</p>
        </Reveal>

        <nav aria-label="Explorer steps" className="mt-5">
          <ol className="flex flex-wrap gap-1.5">
            {steps.map((s) => {
              const active = s.n === step;
              const cls = `inline-flex min-h-11 items-center rounded-[5px] border px-3 text-[12px] font-semibold transition-colors ${
                active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink"
              }`;
              return (
                <li key={s.n}>
                  {s.href && !active ? (
                    <Link href={s.href} className={`${cls} hover:border-green`}>
                      {String(s.n).padStart(2, "0")}&nbsp; {s.label}
                    </Link>
                  ) : (
                    <span className={`${cls} ${!s.href && !active ? "opacity-60" : ""}`} aria-current={active ? "step" : undefined}>
                      {String(s.n).padStart(2, "0")}&nbsp; {s.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="mt-5">{children}</div>
      </main>

      <footer className="bg-coal">
        <div className="flex items-center justify-between gap-3 px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.1em] sm:px-16">
          <span className="text-white">SR Development / Baku</span>
          <Link href="/contact" className="text-sand hover:underline">
            Contact sales ↗
          </Link>
        </div>
      </footer>
    </div>
  );
}

/** White drawing panel with a dark header strip and caption (Figma "Explorer visual"). */
export function DrawingPanel({
  label,
  project,
  caption,
  children,
}: {
  label: string;
  project: string;
  caption: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden bg-white">
      <div className="flex justify-between gap-3 bg-ink px-[14px] py-[11px] text-[10px] font-semibold uppercase tracking-[0.1em]">
        <span className="text-white">{label}</span>
        <span className="text-sand">{project} &nbsp;/&nbsp; Baku</span>
      </div>
      {children}
      <div className="flex flex-wrap justify-between gap-3 px-[14px] py-[10px] text-[12px] text-gray">{caption}</div>
    </div>
  );
}
