"use client";

import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/ui/page-hero";
import TextBlock from "@/components/ui/text-block";
import SectionHeading from "@/components/ui/section-heading";
import { WebinarRegistrationModal } from "@/components/forms/all-forms";
import CancelRegistration from "@/components/sections/events/cancel-registration";
import PastWebinarCard from "@/components/sections/events/past-webinar-card";
import { Reveal, StaggerGroup } from "@/components/ui/motion/reveal";
import { formatEventSchedule, EVENT_TYPE_LABELS } from "@/lib/api/events";
import { useEvent, useEvents } from "@/lib/queries/events";

/**
 * EventDetail
 * Fetches the event (and "other upcoming events") client-side, from the
 * visitor's own browser, instead of server-side from Next's render
 * environment. Some backend-side network policies reject server-to-server
 * traffic (e.g. from a hosting platform's IP range) while allowing ordinary
 * browser requests — fetching here sidesteps that entirely.
 */
export default function EventDetail({ slug }: { slug: string }) {
  const { data: event, isLoading, isError, refetch } = useEvent(slug);
  const { data: upcomingEvents } = useEvents({ upcoming: true });

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-[#DCE0E8] border-t-[#0066FF] rounded-full animate-spin" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center px-4 py-20 gap-4">
        <h1 className="text-[#1A274F] text-2xl lg:text-3xl font-bold">Couldn&apos;t load this event</h1>
        <p className="text-[#6B7280] text-sm max-w-md">
          Something went wrong fetching this event. Please try again in a moment.
        </p>
        <div className="flex items-center gap-3 mt-2">
          <button
            onClick={() => refetch()}
            className="px-6 py-3 rounded-full bg-[#0066FF] text-white text-sm font-semibold hover:bg-[#25429A] transition-colors cursor-pointer"
          >
            Try again
          </button>
          <Link
            href="/events"
            className="px-6 py-3 rounded-full border border-[#DCE0E8] text-[#374151] text-sm font-semibold hover:border-[#0066FF] hover:text-[#0066FF] transition-colors"
          >
            Back to all events
          </Link>
        </div>
      </div>
    );
  }

  if (!event) notFound();

  const otherEvents = (upcomingEvents ?? []).filter((e) => e.slug !== slug).slice(0, 3);

  return (
    <>
      <PageHero headline={event.title} subtext={event.subtitle || undefined} backgroundImage={event.cover_image ?? undefined}>
        <div className="flex flex-wrap items-center gap-3 text-white/70 text-sm">
          <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-light-blue font-medium">
            {EVENT_TYPE_LABELS[event.event_type]}
          </span>
          {event.pillar && <span>{event.pillar.name}</span>}
        </div>
      </PageHero>

      <section className="bg-white py-14 lg:py-20">
        <div className="max-w-[860px] mx-auto px-6 flex flex-col gap-10">
          <Reveal>
            <p className="text-[#6B7280] text-sm mb-4">{formatEventSchedule(event)}</p>
            <TextBlock text={event.description} />
          </Reveal>

          {event.agenda && (
            <Reveal delay={0.1}>
              <h2 className="text-[#1A274F] text-xl lg:text-[24px] font-bold mb-4">Agenda</h2>
              <TextBlock text={event.agenda} />
            </Reveal>
          )}

          {event.speakers && event.speakers.length > 0 && (
            <Reveal delay={0.15}>
              <h2 className="text-[#1A274F] text-xl lg:text-[24px] font-bold mb-4">Speakers</h2>
              {typeof event.speakers === "string" ? (
                <p className="text-[#374151] text-base leading-[1.8]">{event.speakers}</p>
              ) : (
                <div className="flex flex-col gap-6">
                  {event.speakers.map((speaker, i) => (
                    <div key={i} className="flex gap-4">
                      {speaker.photo && (
                        <div className="relative w-14 h-14 rounded-full overflow-hidden bg-[#EAF3FB] shrink-0">
                          <Image src={speaker.photo} alt={speaker.name} fill className="object-cover" sizes="56px" />
                        </div>
                      )}
                      <div>
                        <p className="text-[#1A274F] text-base font-semibold">{speaker.name}</p>
                        <p className="text-[#6B7280] text-sm">
                          {[speaker.job_title, speaker.organization].filter(Boolean).join(", ")}
                        </p>
                        {speaker.bio && <p className="text-[#374151] text-sm leading-relaxed mt-2">{speaker.bio}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Reveal>
          )}

          <Reveal delay={0.2}>
            <div className="bg-[#EAF3FB] rounded-2xl p-8 flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div>
                  <h3 className="text-[#1A274F] text-lg font-bold mb-1">
                    {event.registration_is_open ? "Ready to join?" : "Registration is closed"}
                  </h3>
                  <p className="text-[#6B7280] text-sm">
                    {event.registration_is_open
                      ? `Save your spot for ${event.title}.`
                      : "This event is no longer open for registration."}
                  </p>
                </div>
                {event.registration_is_open && (
                  <WebinarRegistrationModal
                    eventSlug={event.slug}
                    eventTitle={event.title}
                    eventImage={event.cover_image}
                    locationType={event.location_type}
                    triggerLabel="Register now"
                    triggerClassName="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-[#0066FF] text-white text-sm font-semibold hover:bg-[#25429A] transition-colors shrink-0 cursor-pointer"
                  />
                )}
              </div>
              <CancelRegistration eventSlug={event.slug} />
            </div>
          </Reveal>

          <Link href="/events" className="inline-flex items-center gap-2 text-[#0066FF] text-sm font-semibold hover:gap-3 transition-all w-fit">
            ← Back to all events
          </Link>
        </div>
      </section>

      {otherEvents.length > 0 && (
        <section className="bg-[#F7F9FC] py-14 lg:py-20">
          <div className="max-w-270 mx-auto px-6">
            <SectionHeading title="Other Upcoming Events" className="mb-8" />
            <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {otherEvents.map((e) => (
                <PastWebinarCard key={e.slug} event={e} label="View details" />
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}
    </>
  );
}
