"use client";

import Link from "next/link";
import { trackEvent } from "@/lib/analytics/track";

/** "Book a Scoping Call" — fires the alignment_retreat_booking GA4 event on click. */
export function ScopingCallLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackEvent("alignment_retreat_booking")}
      className={className}
    >
      {children}
    </Link>
  );
}
