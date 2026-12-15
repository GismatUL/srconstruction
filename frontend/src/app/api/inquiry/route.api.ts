import { NextResponse } from "next/server";
import { validateInquiry, type InquiryInput } from "@/lib/inquiry";

/**
 * Receives contact / consultation requests.
 * If INQUIRY_ENDPOINT is set (e.g. your Laravel API), the payload is forwarded there;
 * otherwise it is only validated and logged (development).
 */
export async function POST(request: Request) {
  let body: Partial<InquiryInput>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const errors = validateInquiry(body);
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  const payload: InquiryInput = {
    name: body.name!.trim(),
    phone: body.phone!.trim(),
    email: body.email?.trim() || undefined,
    topic: body.topic?.trim() || undefined,
    message: body.message?.trim() || undefined,
    consent: true,
    source: body.source,
    apartment: body.apartment,
  };

  const endpoint = process.env.INQUIRY_ENDPOINT;
  if (!endpoint) {
    console.info("[inquiry] INQUIRY_ENDPOINT not set — received:", { ...payload, phone: "***" });
    return NextResponse.json({ ok: true });
  }

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Upstream ${res.status}`);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[inquiry] forward failed", e);
    return NextResponse.json(
      { ok: false, error: "We couldn’t send your message. Please try again or call *1144." },
      { status: 502 },
    );
  }
}
