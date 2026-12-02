"use client";

import { useState } from "react";
import { FormCard, FormField, FormFileUpload, FormModal, FormRow, FormSubmit, IcentraCheckbox } from "../form-component";
import { trackEvent } from "@/lib/analytics/track";
import { ApplicationSuccess, formEntriesToObject } from "./shared";

// No backend endpoint exists yet for internship applications (unlike job
// applications, which POST to /api/v1/jobs/{slug}/apply/). Rather than fake
// a "received" success state that silently drops the resume and every
// field, this opens a pre-filled email to a real, confirmed inbox and asks
// the applicant to attach their documents themselves. Swap this for a real
// API call once a backend endpoint exists — see the audit note to the team.
const INTERNSHIP_INBOX = "info@icentra.com";

function InternshipApplicationContent({ onSuccess }: { onSuccess: () => void }) {
  const [agreed, setAgreed] = useState(false);
  const [resume, setResume] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!resume) {
      setError("Please attach your resume.");
      return;
    }
    const f = formEntriesToObject(e.currentTarget);
    trackEvent("internship_application", { job_role: f.jobRole });

    const subject = `Internship Application — ${f.jobRole ?? ""}`;
    const body = [
      `Name: ${f.fullName ?? ""}`,
      `Email: ${f.email ?? ""}`,
      `Phone: ${f.phone ?? ""}`,
      `Qualification: ${f.qualification ?? ""}`,
      `Job Role: ${f.jobRole ?? ""}`,
      f.subject && `Subject: ${f.subject}`,
      "",
      "Please attach your resume, application letter, and headshot to this email before sending.",
    ]
      .filter(Boolean)
      .join("\n");
    window.location.href = `mailto:${INTERNSHIP_INBOX}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    onSuccess();
  }

  return (
    <FormCard title="Internship Application Form">
      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        <p className="text-[#6B7280] text-sm leading-relaxed -mt-2">
          This opens a pre-filled email to our team — please attach your resume and any other documents before
          sending it.
        </p>
        <FormField label="Name" required name="fullName" type="text" placeholder="Your full name" />
        <FormRow>
          <FormField label="Email" required name="email" type="email" placeholder="Your email address" />
          <FormField label="Phone Number" required name="phone" type="tel" placeholder="Your phone number" />
        </FormRow>
        <FormRow>
          <FormField label="Qualification" required name="qualification" type="text" placeholder="e.g. BSc Computer Science" />
          <FormField label="Job Role" required name="jobRole" type="text" placeholder="Area you're interested in" />
        </FormRow>
        <FormField label="Subject" name="subject" type="text" placeholder="What would you like us to know?" />
        <FormFileUpload label="Resume" required accept=".pdf,.doc,.docx" onFileChange={setResume} />
        <FormFileUpload label="Application Letter" accept=".pdf,.doc,.docx" />
        <FormFileUpload label="Your Headshot" accept=".jpg,.jpeg,.png" />
        <IcentraCheckbox checked={agreed} onChange={setAgreed} />
        {error && <p className="text-red-600 text-sm text-center">{error}</p>}
        <FormSubmit label="Continue to Email" />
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
            title="Almost Done"
            message="We've opened a pre-filled email to our team — attach your resume and any other documents, then send it to complete your application."
            onClose={handleClose}
          />
        ) : (
          <InternshipApplicationContent onSuccess={() => setSubmitted(true)} />
        )}
      </FormModal>
    </>
  );
}
