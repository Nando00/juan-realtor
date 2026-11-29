import {
  LEAD_FAILURE_MESSAGE,
  LEAD_INVALID_MESSAGE,
  LEAD_SOURCE,
  type Lead,
  type LeadIntent,
  validateLead,
} from "./lead-shared";

export const HIGHLEVEL_VERSION = "v3";
export const LOFTY_LEADS_URL = "https://api.lofty.com/v1.0/leads";
export const HIGHLEVEL_UPSERT_URL =
  "https://services.leadconnectorhq.com/contacts/upsert";
export const RESEND_EMAILS_URL = "https://api.resend.com/emails";

export const DEFAULT_LEAD_NOTIFY_TO = "realtorjuanlanza@gmail.com";
export const DEFAULT_LEAD_NOTIFY_FROM =
  "Lanza Realty Group Leads <onboarding@resend.dev>";

const REQUEST_TIMEOUT_MS = 12_000;
const MAX_BODY = 20_000;

type Env = Record<string, string | undefined>;
type FetchImpl = typeof fetch;

export type DeliveryReport = {
  ok: boolean;
  delivered: string[];
  failed: { destination: string; detail: string }[];
};

function envValue(env: Env, key: string) {
  const value = env[key];
  return typeof value === "string" ? value.trim() : "";
}

export function clipChars(value: string, max: number) {
  const chars = Array.from(value);
  return chars.length <= max ? value : chars.slice(0, max).join("");
}

export function splitPersonName(fullName: string) {
  const parts = fullName.trim().split(/\s+/);
  const firstName = clipChars(parts[0] ?? "", 30);
  const rest = parts.slice(1).join(" ");
  if (!rest) return { firstName };
  return { firstName, lastName: clipChars(rest, 30) };
}

export function loftyLeadTypes(intent: LeadIntent) {
  if (intent === "Selling") return [1];
  if (intent === "Buying") return [2];
  return [1, 2];
}

export function loftyLeadBody(lead: Lead) {
  return {
    ...splitPersonName(lead.fullName),
    emails: [lead.email],
    phones: [lead.phone],
    source: LEAD_SOURCE,
    leadTypes: loftyLeadTypes(lead.intent),
    tagsAdd: ["website-lead", lead.timeline],
    content: `Timeline: ${lead.timeline}\nPage: ${lead.pageUrl}\nBuying or selling: ${lead.intent}`,
    cannotText: false,
    cannotCall: false,
    cannotEmail: false,
  };
}

export function readLoftyLeadId(body: string) {
  const match = body.match(/"leadId"\s*:\s*(\d+)/);
  return match?.[1];
}

export function highlevelUpsertBody(lead: Lead, locationId: string) {
  return {
    locationId,
    name: lead.fullName,
    email: lead.email,
    phone: lead.phone,
    source: LEAD_SOURCE,
  };
}

export function highlevelTagsBody(lead: Lead) {
  return { tags: ["website-lead", lead.timeline] };
}

export function highlevelContactId(body: string) {
  try {
    const data = JSON.parse(body) as {
      id?: unknown;
      contact?: { id?: unknown };
    };
    const id = data.contact?.id ?? data.id;
    return typeof id === "string" && id ? id : undefined;
  } catch {
    return undefined;
  }
}

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character]!,
  );
}

export function resendEmailBody(lead: Lead, env: Env = process.env) {
  const rows: [string, string][] = [
    ["Name", lead.fullName],
    ["Email", lead.email],
    ["Phone", lead.phoneDisplay],
    ["Buying or selling", lead.intent],
    ["Timeline", lead.timeline],
    ["Consent to contact", "Yes"],
    ["Page", lead.pageUrl],
  ];
  const text = rows.map(([label, value]) => `${label}: ${value}`).join("\n");
  const htmlRows = rows
    .map(
      ([label, value]) =>
        `<tr><th align="left" style="padding:8px 16px 8px 0;font:600 13px Arial,sans-serif;color:#777973;vertical-align:top;">${escapeHtml(label)}</th><td style="padding:8px 0;font:400 15px Georgia,serif;color:#222320;">${escapeHtml(value)}</td></tr>`,
    )
    .join("");
  const html = `<div style="background:#faf9f6;padding:28px;color:#222320;"><p style="margin:0 0 8px;font:600 11px Arial,sans-serif;letter-spacing:1.4px;color:#d93632;">LANZA REALTY GROUP</p><h1 style="margin:0 0 18px;font:400 32px Georgia,serif;">New website lead</h1><table style="border-collapse:collapse;">${htmlRows}</table></div>`;
  return {
    from: envValue(env, "LEAD_NOTIFY_FROM") || DEFAULT_LEAD_NOTIFY_FROM,
    to: envValue(env, "LEAD_NOTIFY_TO") || DEFAULT_LEAD_NOTIFY_TO,
    subject: `New website lead: ${lead.fullName.replace(/[\r\n]+/g, " ")}`,
    text,
    html,
  };
}

