"use client";

import { useRef, useState } from "react";
import { FormCard, FormField, FormModal, FormSelect, FormSubmit, IcentraCheckbox } from "../form-component";
import TurnstileWidget, { type TurnstileWidgetHandle } from "../turnstile-widget";
import { useCaptureResourceDownloadLead } from "@/lib/queries/resources";
import { trackEvent } from "@/lib/analytics/track";
import { ApplicationSuccess, BROCHURE_FILE, HOW_HEARD_OPTS, INDUSTRY_OPTS, errorText, formEntriesToObject } from "./shared";

function ResourceDownloadContent({ onSuccess }: { onSuccess: () => void }) {
  const [agreed, setAgreed] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);
  const { mutateAsync: captureLead, isPending, error } = useCaptureResourceDownloadLead();

  const errorMessage = error ? errorText(error) : null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = formEntriesToObject(e.currentTarget);

    try {
      await captureLead({
        full_name: f.full_name,
        email: f.email,
        phone: f.phone,
        industry: f.industry,
        company_name: f.company_name,
        job_title: f.job_title,
        how_heard: f.how_heard,
        resource_slug: "brochure",
        marketing_consent: agreed,
        "cf-turnstile-response": turnstileToken || undefined,
      });

      trackEvent("resource_download", { resource: "corporate-brochure-2025", industry: f.industry });

      const link = document.createElement("a");
      link.href = BROCHURE_FILE;
      link.download = "iCentra-Corporate-Brochure-2025.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();

      onSuccess();
    } catch {
      turnstileRef.current?.reset();
    }
  }

  return (
    <FormCard title="Resource Download Form">
      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        <FormField  label="Full Name"              required name="full_name"    type="text"  placeholder="Your surname first" />
        <FormField  label="Email"                  required name="email"        type="email" placeholder="Enter your active mail" />
        <FormField  label="Phone Number"                    name="phone"        type="tel"   placeholder="Enter phone number" />
        <FormField  label="Company Name"                    name="company_name" type="text"  placeholder="Enter company name" />
        <FormField  label="Job Title"                       name="job_title"     type="text"  placeholder="Enter your job title" />
        <FormSelect label="Industry"               required name="industry"     options={INDUSTRY_OPTS}   placeholder="Select Industry" />
        <FormSelect label="How did you hear about us"       name="how_heard"     options={HOW_HEARD_OPTS}  placeholder="Select option" />
        <IcentraCheckbox checked={agreed} onChange={setAgreed} />
        <TurnstileWidget ref={turnstileRef} onVerify={setTurnstileToken} />
        {errorMessage && <p className="text-red-600 text-sm text-center">{errorMessage}</p>}
        <FormSubmit label={isPending ? "Preparing Download…" : "Download"} />
      </form>
    </FormCard>
  );
}

export function ResourceDownloadModal({
  triggerLabel = "Download",
  triggerClassName,
}: {
  triggerLabel?: string;
  triggerClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleClose = () => {
    setOpen(false);
    setTimeout(() => setSubmitted(false), 300);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={triggerClassName ?? "inline-flex items-center px-7 py-3.5 rounded-full bg-[#0066FF] text-white text-sm font-semibold hover:bg-[#25429A] transition-colors"}
      >
        {triggerLabel}
      </button>
      <FormModal open={open} onClose={handleClose}>
        {submitted ? (
          <ApplicationSuccess
            title="Your Download Is Starting"
            message="The iCentra corporate brochure should begin downloading automatically. If it doesn't, check your browser's download bar."
            onClose={handleClose}
          />
        ) : (
          <ResourceDownloadContent onSuccess={() => setSubmitted(true)} />
        )}
      </FormModal>
    </>
  );
}

/* ───────────────────────────────────────────────────
   8. INDIVIDUAL LEARNING FORM
   No matching backend endpoint yet — still local-only.
─────────────────────────────────────────────────── */
