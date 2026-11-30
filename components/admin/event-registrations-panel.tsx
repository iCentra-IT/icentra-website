"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ListSkeleton, EmptyState, ErrorState } from "@/components/admin/list-states";
import { Avatar } from "@/components/admin/avatar";
import { Pagination, usePagination } from "@/components/admin/pagination";
import { MailIcon, SearchIcon, DownloadIcon } from "@/components/admin/icons";
import { useStaffMutation, useStaffQuery } from "@/lib/admin/queries";
import { downloadBlob } from "@/lib/api/client";
import {
  staffListEventRegistrations,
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

const PAGE_SIZE = 8;

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** Shown on an event's edit page — every registration for that event, newest first. */
export default function EventRegistrationsPanel({ slug }: { slug: string }) {
  const [status, setStatus] = useState<EventRegistrationStatus | "">("");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const query = useStaffQuery(
    ["event-registrations", slug, status, dateFrom, dateTo],
    (token) =>
      staffListEventRegistrations(token, slug, {
        status: status || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
      })
  );

  const exportMutation = useStaffMutation<void, { blob: Blob; filename: string | null }>((token) =>
    staffExportEventRegistrations(token, slug, {
      status: status || undefined,
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined,
    })
  );

  async function handleExport() {
    try {
      const { blob, filename } = await exportMutation.mutateAsync();
      downloadBlob(blob, filename ?? `registrations-${slug}.csv`);
    } catch {
      toast.error("Couldn't export registrations. Please try again.");
    }
  }

  const registrations = query.data;

  const filtered = useMemo(() => {
    if (!registrations) return [];
    const q = search.trim().toLowerCase();
    if (!q) return registrations;
    return registrations.filter(
      (reg) => reg.full_name.toLowerCase().includes(q) || reg.email.toLowerCase().includes(q)
    );
  }, [registrations, search]);

  const { page, setPage, totalPages, pageItems, rangeStart, rangeEnd, total } = usePagination(
    filtered,
    PAGE_SIZE,
    `${status}:${search}:${dateFrom}:${dateTo}`
  );

  return (
    <div className="bg-white rounded-2xl border border-[#DCE0E8] p-6 lg:p-8 flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h2 className="text-[#1A274F] text-lg font-bold">
          Registrations{registrations ? ` (${registrations.length})` : ""}
        </h2>
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="relative">
            <SearchIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email…"
              className="pl-9 pr-3.5 py-2 rounded-full border border-[#DCE0E8] text-[#374151] text-sm placeholder:text-[#9CA3AF] bg-white focus:outline-none focus:border-[#0066FF] transition-colors w-48"
            />
          </div>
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
            disabled={exportMutation.isPending || !registrations || registrations.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DCE0E8] text-[#374151] text-sm font-semibold hover:border-[#0066FF] hover:text-[#0066FF] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-[#DCE0E8] disabled:hover:text-[#374151]"
          >
            <DownloadIcon className="w-4 h-4" />
            {exportMutation.isPending ? "Exporting…" : "Export CSV"}
          </button>
        </div>
      </div>

      {query.isLoading && <ListSkeleton rows={3} />}

      {query.isError && <ErrorState message="Couldn't load registrations. Please try again." onRetry={() => query.refetch()} />}

      {registrations && registrations.length === 0 && (
        <EmptyState icon={<MailIcon />} title="No registrations yet" description="Attendees who register for this event will show up here." />
      )}

      {registrations && registrations.length > 0 && filtered.length === 0 && (
        <EmptyState icon={<SearchIcon />} title="No matches" description="No registrations match these filters." />
      )}

      {pageItems.length > 0 && (
        <div className="flex flex-col gap-3">
          {pageItems.map((reg) => (
            <div
              key={reg.id}
              className="border border-[#DCE0E8] rounded-xl p-4 flex flex-col gap-3 hover:border-[#0066FF]/30 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex items-start gap-3 min-w-0">
                  <Avatar name={reg.full_name} className="w-10 h-10 text-sm mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-[#1A274F] text-sm font-semibold truncate">{reg.full_name}</p>
                    <p className="text-[#6B7280] text-xs truncate">{reg.email}</p>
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
