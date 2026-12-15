"use client";

import { InquiryForm } from "@/components/sections/InquiryForm";
import { inquiryTopics } from "@/lib/data/site";
import { useQuery } from "@/lib/useQuery";

/** Pre-fills topic / apartment from ?project=Oscar&apartment=A38. */
export function ConsultationForm() {
  const query = useQuery();
  const project = query?.get("project") ?? undefined;
  const apartment = query?.get("apartment") ?? undefined;
  const topic = inquiryTopics.find((t) => t.toLowerCase() === project?.toLowerCase());
  const unit = apartment && /^[A-Za-z]\d{1,3}$/.test(apartment) ? apartment.toUpperCase() : undefined;

  return (
    <InquiryForm
      key={query ? `${topic}-${unit}` : "initial"}
      source="consultation"
      defaultTopic={topic}
      apartment={unit}
      submitLabel="Request a callback"
    />
  );
}