function snippet(status: number, body: string) {
  return `HTTP ${status}: ${body.replace(/\s+/g, " ").slice(0, 300)}`;
}

async function postJson(
  fetchImpl: FetchImpl,
  url: string,
  headers: Record<string, string>,
  body: unknown,
) {
  const response = await fetchImpl(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  const text = await response.text();
  return { ok: response.ok, status: response.status, body: text };
}

async function sendLofty(
  lead: Lead,
  env: Env,
  fetchImpl: FetchImpl,
): Promise<{ destination: string; ok: boolean; detail: string }> {
  try {
    const result = await postJson(
      fetchImpl,
      LOFTY_LEADS_URL,
      {
        Authorization: `token ${envValue(env, "LOFTY_API_KEY")}`,
        "X-Error-Status": "true",
      },
      loftyLeadBody(lead),
    );
    if (!result.ok) {
      return {
        destination: "lofty",
        ok: false,
        detail: snippet(result.status, result.body),
      };
    }
    const leadId = readLoftyLeadId(result.body);
    return {
      destination: "lofty",
      ok: true,
      detail: leadId ? `leadId ${leadId}` : "accepted",
    };
  } catch (error) {
    return {
      destination: "lofty",
      ok: false,
      detail: error instanceof Error ? error.message : "Request failed",
    };
  }
}

async function sendHighLevel(
  lead: Lead,
  env: Env,
  fetchImpl: FetchImpl,
): Promise<{ destination: string; ok: boolean; detail: string }> {
  const headers = {
    Authorization: `Bearer ${envValue(env, "HIGHLEVEL_PRIVATE_TOKEN")}`,
    Version: HIGHLEVEL_VERSION,
  };
  try {
    const upsert = await postJson(
      fetchImpl,
      HIGHLEVEL_UPSERT_URL,
      headers,
      highlevelUpsertBody(lead, envValue(env, "HIGHLEVEL_LOCATION_ID")),
    );
    if (!upsert.ok) {
      return {
        destination: "highlevel",
        ok: false,
        detail: snippet(upsert.status, upsert.body),
      };
    }
    const contactId = highlevelContactId(upsert.body);
    if (!contactId) {
      console.error("[lead] HighLevel upsert did not return a contact id");
      return { destination: "highlevel", ok: true, detail: "upsert accepted" };
    }
    const tags = await postJson(
      fetchImpl,
      `https://services.leadconnectorhq.com/contacts/${encodeURIComponent(contactId)}/tags`,
      headers,
      highlevelTagsBody(lead),
    );
    if (!tags.ok) {
      console.error(
        "[lead] HighLevel tags failed",
        snippet(tags.status, tags.body),
      );
    }
    return { destination: "highlevel", ok: true, detail: "upsert accepted" };
  } catch (error) {
    return {
      destination: "highlevel",
      ok: false,
      detail: error instanceof Error ? error.message : "Request failed",
    };
  }
}

async function sendResend(
  lead: Lead,
  env: Env,
  fetchImpl: FetchImpl,
): Promise<{ destination: string; ok: boolean; detail: string }> {
  try {
    const result = await postJson(
      fetchImpl,
      RESEND_EMAILS_URL,
      { Authorization: `Bearer ${envValue(env, "RESEND_API_KEY")}` },
      resendEmailBody(lead, env),
    );
    if (!result.ok) {
      return {
        destination: "resend",
        ok: false,
        detail: snippet(result.status, result.body),
      };
    }
    return { destination: "resend", ok: true, detail: "accepted" };
  } catch (error) {
    return {
      destination: "resend",
      ok: false,
      detail: error instanceof Error ? error.message : "Request failed",
    };
  }
}

export async function deliverLead(
  lead: Lead,
  options: { env?: Env; fetchImpl?: FetchImpl } = {},
): Promise<DeliveryReport> {
  const env = options.env ?? process.env;
  const fetchImpl = options.fetchImpl ?? fetch;
  const jobs: Promise<{ destination: string; ok: boolean; detail: string }>[] =
    [];

  if (envValue(env, "LOFTY_API_KEY")) jobs.push(sendLofty(lead, env, fetchImpl));
  const highLevelToken = envValue(env, "HIGHLEVEL_PRIVATE_TOKEN");
  const highLevelLocation = envValue(env, "HIGHLEVEL_LOCATION_ID");
  if (highLevelToken && highLevelLocation) {
    jobs.push(sendHighLevel(lead, env, fetchImpl));
  } else if (highLevelToken || highLevelLocation) {
    console.error(
      "[lead] HighLevel needs both HIGHLEVEL_PRIVATE_TOKEN and HIGHLEVEL_LOCATION_ID",
    );
  }
  if (envValue(env, "RESEND_API_KEY")) jobs.push(sendResend(lead, env, fetchImpl));

  if (!jobs.length) {
    return {
      ok: false,
      delivered: [],
      failed: [
        { destination: "none", detail: "No lead destination is configured." },
      ],
    };
  }

  const settled = await Promise.allSettled(jobs);
  const delivered: string[] = [];
  const failed: { destination: string; detail: string }[] = [];
  for (const item of settled) {
    if (item.status === "fulfilled") {
      if (item.value.ok) delivered.push(item.value.destination);
      else failed.push(item.value);
    } else {
      failed.push({
        destination: "unknown",
        detail:
          item.reason instanceof Error ? item.reason.message : "Request failed",
      });
    }
  }
  return { ok: delivered.length > 0, delivered, failed };
}

async function readPayload(request: Request) {
  const type = request.headers.get("content-type") ?? "";
  if (type.includes("application/json")) {
    const text = await request.text();
    if (text.length > MAX_BODY) return { error: "too-large" as const };
    try {
      return { value: JSON.parse(text) as unknown };
    } catch {
      return { error: "invalid" as const };
    }
  }
  if (
    type.includes("application/x-www-form-urlencoded") ||
    type.includes("multipart/form-data")
  ) {
    const form = await request.formData();
    const value: Record<string, unknown> = {};
    for (const [key, entry] of form.entries()) {
      if (typeof entry === "string") value[key] = entry;
    }
    return { value };
  }
  return { error: "invalid" as const };
}

function originAllowed(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export async function handleLeadPost(
  request: Request,
  options: { env?: Env; fetchImpl?: FetchImpl } = {},
) {
  if (!originAllowed(request)) {
    return Response.json(
      { ok: false, message: LEAD_INVALID_MESSAGE },
      { status: 400 },
    );
  }
  const payload = await readPayload(request);
  if ("error" in payload) {
    return Response.json(
      { ok: false, message: LEAD_INVALID_MESSAGE },
      { status: 400 },
    );
  }
  let value = payload.value;
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const record = value as Record<string, unknown>;
    if (
      (record.pageUrl == null || record.pageUrl === "") &&
      request.headers.get("referer")
    ) {
      record.pageUrl = request.headers.get("referer");
    }
    value = record;
  }
  const parsed = validateLead(value);
  if (!parsed.ok) {
    if (parsed.honeypot) {
      console.info("[lead] honeypot discarded");
      return Response.json({ ok: true });
    }
    return Response.json(
      { ok: false, message: LEAD_INVALID_MESSAGE },
      { status: 400 },
    );
  }
  const delivery = await deliverLead(parsed.lead, options);
  if (!delivery.ok) {
    console.error("[lead] delivery failed", delivery.failed);
    return Response.json(
      { ok: false, message: LEAD_FAILURE_MESSAGE },
      { status: 503 },
    );
  }
  if (delivery.failed.length) {
    console.error("[lead] partial delivery failure", delivery.failed);
  }
  return Response.json({ ok: true });
}
