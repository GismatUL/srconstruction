"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { inquiryTopics } from "@/lib/data/site";
import { validateInquiry, type InquiryErrors, type InquiryInput } from "@/lib/inquiry";

interface InquiryFormProps {
  source: "contact" | "consultation";
  defaultTopic?: string;
  apartment?: string;
  submitLabel: string;
}

/** Static preview (GitHub Pages) has no /api route; set NEXT_PUBLIC_INQUIRY_URL to post to a real backend. */
const ENDPOINT =
  process.env.NEXT_PUBLIC_INQUIRY_URL || (process.env.NEXT_PUBLIC_STATIC_EXPORT ? "" : "/api/inquiry");

const field =
  "min-h-[50px] w-full rounded-[5px] border bg-white px-[17px] py-[10px] text-[14px] text-ink placeholder:text-gray transition-colors duration-[180ms] focus:border-green focus:outline-none";

export function InquiryForm({ source, defaultTopic, apartment, submitLabel }: InquiryFormProps) {
  const id = useId();
  const [values, setValues] = useState({
    name: "",
    phone: "",
    email: "",
    topic: defaultTopic ?? "",
    message: apartment ? `I’m interested in apartment ${apartment}.` : "",
    consent: false,
  });
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [serverError, setServerError] = useState("");

  const set = (k: keyof typeof values) => (v: string | boolean) => setValues((s) => ({ ...s, [k]: v }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const payload: InquiryInput = { ...values, source, apartment };
    const errs = validateInquiry(payload);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`${id}-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    if (!ENDPOINT) {
      setServerError("This preview can’t send messages yet. Please call *1144 or email info@srdevelopment.az.");
      setStatus("error");
      return;
    }
    setStatus("sending");
    setServerError("");
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.error ?? "Something went wrong.");
      }
      setStatus("sent");
    } catch (err) {
      // Keep the user's input so they can retry.
      setServerError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-[5px] bg-cream p-8">
        <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden>
          <circle cx="22" cy="22" r="21" fill="none" stroke="#315947" strokeWidth="2" />
          <path
            d="M13 22.5l6 6 12-13"
            fill="none"
            stroke="#315947"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ strokeDasharray: 30, strokeDashoffset: 30, animation: "draw-check 0.6s 0.15s var(--ease-sr) forwards" }}
          />
          <style>{`@keyframes draw-check{to{stroke-dashoffset:0}}`}</style>
        </svg>
        <h3 className="font-serif text-[29px]">Thank you, {values.name.split(" ")[0]}.</h3>
        <p className="text-[15px] text-gray">Our sales team will contact you shortly.</p>
      </div>
    );
  }

  const err = (k: keyof InquiryInput) =>
    errors[k] ? (
      <p id={`${id}-${k}-error`} className="text-[12px] font-semibold text-red">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: keyof InquiryInput) => ({
    id: `${id}-${k}`,
    "aria-invalid": !!errors[k] || undefined,
    "aria-describedby": errors[k] ? `${id}-${k}-error` : undefined,
  });
  const border = (k: keyof InquiryInput) => (errors[k] ? "border-red" : "border-line");

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-[14px]">
      <div className="grid gap-[14px] sm:grid-cols-2">
        <div className="space-y-[7px]">
          <label htmlFor={`${id}-name`} className="text-[12px] font-semibold">
            Full name *
          </label>
          <input
            {...aria("name")}
            autoComplete="name"
            placeholder="Enter your name"
            className={`${field} ${border("name")}`}
            value={values.name}
            onChange={(e) => set("name")(e.target.value)}
          />
          {err("name")}
        </div>
        <div className="space-y-[7px]">
          <label htmlFor={`${id}-phone`} className="text-[12px] font-semibold">
            Phone number *
          </label>
          <input
            {...aria("phone")}
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="+994 __ ___ __ __"
            className={`${field} ${border("phone")}`}
            value={values.phone}
            onChange={(e) => set("phone")(e.target.value)}
          />
          {err("phone")}
        </div>
      </div>
      <div className="space-y-[7px]">
        <label htmlFor={`${id}-email`} className="text-[12px] font-semibold">
          Email
        </label>
        <input
          {...aria("email")}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className={`${field} ${border("email")}`}
          value={values.email}
          onChange={(e) => set("email")(e.target.value)}
        />
        {err("email")}
      </div>
      <div className="space-y-[7px]">
        <label htmlFor={`${id}-topic`} className="text-[12px] font-semibold">
          Project / topic
        </label>
        <select
          {...aria("topic")}
          className={`${field} border-line`}
          value={values.topic}
          onChange={(e) => set("topic")(e.target.value)}
        >
          <option value="">Select a topic</option>
          {inquiryTopics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="space-y-[7px]">
        <label htmlFor={`${id}-message`} className="text-[12px] font-semibold">
          Message
        </label>
        <textarea
          {...aria("message")}
          rows={4}
          placeholder="Tell us what you’re looking for."
          className={`${field} ${border("message")} resize-y`}
          value={values.message}
          onChange={(e) => set("message")(e.target.value)}
        />
        {err("message")}
      </div>
      <div className="space-y-[7px]">
        <label className="flex min-h-11 items-start gap-3 text-[13px] text-gray">
          <input
            {...aria("consent")}
            type="checkbox"
            className="mt-0.5 h-5 w-5 accent-[#172923]"
            checked={values.consent}
            onChange={(e) => set("consent")(e.target.checked)}
          />
          I agree to be contacted about this inquiry.
        </label>
        {err("consent")}
      </div>
      {status === "error" && (
        <p role="alert" className="text-[13px] font-semibold text-red">
          {serverError}
        </p>
      )}
      <Button type="submit" disabled={status === "sending"}>
        {status === "sending" ? (
          <>
            <span aria-hidden className="h-3 w-3 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Sending…
          </>
        ) : (
          <>
            {submitLabel} <span aria-hidden>↗</span>
          </>
        )}
      </Button>
    </form>
  );
}
