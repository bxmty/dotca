"use client";

import type { SubmitEvent } from "react";
import { useState } from "react";
import { Button, getButtonClassName } from "./Button";
import { TextField } from "./Field";
import StatusNote from "./StatusNote";
import BriefOptInCheckbox from "./BriefOptInCheckbox";
import {
  INCOMPLETE_EMAIL_MESSAGE,
  isEmailAddress,
  SUBMIT_FAILED_MESSAGE,
} from "../../lib/formValidation";
import { DEFAULT_LEAD_MAGNET_ASSET_LABEL } from "../../lib/lead-magnet-labels";
import type { LeadMagnetDownload } from "../../types/leadMagnet";
import { isRecord } from "@/lib/isRecord";

const EMAIL_FIELD_ID = "lead-magnet-email";
const BRIEF_FIELD_ID = "lead-magnet-brief";

function isDownloadList(value: unknown): value is LeadMagnetDownload[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (item) =>
        isRecord(item) &&
        typeof item.label === "string" &&
        typeof item.url === "string",
    )
  );
}

interface LeadMagnetGateProps {
  slug: string;
  title: string;
  assetLabel?: string;
}

/**
 * The email gate in front of a lead magnet. Deliberately lighter than
 * ContactForm: an email, the same `website` honeypot, and one unchecked
 * opt-in — no name or phone. On success it unlocks the download link in
 * place; the delivery email is the durable copy.
 */
export default function LeadMagnetGate({
  slug,
  title,
  assetLabel = DEFAULT_LEAD_MAGNET_ASSET_LABEL,
}: LeadMagnetGateProps) {
  const [email, setEmail] = useState("");
  const [wantsBrief, setWantsBrief] = useState(false);
  // Honeypot: humans never see this field; bots that fill it are dropped
  const [website, setWebsite] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [downloads, setDownloads] = useState<LeadMagnetDownload[]>([]);

  const handleSubmit = async (
    e: SubmitEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();

    const fieldError = !email.trim()
      ? "enter your email address"
      : !isEmailAddress(email)
        ? INCOMPLETE_EMAIL_MESSAGE
        : undefined;
    setEmailError(fieldError);
    if (fieldError) {
      setErrorMessage("");
      document.getElementById(EMAIL_FIELD_ID)?.focus();
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/lead-magnet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          email: email.trim(),
          website,
          wantsBrief,
        }),
      });
      const responseData: unknown = await response.json().catch(() => null);
      const reply = isRecord(responseData) ? responseData : {};

      if (!response.ok || !isDownloadList(reply.downloads)) {
        setErrorMessage(
          typeof reply.error === "string" ? reply.error : SUBMIT_FAILED_MESSAGE,
        );
        return;
      }

      setDownloads(reply.downloads);
    } catch (error) {
      console.error("Lead magnet submission error:", error);
      setErrorMessage(SUBMIT_FAILED_MESSAGE);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (downloads.length > 0) {
    return (
      <section
        className="grid max-w-[560px] content-start gap-4.5"
        aria-label={`Download ${title}`}
      >
        <StatusNote tone="ok" label="Unlocked">
          <p className="m-0">Your copy of {title} is ready.</p>
        </StatusNote>
        {downloads.map(({ label, url }) => (
          <a
            key={url}
            href={url}
            className={getButtonClassName({
              variant: "primary",
              isBlock: true,
            })}
          >
            {label}
          </a>
        ))}
        <p className="m-0 text-small text-muted">We also emailed you a copy.</p>
      </section>
    );
  }

  return (
    <form
      className="grid max-w-[560px] content-start gap-4.5"
      onSubmit={handleSubmit}
      noValidate
      aria-label={`Get ${title}`}
    >
      {errorMessage && (
        <StatusNote tone="error" label="Error">
          {errorMessage}
        </StatusNote>
      )}

      <div
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", opacity: 0 }}
      >
        <label htmlFor="lead-magnet-website">Website</label>
        <input
          type="text"
          id="lead-magnet-website"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <TextField
        id={EMAIL_FIELD_ID}
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setEmailError(undefined);
        }}
        required
        error={emailError}
      />
      <BriefOptInCheckbox
        id={BRIEF_FIELD_ID}
        isChecked={wantsBrief}
        onChange={setWantsBrief}
      />
      <Button type="submit" variant="primary" isBlock disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : assetLabel}
      </Button>
    </form>
  );
}
