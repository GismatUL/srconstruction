export interface InquiryInput {
  name: string;
  phone: string;
  email?: string;
  topic?: string;
  message?: string;
  consent: boolean;
  /** Where the form was sent from (contact / consultation) and optional unit context. */
  source?: string;
  apartment?: string;
}

export type InquiryErrors = Partial<Record<keyof InquiryInput, string>>;

const PHONE = /^\+?[0-9 ()-]{7,20}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Shared by the form (instant feedback) and the API route (authoritative). */
export function validateInquiry(input: Partial<InquiryInput>): InquiryErrors {
  const errors: InquiryErrors = {};
  if (!input.name || input.name.trim().length < 2) errors.name = "Please enter your name.";
  if (!input.phone || !PHONE.test(input.phone.trim())) errors.phone = "Please enter a valid phone number.";
  if (input.email && !EMAIL.test(input.email.trim())) errors.email = "Please enter a valid email address.";
  if (input.message && input.message.length > 2000) errors.message = "Please keep your message under 2000 characters.";
  if (!input.consent) errors.consent = "Please agree to be contacted about this inquiry.";
  return errors;
}
