"use client";

import { useEffect, useId, useState } from "react";
import {
  HONEYPOT_FIELD,
  LEAD_CONSENT_TEXT,
  LEAD_FAILURE_MESSAGE,
  LEAD_INTENTS,
  LEAD_INVALID_MESSAGE,
  LEAD_TIMELINES,
  validateLead,
} from "@/lib/lead-shared";

export function LeadForm({
  heading,
  compact = false,
}: {
  heading?: string;
  compact?: boolean;
}) {
  const baseId = useId().replace(/:/g, "");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [intent, setIntent] = useState("");
  const [timeline, setTimeline] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [pageUrl, setPageUrl] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const ready = validateLead({
    fullName,
    email,
    phone,
    intent,
    timeline,
    consent,
    pageUrl: "https://www.lanzacorporation.com/",
    [HONEYPOT_FIELD]: "",
  }).ok;

  useEffect(() => {
    setPageUrl(window.location.href);
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const payload = {
      fullName,
      email,
      phone,
      intent,
      timeline,
      consent,
      pageUrl: pageUrl || window.location.href,
      [HONEYPOT_FIELD]: honeypot,
    };
    const parsed = validateLead(payload);
    if (!parsed.ok && !parsed.honeypot) {
      setError(LEAD_INVALID_MESSAGE);
      return;
    }
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        let message = LEAD_FAILURE_MESSAGE;
        try {
          const data = (await response.json()) as { message?: unknown };
          if (
            data.message === LEAD_FAILURE_MESSAGE ||
            data.message === LEAD_INVALID_MESSAGE
          ) {
            message = data.message;
          }
        } catch {
          message = LEAD_FAILURE_MESSAGE;
        }
        setError(message);
        setSending(false);
        return;
      }
      setDone(true);
    } catch {
      setError(LEAD_FAILURE_MESSAGE);
      setSending(false);
    }
  }

  if (done) {
    return (
      <p className="lead-success" role="status">
        Thank you. We have your note, and we will be in touch.
      </p>
    );
  }

  return (
    <form
      className={`lead-form${compact ? " lead-form-compact" : ""}`}
      method="post"
      action="/api/lead"
      aria-label={heading || "Contact Lanza Realty Group"}
      onSubmit={onSubmit}
    >
      {heading ? <p className="lead-form-heading">{heading}</p> : null}
      <p className="lead-form-note">Every field and the consent box are required.</p>
      <div className="lead-form-grid">
        <label htmlFor={`${baseId}-name`}>
          Full name
          <input
            id={`${baseId}-name`}
            name="fullName"
            autoComplete="name"
            required
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
          />
        </label>
        <label htmlFor={`${baseId}-email`}>
          Email
          <input
            id={`${baseId}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label htmlFor={`${baseId}-phone`}>
          Phone
          <input
            id={`${baseId}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </label>
        <div className="lead-form-pair">
          <label htmlFor={`${baseId}-intent`}>
            Buying or selling?
            <select
              id={`${baseId}-intent`}
              name="intent"
              required
              value={intent}
              onChange={(event) => setIntent(event.target.value)}
            >
              <option value="">Select one</option>
              {LEAD_INTENTS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor={`${baseId}-timeline`}>
            Timeline
            <select
              id={`${baseId}-timeline`}
              name="timeline"
              required
              value={timeline}
              onChange={(event) => setTimeline(event.target.value)}
            >
              <option value="">Select one</option>
              {LEAD_TIMELINES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <input type="hidden" name="pageUrl" value={pageUrl} />
      <div className="lead-honeypot" aria-hidden="true">
        <label htmlFor={`${baseId}-company`}>
          Company website
          <input
            id={`${baseId}-company`}
            name={HONEYPOT_FIELD}
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </label>
      </div>
      <label className="lead-consent" htmlFor={`${baseId}-consent`}>
        <input
          id={`${baseId}-consent`}
          name="consent"
          type="checkbox"
          value="true"
          required
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
        />
        <span>
          {LEAD_CONSENT_TEXT}{" "}
          <a href="/privacy-policy">Privacy Policy</a> and{" "}
          <a href="/terms-and-conditions">Terms &amp; Conditions</a>.
        </span>
      </label>
      {error ? (
        <p className="lead-error" role="alert">
          {error}
        </p>
      ) : null}
      <button
        className="button button-red"
        type="submit"
        disabled={!ready || sending}
      >
        {sending ? "Sending…" : "Send this to Juan"}
      </button>
    </form>
  );
}
