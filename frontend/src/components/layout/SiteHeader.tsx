"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { mainNav } from "@/lib/data/site";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "./Logo";
import { asset } from "@/lib/asset";

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu on navigation; lock scroll and handle Escape while open.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300 ${
          scrolled ? "border-line bg-paper/95 shadow-[0_1px_0_rgba(23,41,35,0.04)] backdrop-blur" : "border-transparent bg-paper"
        }`}
      >
        <div
          className={`container-sr flex items-center justify-between gap-6 transition-[padding] duration-300 ${
            scrolled ? "py-2" : "py-3"
          }`}
        >
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="link-draw py-1 text-[13px] font-semibold text-ink"
              >
                {item.label}
              </Link>
            ))}
            <ButtonLink href="/contact">Let’s talk</ButtonLink>
          </nav>
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-2 text-[13px] font-semibold md:hidden"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen(true)}
          >
            Menu
            <span aria-hidden className="flex w-5 flex-col gap-[5px]">
              <span className="h-px bg-ink" />
              <span className="h-px bg-ink" />
            </span>
          </button>
        </div>
      </header>

      {/* Full-screen menu — Figma "12 — Navigation" */}
      <div
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        hidden={!open}
        className="fixed inset-0 z-50 overflow-y-auto bg-coal text-white"
      >
        <div className="container-sr flex items-center justify-between py-3">
          <Logo tone="light" />
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(false)}
            className="min-h-11 text-[13px] font-semibold"
          >
            Close menu <span aria-hidden>×</span>
          </button>
        </div>
        <div className="container-sr grid gap-8 pb-12 pt-8 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-sand">SR Development / Menu</p>
            <ul className="mt-6">
              {[{ href: "/", label: "Home" }, ...mainNav].map((item, i) => (
                <li key={item.href} className="border-t border-[#53665A]">
                  <Link
                    href={item.href}
                    className="flex items-baseline gap-5 py-4 text-[28px] font-semibold transition-colors hover:text-sand sm:text-[38px]"
                    style={{ animation: open ? `rise 0.6s var(--ease-sr) ${i * 50}ms both` : undefined }}
                  >
                    <span className="text-[13px] text-sand">{String(i + 1).padStart(2, "0")}</span>
                    {item.label} <span aria-hidden className="text-[20px]">↗</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-8">
              <ButtonLink href="/contact" variant="light">
                Contact sales
              </ButtonLink>
              {/* Language switch: AZ / RU translations are not wired yet (see README). */}
              <div className="flex items-center gap-4 text-[13px] font-semibold">
                <span className="eyebrow text-sand">Language</span>
                <span className="text-white/40" title="Coming soon">
                  AZ
                </span>
                <span className="text-sand" aria-current="true">
                  EN
                </span>
                <span className="text-white/40" title="Coming soon">
                  RU
                </span>
              </div>
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="relative aspect-[554/475] overflow-hidden bg-ink">
              <Image src={asset("/images/central.jpg")} alt="Central Towers, Baku" fill sizes="50vw" className="object-cover" />
            </div>
            <p className="eyebrow mt-4 text-sand">Baku / Central Towers</p>
          </div>
        </div>
      </div>
    </>
  );
}
