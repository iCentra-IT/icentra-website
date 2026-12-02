import { apiPostForm } from "./client";

export interface ApplicationAcceptedResponse {
  message: string;
  application_id: number;
}

/** POST /api/v1/internship-applications/ — multipart (resume is a required file). */
export function submitInternshipApplication(formData: FormData): Promise<ApplicationAcceptedResponse> {
  return apiPostForm<ApplicationAcceptedResponse>("/api/v1/internship-applications/", formData);
}
