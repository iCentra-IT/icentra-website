"use client";

import { useRef, useState } from "react";
import { FormCard, FormField, FormFileUpload, FormModal, FormRow, FormSubmit, IcentraCheckbox } from "../form-component";
import TurnstileWidget, { type TurnstileWidgetHandle } from "../turnstile-widget";
import { useSubmitInternshipApplication } from "@/lib/queries/internship";
import { trackEvent } from "@/lib/analytics/track";
import { ApplicationSuccess, errorText } from "./shared";

function InternshipApplicationContent({ onSuccess }: { onSuccess: () => void }) {
  const [agreed, setAgreed] = useState(false);
  const [resume, setResume] = useState<File | null>(null);
  const [applicationLetter, setApplicationLetter] = useState<File | null>(null);
  const [headshot, setHeadshot] = useState<File | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);
  const { mutateAsync: submitInternshipApplication, isPending, error } = useSubmitInternshipApplication();

  const errorMessage = localError ?? (error ? errorText(error) : null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!resume) {
      setLocalError("Please attach your resume.");
      return;
    }
    setLocalError(null);

    const formData = new FormData(e.currentTarget);
    // Optional fields left blank would otherwise submit as "", which the
    // backend's validation rejects — omit them so it falls back to its own defaults.
    for (const [key, value] of Array.from(formData.entries())) {
      if (typeof value === "string" && value.trim() === "") formData.delete(key);
    }
    formData.set("resume", resume);
    if (applicationLetter) formData.set("application_letter", applicationLetter);
    if (headshot) formData.set("headshot", headshot);
    formData.set("marketing_consent", agreed ? "true" : "false");
    if (turnstileToken) formData.set("cf-turnstile-response", turnstileToken);

    try {
      const jobRole = formData.get("job_role");
      await submitInternshipApplication(formData);
      trackEvent("internship_application", { job_role: typeof jobRole === "string" ? jobRole : undefined });
      onSuccess();
    } catch {
      turnstileRef.current?.reset();
    }
  }

  return (
    <FormCard title="Internship Application Form">
      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        <FormField label="Name" required name="full_name" type="text" placeholder="Your full name" />
        <FormRow>
          <FormField label="Email" required name="email" type="email" placeholder="Your email address" />
          <FormField label="Phone Number" required name="phone" type="tel" placeholder="Your phone number" />
        </FormRow>
        <FormRow>
          <FormField label="Qualification" required name="qualification" type="text" placeholder="e.g. BSc Computer Science" />
          <FormField label="Job Role" required name="job_role" type="text" placeholder="Area you're interested in" />
        </FormRow>
        <FormField label="Subject" name="subject" type="text" placeholder="What would you like us to know?" />
        <FormFileUpload label="Resume" required accept=".pdf,.doc,.docx" onFileChange={setResume} />
        <FormFileUpload label="Application Letter" accept=".pdf,.doc,.docx" onFileChange={setApplicationLetter} />
        <FormFileUpload label="Your Headshot" accept=".jpg,.jpeg,.png" onFileChange={setHeadshot} />
        <IcentraCheckbox checked={agreed} onChange={setAgreed} />
        <TurnstileWidget ref={turnstileRef} onVerify={setTurnstileToken} />
        {errorMessage && <p className="text-red-600 text-sm text-center">{errorMessage}</p>}
        <FormSubmit label={isPending ? "Submitting…" : "Submit Application"} />
      </form>
    </FormCard>
  );
}

export function InternshipApplicationModal({
  triggerLabel = "Apply Now",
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
      <FormModal open={open} onClose={handleClose} maxWidth="max-w-[860px]">
        {submitted ? (
          <ApplicationSuccess
            title="Application Received"
            message="Thanks for applying. Our team will review your application and get back to you by email."
            onClose={handleClose}
          />
        ) : (
          <InternshipApplicationContent onSuccess={() => setSubmitted(true)} />
        )}
      </FormModal>
    </>
  );
}
