export const LEAD_FAILURE_MESSAGE =
  "Something went wrong. Please call or text (832) 379-0358.";

export const LEAD_INVALID_MESSAGE =
  "Please complete every field before sending.";

export const LEAD_CONSENT_TEXT =
  "By checking this box, you agree that Lanza Realty Group may contact you by phone, text message, or email at the number and address you provide about your inquiry, property updates, appointment reminders, and real estate offers. Message and data rates may apply. Message frequency varies. Reply STOP to opt out or HELP for help. Consent is not a condition of purchasing any property or service.";

export const LEAD_SOURCE = "Website - lanzacorporation.com";

export const HONEYPOT_FIELD = "lrg_leave_blank";

export const LEAD_INTENTS = ["Buying", "Selling", "Both"] as const;
export const LEAD_TIMELINES = [
  "ASAP",
  "1-3 months",
  "3-6 months",
  "6-12 months",
  "12+ months",
  "Just browsing",
] as const;

export type LeadIntent = (typeof LEAD_INTENTS)[number];
export type LeadTimeline = (typeof LEAD_TIMELINES)[number];

export type Lead = {
  fullName: string;
  email: string;
  phone: string;
  phoneDisplay: string;
  intent: LeadIntent;
  timeline: LeadTimeline;
  pageUrl: string;
  consent: true;
};

export type LeadValidation =
  | { ok: true; lead: Lead }
  | { ok: false; honeypot: true }
  | { ok: false; honeypot: false };

function collapse(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function hasControl(value: string) {
  return /[\u0000-\u001f\u007f]/.test(value);
}

export function normalizePhone(input: string) {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  if (
    input.trim().startsWith("+") &&
    digits.length >= 10 &&
    digits.length <= 15
  ) {
    const formatted = `+${digits}`;
    if (formatted.length <= 20) return formatted;
  }
  return null;
}

function isConsent(value: unknown) {
  return value === true || value === "true" || value === "on";
}

export function validateLead(input: unknown): LeadValidation {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, honeypot: false };
  }
  const data = input as Record<string, unknown>;
  const trap = data[HONEYPOT_FIELD];
  const trapFilled =
    typeof trap === "string" ? trap.trim().length > 0 : trap != null && trap !== "";
  if (trapFilled) return { ok: false, honeypot: true };

  if (typeof data.fullName !== "string" || typeof data.email !== "string") {
    return { ok: false, honeypot: false };
  }
  if (typeof data.phone !== "string" || typeof data.pageUrl !== "string") {
    return { ok: false, honeypot: false };
  }
  if (!isConsent(data.consent)) return { ok: false, honeypot: false };

  const fullName = collapse(data.fullName);
  const email = data.email.trim();
  const phoneDisplay = data.phone.trim();
  const pageUrl = data.pageUrl.trim();
  const intent = data.intent;
  const timeline = data.timeline;

  if (
    fullName.length < 2 ||
    fullName.length > 80 ||
    hasControl(fullName) ||
    !/\p{L}/u.test(fullName)
  ) {
    return { ok: false, honeypot: false };
  }
  if (
    email.length > 254 ||
    hasControl(email) ||
    !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email) ||
    email.includes("..")
  ) {
    return { ok: false, honeypot: false };
  }
  const phone = normalizePhone(phoneDisplay);
  if (!phone || hasControl(phoneDisplay)) return { ok: false, honeypot: false };
  if (
    typeof intent !== "string" ||
    !LEAD_INTENTS.includes(intent as LeadIntent)
  ) {
    return { ok: false, honeypot: false };
  }
  if (
    typeof timeline !== "string" ||
    !LEAD_TIMELINES.includes(timeline as LeadTimeline)
  ) {
    return { ok: false, honeypot: false };
  }
  if (
    pageUrl.length < 1 ||
    pageUrl.length > 2000 ||
    hasControl(pageUrl) ||
    !/^https?:\/\/\S+$/i.test(pageUrl)
  ) {
    return { ok: false, honeypot: false };
  }

  return {
    ok: true,
    lead: {
      fullName,
      email,
      phone,
      phoneDisplay,
      intent: intent as LeadIntent,
      timeline: timeline as LeadTimeline,
      pageUrl,
      consent: true,
    },
  };
}
