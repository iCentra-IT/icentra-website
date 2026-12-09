import { apiPostJson } from "./client";

export interface ResourceDownloadInput {
  full_name: string;
  email: string;
  industry: string;
  phone?: string;
  company_name?: string;
  job_title?: string;
  how_heard?: string;
  resource_slug?: string;
  marketing_consent?: boolean;
  "cf-turnstile-response"?: string;
}

export interface ResourceDownloadResponse {
  message: string;
  lead_id: number;
}

/** POST /api/v1/resources/downloads/ — captures the lead before the frontend starts the actual file download. */
export function captureResourceDownloadLead(data: ResourceDownloadInput): Promise<ResourceDownloadResponse> {
  return apiPostJson("/api/v1/resources/downloads/", data);
}
