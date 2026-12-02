"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { FormField, FormSelect } from "../form-component";
import TurnstileWidget, { type TurnstileWidgetHandle } from "../turnstile-widget";
import { useSubmitContactInquiry } from "@/lib/queries/contact";
import { trackEvent } from "@/lib/analytics/track";
import { errorText, formEntriesToObject } from "./shared";

const TEAM_SIZE_OPTS = ["Under 6", "6–10", "11–15", "More than 15"];

const TIMING_OPTS = ["Within 1 month", "1–3 months", "3–6 months", "Exploring"];

/**
 * AlignmentRetreatRequestForm
 * Inline "Request an Alignment Retreat" form on /what-we-do/continuous-transformation/alignment-retreat.
 * POST /api/v1/contact/inquiries/ — role, team size, and timing have no
 * dedicated columns on that endpoint, so they fold into the message body,
 * same pattern as the Assessment and Consultation request forms.
 */
export function AlignmentRetreatRequestForm() {
  const [agreed, setAgreed] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);
  const { mutateAsync: submitInquiry, isPending, error } = useSubmitContactInquiry();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = formEntriesToObject(e.currentTarget);
    const [firstName, ...rest] = (f.fullName ?? "").trim().split(/\s+/);

    const message = [
      f.role && `Role: ${f.role}`,
      f.teamSize && `Size of leadership team: ${f.teamSize}`,
      f.timing && `Preferred timing: ${f.timing}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await submitInquiry({
        first_name: firstName,
        last_name: rest.join(" ") || undefined,
        email: f.email,
        organization: f.organization,
        subject: "Alignment Retreat Request",
        message: message || "(No additional details provided.)",
        marketing_consent: agreed,
        ...(turnstileToken && { "cf-turnstile-response": turnstileToken }),
      });
      trackEvent("alignment_retreat_request", { team_size: f.teamSize, timing: f.timing });
      setSubmitted(true);
    } catch {
      turnstileRef.current?.reset();
    }
  }

  if (submitted) {
    return (
      <div className="w-full max-w-[460px] bg-white rounded-3xl px-8 py-10 flex flex-col items-center text-center gap-4">
        <span className="w-14 h-14 rounded-full bg-[#0066FF]/10 flex items-center justify-center">
          <svg className="w-7 h-7 text-[#0066FF]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </span>
        <h3 className="text-[#1A274F] text-xl font-bold">Request Received</h3>
        <p className="text-[#374151] text-sm leading-relaxed">
          Thanks for requesting an Alignment Retreat. A member of our team will reach out to scope your team, your
          priorities, and the right format.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="mt-2 px-7 py-3 rounded-full bg-[#0066FF] text-white text-sm font-semibold hover:bg-[#25429A] transition-colors cursor-pointer"
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-[460px] bg-white rounded-3xl px-8 py-8 flex flex-col gap-4"
    >
      <h3 className="text-[#1A274F] text-xl font-bold mb-1">Request an Alignment Retreat</h3>
      <FormField label="Full name" required name="fullName" type="text" placeholder="Enter your full name" />
      <FormField label="Work email" required name="email" type="email" placeholder="Enter your work email" />
      <FormField label="Organization" required name="organization" type="text" placeholder="Enter your organization" />
      <FormField label="Role" required name="role" type="text" placeholder="e.g. CEO, COO, Managing Director" />
      <FormSelect label="Size of leadership team" name="teamSize" options={TEAM_SIZE_OPTS} placeholder="Select size" />
      <FormSelect label="Preferred timing" name="timing" options={TIMING_OPTS} placeholder="Select timing" />
      <label className="flex items-start gap-3 cursor-pointer group">
        <div className="relative mt-0.5 shrink-0">
          <input
            type="checkbox"
            required
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="sr-only"
          />
          <div
            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
              agreed ? "bg-[#0066FF] border-[#0066FF]" : "bg-white border-[#DCE0E8] group-hover:border-[#0066FF]"
            }`}
          >
            {agreed && (
              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
        </div>
        <span className="text-[#374151] text-xs leading-relaxed">
          I agree to iCentra contacting me about this request, in line with the{" "}
          <Link href="/legal/privacy" className="text-[#0066FF] font-semibold hover:underline">
            Privacy Policy
          </Link>
          .
        </span>
      </label>
      <TurnstileWidget ref={turnstileRef} onVerify={setTurnstileToken} />
      {error && <p className="text-red-600 text-sm text-center">{errorText(error)}</p>}
      <button
        type="submit"
        disabled={isPending}
        className="mt-2 w-full py-3.5 rounded-full bg-[#0066FF] text-white text-sm font-semibold hover:bg-[#25429A] disabled:opacity-60 transition-colors cursor-pointer"
      >
        {isPending ? "Sending…" : "Request an Alignment Retreat"}
      </button>
    </form>
  );
}
