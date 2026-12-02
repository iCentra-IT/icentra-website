"use client";

import { useMutation } from "@tanstack/react-query";
import { submitInternshipApplication, type ApplicationAcceptedResponse } from "@/lib/api/internship";

export function useSubmitInternshipApplication() {
  return useMutation<ApplicationAcceptedResponse, Error, FormData>({
    mutationFn: (formData) => submitInternshipApplication(formData),
  });
}
