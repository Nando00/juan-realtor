import assert from "node:assert/strict";
import test from "node:test";
import { handleLeadPost, loftyLeadBody, readLoftyLeadId } from "../src/lib/lead-delivery.ts";
import { LEAD_FAILURE_MESSAGE, validateLead } from "../src/lib/lead-shared.ts";

const leadInput = {
  fullName: "Juan Miguel Lanza",
  email: "reader@example.com",
  phone: "(832) 379-0358",
  intent: "Both",
  timeline: "1-3 months",
  pageUrl: "https://www.lanzacorporation.com/areas/spring-tx-realtor",
  consent: true,
  lrg_leave_blank: "",
};

function request(body, headers = {}) {
  return new Request("https://www.lanzacorporation.com/api/lead", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

test("a complete lead becomes a Lofty note with typed lead types", () => {
  const parsed = validateLead(leadInput);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.lead.phone, "+18323790358");
  const body = loftyLeadBody({
    ...parsed.lead,
    fullName: `${"A".repeat(40)} ${"B".repeat(40)}`,
  });
  assert.equal([...body.firstName].length, 30);
  assert.equal([...body.lastName].length, 30);
  assert.deepEqual(loftyLeadBody(parsed.lead).leadTypes, [1, 2]);
  assert.deepEqual(loftyLeadBody({ ...parsed.lead, intent: "Selling" }).leadTypes, [1]);
  assert.deepEqual(loftyLeadBody({ ...parsed.lead, intent: "Buying" }).leadTypes, [2]);
  assert.deepEqual(body.tagsAdd[0], "website-lead");
  assert.match(loftyLeadBody(parsed.lead).content, /Timeline: 1-3 months/);
  assert.match(loftyLeadBody(parsed.lead).content, /spring-tx-realtor/);
  assert.equal(loftyLeadBody(parsed.lead).cannotText, false);
  assert.equal(loftyLeadBody(parsed.lead).cannotCall, false);
  assert.equal(loftyLeadBody(parsed.lead).cannotEmail, false);
});

test("incomplete leads and honeypot hits are rejected before delivery", () => {
  assert.equal(validateLead({ ...leadInput, consent: false }).ok, false);
  assert.equal(validateLead({ ...leadInput, email: "not-an-email" }).ok, false);
  const trap = validateLead({ ...leadInput, lrg_leave_blank: "https://spam.test" });
  assert.equal(trap.ok, false);
  assert.equal(trap.honeypot, true);
});

test("leadId stays a full digit string", () => {
  assert.equal(readLoftyLeadId('{"leadId": 9007199254740993}'), "9007199254740993");
});

test("no configured destination returns the visitor-safe 503", async () => {
  let called = false;
  const response = await handleLeadPost(request(leadInput), {
    env: {},
    fetchImpl: async () => {
      called = true;
      return new Response("nope", { status: 500 });
    },
  });
  assert.equal(called, false);
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), {
    ok: false,
    message: LEAD_FAILURE_MESSAGE,
  });
});

test("honeypot hits succeed without calling a destination", async () => {
  let called = false;
  const response = await handleLeadPost(
    request({ ...leadInput, lrg_leave_blank: "bot" }),
    {
      env: { RESEND_API_KEY: "re_test" },
      fetchImpl: async () => {
        called = true;
        return new Response("{}", { status: 200 });
      },
    },
  );
  assert.equal(called, false);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
});

test("one successful destination is enough, and tags stay off the upsert", async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url: String(url), init });
    const target = String(url);
    if (target.includes("api.lofty.com")) {
      return new Response('{"leadId": 9007199254740993}', { status: 200 });
    }
    if (target.endsWith("/contacts/upsert")) {
      return new Response('{"contact":{"id":"contact-1"}}', { status: 201 });
    }
    if (target.endsWith("/tags")) {
      return new Response('{"tags":["website-lead"]}', { status: 201 });
    }
    return new Response("resend down", { status: 500 });
  };
  const response = await handleLeadPost(request(leadInput), {
    env: {
      LOFTY_API_KEY: "lofty-key",
      HIGHLEVEL_PRIVATE_TOKEN: "ghl-token",
      HIGHLEVEL_LOCATION_ID: "loc-1",
      RESEND_API_KEY: "re_test",
      LEAD_NOTIFY_TO: "alerts@example.com",
    },
    fetchImpl,
  });
  assert.equal(response.status, 200);
  const lofty = calls.find((call) => call.url.includes("api.lofty.com"));
  assert.equal(lofty.init.headers.Authorization, "token lofty-key");
  assert.equal(lofty.init.headers["X-Error-Status"], "true");
  const upsert = calls.find((call) => call.url.endsWith("/contacts/upsert"));
  const upsertBody = JSON.parse(upsert.init.body);
  assert.equal(upsertBody.locationId, "loc-1");
  assert.equal(upsertBody.source, "Website - lanzacorporation.com");
  assert.equal("tags" in upsertBody, false);
  assert.equal(upsert.init.headers.Version, "v3");
  assert.equal(upsert.init.headers.Authorization, "Bearer ghl-token");
  const tags = calls.find((call) => call.url.endsWith("/tags"));
  assert.deepEqual(JSON.parse(tags.init.body).tags, ["website-lead", "1-3 months"]);
  assert.ok(calls.findIndex((call) => call.url.endsWith("/tags")) > calls.findIndex((call) => call.url.endsWith("/contacts/upsert")));
  const resend = calls.find((call) => call.url.includes("api.resend.com"));
  const email = JSON.parse(resend.init.body);
  assert.equal(email.to, "alerts@example.com");
  assert.match(email.text, /Buying or selling: Both/);
  assert.match(email.html, /reader@example.com/);
  assert.equal(email.from, "Lanza Realty Group Leads <onboarding@resend.dev>");
});

test("every configured destination failing returns 503", async () => {
  const response = await handleLeadPost(request(leadInput), {
    env: { RESEND_API_KEY: "re_test" },
    fetchImpl: async () => new Response("no", { status: 422 }),
  });
  assert.equal(response.status, 503);
  const body = await response.json();
  assert.equal(body.message, LEAD_FAILURE_MESSAGE);
  assert.equal(JSON.stringify(body).includes("422"), false);
});
