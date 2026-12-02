"use client";

import { useMutation } from "@tanstack/react-query";
import { captureResourceDownloadLead, type ResourceDownloadInput, type ResourceDownloadResponse } from "@/lib/api/resources";

export function useCaptureResourceDownloadLead() {
  return useMutation<ResourceDownloadResponse, Error, ResourceDownloadInput>({
    mutationFn: (data) => captureResourceDownloadLead(data),
  });
}
