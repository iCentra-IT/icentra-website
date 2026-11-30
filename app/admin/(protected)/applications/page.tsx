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
  staffListAllJobApplications,
  staffExportJobApplications,
  JOB_APPLICATION_STATUS_LABELS,
  REFERRAL_SOURCE_LABELS,
  type JobApplicationStatus,
} from "@/lib/api/jobs";

const STATUS_BADGE: Record<JobApplicationStatus, string> = {
  new: "bg-[#EAF3FB] text-[#0066FF]",
  reviewing: "bg-[#FEF3C7] text-[#92400E]",
  shortlisted: "bg-[#E0E7FF] text-[#3730A3]",
  interview: "bg-[#DBEAFE] text-[#1D4ED8]",
  offer: "bg-[#DCFCE7] text-[#15803D]",
  hired: "bg-[#DCFCE7] text-[#15803D]",
  rejected: "bg-[#FEE2E2] text-[#B91C1C]",
  withdrawn: "bg-[#F7F9FC] text-[#6B7280]",
};

const PAGE_SIZE = 10;

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function AllApplicationsPage() {
  const [status, setStatus] = useState<JobApplicationStatus | "">("");
  const [jobSlug, setJobSlug] = useState("");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const query = useStaffQuery(["job-applications", "all"], staffListAllJobApplications);
  const all = useMemo(() => query.data ?? [], [query.data]);

  const jobOptions = useMemo(() => {
    const seen = new Map<string, string>();
    all.forEach((app) => seen.set(app.jobSlug, app.jobTitle));
    return Array.from(seen.entries());
  }, [all]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return all.filter(
      (app) =>
        (!status || app.status === status) &&
        (!jobSlug || app.jobSlug === jobSlug) &&
        (!dateFrom || app.created_at >= dateFrom) &&
        (!dateTo || app.created_at <= `${dateTo}T23:59:59`) &&
        (!q || app.full_name.toLowerCase().includes(q) || app.email.toLowerCase().includes(q))
    );
  }, [all, status, jobSlug, dateFrom, dateTo, search]);

  const { page, setPage, totalPages, pageItems, rangeStart, rangeEnd, total } = usePagination(
    filtered,
    PAGE_SIZE,
    `${status}:${jobSlug}:${search}:${dateFrom}:${dateTo}`
  );

  // The backend only exports one job at a time, so exporting needs a specific job selected.
  const exportMutation = useStaffMutation<void, { blob: Blob; filename: string | null }>((token) =>
    staffExportJobApplications(token, jobSlug, {
      status: status || undefined,
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined,
    })
  );

  async function handleExport() {
    try {
      const { blob, filename } = await exportMutation.mutateAsync();
      downloadBlob(blob, filename ?? `applications-${jobSlug}.csv`);
    } catch {
      toast.error("Couldn't export applications. Please try again.");
    }
  }

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[#1A274F] text-xl lg:text-2xl font-bold">Job Applications</h1>
          <p className="text-[#6B7280] text-sm mt-1">Every applicant across every job opening, newest first.</p>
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
          value={jobSlug}
          onChange={(e) => setJobSlug(e.target.value)}
          className="px-3.5 py-2 rounded-full border border-[#DCE0E8] text-[#374151] text-sm font-medium bg-white cursor-pointer"
        >
          <option value="">All jobs</option>
          {jobOptions.map(([slug, title]) => (
            <option key={slug} value={slug}>
              {title}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as JobApplicationStatus | "")}
          className="px-3.5 py-2 rounded-full border border-[#DCE0E8] text-[#374151] text-sm font-medium bg-white cursor-pointer"
        >
          <option value="">All statuses</option>
          {Object.entries(JOB_APPLICATION_STATUS_LABELS).map(([value, label]) => (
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
          disabled={!jobSlug || exportMutation.isPending}
          title={!jobSlug ? "Select a job above to export its applications" : undefined}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DCE0E8] text-[#374151] text-sm font-semibold hover:border-[#0066FF] hover:text-[#0066FF] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-[#DCE0E8] disabled:hover:text-[#374151]"
        >
          <DownloadIcon className="w-4 h-4" />
          {exportMutation.isPending ? "Exporting…" : "Export CSV"}
        </button>
      </div>

      {!jobSlug && (
        <p className="text-[#9CA3AF] text-xs -mt-2">Select a specific job above to enable CSV export for it.</p>
      )}

      {query.isLoading && <ListSkeleton rows={5} />}

      {query.isError && <ErrorState message="Couldn't load applications. Please try again." onRetry={() => query.refetch()} />}

      {query.data && filtered.length === 0 && (
        <EmptyState
          icon={all.length === 0 ? <MailIcon /> : <SearchIcon />}
          title={all.length === 0 ? "No applications yet" : "No matches"}
          description={all.length === 0 ? "Applicants across all job openings will show up here." : "No applications match these filters."}
        />
      )}

      {pageItems.length > 0 && (
        <div className="flex flex-col gap-3">
          {pageItems.map((app) => (
            <div
              key={app.id}
              className="bg-white border border-[#DCE0E8] rounded-xl p-4 flex flex-col gap-3 hover:border-[#0066FF]/30 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex items-start gap-3 min-w-0">
                  <Avatar name={app.full_name} className="w-10 h-10 text-sm mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-[#1A274F] text-sm font-semibold truncate">{app.full_name}</p>
                    <p className="text-[#6B7280] text-xs truncate">{app.email}{app.phone ? ` · ${app.phone}` : ""}</p>
                    <Link
                      href={`/admin/jobs/${app.jobSlug}/edit`}
                      className="text-[#0066FF] text-xs font-semibold hover:underline"
                    >
                      {app.jobTitle}
                    </Link>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${STATUS_BADGE[app.status]}`}>
                  {JOB_APPLICATION_STATUS_LABELS[app.status]}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2 text-xs pl-0 sm:pl-[52px]">
                <div>
                  <p className="text-[#9CA3AF]">Applied</p>
                  <p className="text-[#374151] font-medium">{formatDate(app.created_at)}</p>
                </div>
                <div>
                  <p className="text-[#9CA3AF]">Referral</p>
                  <p className="text-[#374151] font-medium">{REFERRAL_SOURCE_LABELS[app.referral_source] ?? "—"}</p>
                </div>
                <div>
                  <p className="text-[#9CA3AF]">Expected Salary</p>
                  <p className="text-[#374151] font-medium">{app.expected_salary || "—"}</p>
                </div>
                <div>
                  <p className="text-[#9CA3AF]">Notice Period</p>
                  <p className="text-[#374151] font-medium">{app.notice_period || "—"}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 border-t border-[#F0F1F3] pl-0 sm:pl-[52px]">
                {app.resume && (
                  <a href={app.resume} target="_blank" rel="noopener noreferrer" className="text-[#0066FF] text-xs font-semibold hover:underline">
                    Resume →
                  </a>
                )}
                {app.cover_letter && (
                  <a href={app.cover_letter} target="_blank" rel="noopener noreferrer" className="text-[#0066FF] text-xs font-semibold hover:underline">
                    Cover Letter →
                  </a>
                )}
                {app.supporting_document && (
                  <a href={app.supporting_document} target="_blank" rel="noopener noreferrer" className="text-[#0066FF] text-xs font-semibold hover:underline">
                    Supporting Document →
                  </a>
                )}
                {app.linkedin_url && (
                  <a href={app.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-[#0066FF] text-xs font-semibold hover:underline">
                    LinkedIn →
                  </a>
                )}
              </div>
            </div>
          ))}

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            rangeStart={rangeStart}
            rangeEnd={rangeEnd}
            total={total}
            itemLabel="applications"
          />
        </div>
      )}
    </div>
  );
}
