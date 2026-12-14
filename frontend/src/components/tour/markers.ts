/** HTML for tour markers. Styled with Tailwind classes (rendered inside the viewer). */

export function linkMarkerHtml(label: string, sameRoom: boolean) {
  const esc = escapeHtml(label);
  return `
    <span class="sr-hotspot group relative flex flex-col items-center gap-1.5" style="width:112px">
      <span class="relative flex h-11 w-11 items-center justify-center">
        <span class="pulse-ring absolute inset-0 rounded-full border-2 border-white/70"></span>
        <span class="relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-coal/70 text-[15px] font-semibold text-white backdrop-blur transition-transform duration-200 group-hover:scale-110">${
          sameRoom ? "→" : "↑"
        }</span>
      </span>
      <span class="rounded-[3px] bg-coal/90 px-2 py-1 text-[11px] font-semibold text-white whitespace-nowrap">${esc}</span>
    </span>`;
}

export function infoMarkerHtml() {
  return `
    <span class="sr-hotspot relative flex h-9 w-9 items-center justify-center">
      <span class="pulse-ring absolute inset-0 rounded-full bg-white/40"></span>
      <span class="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[16px] font-semibold text-ink transition-transform duration-200 hover:scale-110">+</span>
    </span>`;
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
