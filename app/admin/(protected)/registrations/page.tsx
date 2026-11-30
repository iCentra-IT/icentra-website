"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ListSkeleton, EmptyState, ErrorState } from "@/components/admin/list-states";
import { Avatar } from "@/components/admin/avatar";
import { Pagination, usePagination } from "@/components/admin/pagination";
import { MailIcon, SearchIcon, DownloadIcon } from "@/components/admin/icons";
import { useStaffMutation, useStaffQuery } from "@/lib/admin/queries";
import { downloadBlob } from "@/lib/api/client";
import {
  staffListAllEventRegistrations,
  staffExportEventRegistrations,
  EVENT_REGISTRATION_STATUS_LABELS,
  type EventRegistrationStatus,
} from "@/lib/api/events";

const STATUS_BADGE: Record<EventRegistrationStatus, string> = {
  registered: "bg-[#EAF3FB] text-[#0066FF]",
  attended: "bg-[#DCFCE7] text-[#15803D]",
  waitlisted: "bg-[#FEF3C7] text-[#92400E]",
  no_show: "bg-[#FEE2E2] text-[#B91C1C]",
  cancelled: "bg-[#F7F9FC] text-[#6B7280]",
};

const PAGE_SIZE = 10;

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function AllRegistrationsPage() {
  const [status, setStatus] = useState<EventRegistrationStatus | "">("");
  const [eventSlug, setEventSlug] = useState("");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const query = useStaffQuery(["event-registrations", "all"], staffListAllEventRegistrations);
  const all = useMemo(() => query.data ?? [], [query.data]);

  const eventOptions = useMemo(() => {
    const seen = new Map<string, string>();
    all.forEach((reg) => seen.set(reg.eventSlug, reg.eventTitle));
    return Array.from(seen.entries());
  }, [all]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return all.filter(
      (reg) =>
        (!status || reg.status === status) &&
        (!eventSlug || reg.eventSlug === eventSlug) &&
        (!dateFrom || reg.registered_at >= dateFrom) &&
        (!dateTo || reg.registered_at <= `${dateTo}T23:59:59`) &&
        (!q || reg.full_name.toLowerCase().includes(q) || reg.email.toLowerCase().includes(q))
    );
  }, [all, status, eventSlug, dateFrom, dateTo, search]);

  const { page, setPage, totalPages, pageItems, rangeStart, rangeEnd, total } = usePagination(
    filtered,
    PAGE_SIZE,
    `${status}:${eventSlug}:${search}:${dateFrom}:${dateTo}`
  );

  // The backend only exports one event at a time, so exporting needs a specific event selected.
  const exportMutation = useStaffMutation<void, { blob: Blob; filename: string | null }>((token) =>
    staffExportEventRegistrations(token, eventSlug, {
      status: status || undefined,
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined,
    })
  );

  async function handleExport() {
    try {
      const { blob, filename } = await exportMutation.mutateAsync();
      downloadBlob(blob, filename ?? `registrations-${eventSlug}.csv`);
    } catch {
      toast.error("Couldn't export registrations. Please try again.");
    }
  }

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[#1A274F] text-xl lg:text-2xl font-bold">Event Registrations</h1>
          <p className="text-[#6B7280] text-sm mt-1">Every registration across every event, newest first.</p>
        </div>
        {query.data && (
          <span className="px-4 py-2 rounded-full bg-white border border-[#DCE0E8] text-[#1A274F] text-sm font-bold shrink-0">
            {all.length} total
          </span>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-[#DCE0E8] p-4 flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <SearchIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email…"
            className="w-full pl-9 pr-3.5 py-2 rounded-full border border-[#DCE0E8] text-[#374151] text-sm placeholder:text-[#9CA3AF] bg-white focus:outline-none focus:border-[#0066FF] transition-colors"
          />
        </div>
        <select
          value={eventSlug}
          onChange={(e) => setEventSlug(e.target.value)}
          className="px-3.5 py-2 rounded-full border border-[#DCE0E8] text-[#374151] text-sm font-medium bg-white cursor-pointer"
        >
          <option value="">All events</option>
          {eventOptions.map(([slug, title]) => (
            <option key={slug} value={slug}>
              {title}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as EventRegistrationStatus | "")}
          className="px-3.5 py-2 rounded-full border border-[#DCE0E8] text-[#374151] text-sm font-medium bg-white cursor-pointer"
        >
          <option value="">All statuses</option>
          {Object.entries(EVENT_REGISTRATION_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-1.5">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="From date"
            max={dateTo || undefined}
            className="px-3 py-2 rounded-full border border-[#DCE0E8] text-[#374151] text-sm bg-white focus:outline-none focus:border-[#0066FF] transition-colors"
          />
          <span className="text-[#9CA3AF] text-xs">–</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            aria-label="To date"
            min={dateFrom || undefined}
            className="px-3 py-2 rounded-full border border-[#DCE0E8] text-[#374151] text-sm bg-white focus:outline-none focus:border-[#0066FF] transition-colors"
          />
        </div>
        <button
          onClick={handleExport}
          disabled={!eventSlug || exportMutation.isPending}
          title={!eventSlug ? "Select an event above to export its registrations" : undefined}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DCE0E8] text-[#374151] text-sm font-semibold hover:border-[#0066FF] hover:text-[#0066FF] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-[#DCE0E8] disabled:hover:text-[#374151]"
        >
          <DownloadIcon className="w-4 h-4" />
          {exportMutation.isPending ? "Exporting…" : "Export CSV"}
        </button>
      </div>

      {!eventSlug && (
        <p className="text-[#9CA3AF] text-xs -mt-2">Select a specific event above to enable CSV export for it.</p>
      )}

      {query.isLoading && <ListSkeleton rows={5} />}

      {query.isError && <ErrorState message="Couldn't load registrations. Please try again." onRetry={() => query.refetch()} />}

      {query.data && filtered.length === 0 && (
        <EmptyState
          icon={all.length === 0 ? <MailIcon /> : <SearchIcon />}
          title={all.length === 0 ? "No registrations yet" : "No matches"}
          description={all.length === 0 ? "Attendees across all events will show up here." : "No registrations match these filters."}
        />
      )}

      {pageItems.length > 0 && (
        <div className="flex flex-col gap-3">
          {pageItems.map((reg) => (
            <div
              key={reg.id}
              className="bg-white border border-[#DCE0E8] rounded-xl p-4 flex flex-col gap-3 hover:border-[#0066FF]/30 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex items-start gap-3 min-w-0">
                  <Avatar name={reg.full_name} className="w-10 h-10 text-sm mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-[#1A274F] text-sm font-semibold truncate">{reg.full_name}</p>
                    <p className="text-[#6B7280] text-xs truncate">{reg.email}</p>
                    <Link
                      href={`/admin/events/${reg.eventSlug}/edit`}
                      className="text-[#0066FF] text-xs font-semibold hover:underline"
                    >
                      {reg.eventTitle}
                    </Link>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${STATUS_BADGE[reg.status]}`}>
                  {EVENT_REGISTRATION_STATUS_LABELS[reg.status]}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2 text-xs pl-0 sm:pl-[52px]">
                <div>
                  <p className="text-[#9CA3AF]">Registered</p>
                  <p className="text-[#374151] font-medium">{formatDate(reg.registered_at)}</p>
                </div>
                <div>
                  <p className="text-[#9CA3AF]">Organization</p>
                  <p className="text-[#374151] font-medium truncate">{reg.organization || "—"}</p>
                </div>
                <div>
                  <p className="text-[#9CA3AF]">Job Title</p>
                  <p className="text-[#374151] font-medium truncate">{reg.job_title || "—"}</p>
                </div>
                <div>
                  <p className="text-[#9CA3AF]">Timezone</p>
                  <p className="text-[#374151] font-medium">{reg.timezone || "—"}</p>
                </div>
              </div>

              {reg.questions_for_host && (
                <p className="text-[#374151] text-xs leading-relaxed pt-2 border-t border-[#F0F1F3] pl-0 sm:pl-[52px]">
                  <span className="text-[#9CA3AF]">Question: </span>
                  {reg.questions_for_host}
                </p>
              )}
            </div>
          ))}

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            rangeStart={rangeStart}
            rangeEnd={rangeEnd}
            total={total}
            itemLabel="registrations"
          />
        </div>
      )}
    </div>
  );
}
