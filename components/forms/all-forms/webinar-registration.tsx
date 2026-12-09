"use client";

import { useRef, useState } from "react";
import { FormCard, FormField, FormModal, FormRow, FormSelect, FormSubmit, FormTextarea, IcentraCheckbox, WebinarBanner } from "../form-component";
import TurnstileWidget, { type TurnstileWidgetHandle } from "../turnstile-widget";
import { useRegisterForEvent } from "@/lib/queries/events";
import { trackEvent } from "@/lib/analytics/track";
import { ApplicationSuccess, DEFAULT_WEBINAR_IMAGE, INDUSTRY_OPTS, REMINDER_OPTS, TIMEZONE_OPTS, errorText, formEntriesToObject } from "./shared";

const ATTENDANCE_MODE_OPTS = [
  { label: "Virtual / Online", value: "online" },
  { label: "In person", value: "in_person" },
];

function WebinarRegistrationContent({
  eventSlug,
  eventTitle,
  eventImage,
  locationType,
  onSuccess,
}: {
  eventSlug: string;
  eventTitle?: string;
  eventImage?: string | null;
  locationType?: "online" | "in_person" | "hybrid";
  onSuccess: () => void;
}) {
  const [agreed, setAgreed] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);
  const { mutateAsync: registerForEvent, isPending, error } = useRegisterForEvent();
  const isHybrid = locationType === "hybrid";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = formEntriesToObject(e.currentTarget);

    try {
      await registerForEvent({
        slug: eventSlug,
        data: {
          first_name: f.firstName,
          last_name: f.lastName,
          email: f.email,
          phone: f.phone,
          organization: f.organization,
          job_title: f.jobTitle,
          industry: f.industry,
          timezone: f.timezone,
          attendance_mode: isHybrid ? (f.attendanceMode as "online" | "in_person" | undefined) : undefined,
          accessibility_requirements: f.accessibilityRequirements,
          questions_for_host: f.hostQs,
          marketing_consent: agreed,
          reminder_offsets: f.reminder ? [Number(f.reminder)] : undefined,
          ...(turnstileToken && { "cf-turnstile-response": turnstileToken }),
        },
      });
      trackEvent("webinar_registration", { event_slug: eventSlug, event_title: eventTitle });
      onSuccess();
    } catch {
      turnstileRef.current?.reset();
    }
  }

  return (
    <FormCard title="Webinar Registration Form">
      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        <WebinarBanner image={eventImage || DEFAULT_WEBINAR_IMAGE} alt={eventTitle ?? "iCentra webinar"} />
        {eventTitle && (
          <p className="text-[#6B7280] text-sm -mt-2">
            Registering for <span className="text-[#1A274F] font-semibold">{eventTitle}</span>
          </p>
        )}
        <FormRow>
          <FormField label="First Name"   required name="firstName"    type="text"  placeholder="Your first name" />
          <FormField label="Last Name"             name="lastName"     type="text"  placeholder="Your last name" />
        </FormRow>
        <FormRow>
          <FormField   label="Email"              required name="email"    type="email" placeholder="Enter your active mail" />
          <FormField   label="Phone Number"                name="phone"    type="tel"   placeholder="Enter phone number" />
        </FormRow>
        <FormRow>
          <FormField  label="Organisation"                name="organization" type="text" placeholder="Your organisation" />
          <FormField  label="Job Title"                   name="jobTitle"     type="text" placeholder="Your job title" />
        </FormRow>
        <FormSelect  label="Industry"                     name="industry" options={INDUSTRY_OPTS} placeholder="Select Industry" />
        {isHybrid && (
          <FormSelect label="How will you attend?" required name="attendanceMode" options={ATTENDANCE_MODE_OPTS} placeholder="Select an option" />
        )}
        <FormSelect  label="Time Zone"                   name="timezone" options={TIMEZONE_OPTS} placeholder="Select time zone" />
        <FormTextarea label="Accessibility Requirements" name="accessibilityRequirements" rows={3} placeholder="Let us know if you need any accommodations" />
        <FormTextarea label="Questions For Host"         name="hostQs"   rows={4}     placeholder="Type your questions here..." />
        <FormSelect  label="Remind Me"                   name="reminder" options={REMINDER_OPTS} placeholder="Select a reminder" />
        <IcentraCheckbox checked={agreed} onChange={setAgreed} />
        <TurnstileWidget ref={turnstileRef} onVerify={setTurnstileToken} />
        {error && <p className="text-red-600 text-sm text-center">{errorText(error)}</p>}
        <FormSubmit label={isPending ? "Registering…" : "Register"} />
      </form>
    </FormCard>
  );
}

export function WebinarRegistrationModal({
  eventSlug,
  eventTitle,
  eventImage,
  locationType,
  triggerLabel = "Register Now",
  triggerClassName,
}: {
  eventSlug: string;
  eventTitle?: string;
  eventImage?: string | null;
  locationType?: "online" | "in_person" | "hybrid";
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
            title="You're Registered"
            message="We've saved your spot and will send a confirmation and reminders to your email."
            onClose={handleClose}
          />
        ) : (
          <WebinarRegistrationContent
            eventSlug={eventSlug}
            eventTitle={eventTitle}
            eventImage={eventImage}
            locationType={locationType}
            onSuccess={() => setSubmitted(true)}
          />
        )}
      </FormModal>
    </>
  );
}
