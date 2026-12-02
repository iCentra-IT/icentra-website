"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

interface PageHeroProps {
  /** Large headline — supports "\n" for line breaks */
  headline: string;
  /** Optional paragraph below the headline */
  subtext?: string;
  /** Optional small uppercase pill rendered above the headline, e.g. "What We Do · Continuous Transformation" */
  eyebrow?: string;
  /** Optional breadcrumb trail rendered above the eyebrow, e.g. [{label:"Continuous Transformation", href:"/what-we-do/continuous-transformation"}, {label:"Alignment Retreat"}] */
  breadcrumb?: { label: string; href?: string }[];
  /** Optional extra content (breadcrumb, badge, CTA) below subtext */
  children?: ReactNode;
  /** Overrides the default shared texture with a page-specific photo (e.g. an event's cover image). */
  backgroundImage?: string;
}

/**
 * PageHero
 * Full-width deep-blue hero banner with dot-texture background,
 * large bold white headline, cyan underline accent, and subtext.
 * Used on inner pages (About Us, Services, Careers, etc.)
 *
 * Usage:
 *   <PageHero
 *     headline={"History of\nour firm"}
 *     subtext="Founded in 2009 in Abuja, Nigeria…"
 *   />
 */
export default function PageHero({ headline, subtext, eyebrow, breadcrumb, children, backgroundImage }: PageHeroProps) {
  return (
    <section className="relative w-full overflow-hidden bg-no-repeat bg-cover bg-center" style={{
      backgroundImage: backgroundImage
        ? `linear-gradient(rgba(1,15,55,0.6), rgba(1,15,55,0.6)), url('${backgroundImage}')`
        : "url('/images/bg.jpg')"
    }}>

      {/* ── Content ── */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 pt-20 pb-16 lg:pt-24 lg:pb-20">

        {/* Breadcrumb */}
        {breadcrumb && breadcrumb.length > 0 && (
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="text-white/60 text-xs mb-4"
          >
            {breadcrumb.map((item, i) => (
              <span key={item.label}>
                {i > 0 && <span className="mx-1.5">›</span>}
                {item.href ? (
                  <Link href={item.href} className="hover:text-light-blue transition-colors">
                    {item.label}
                  </Link>
                ) : (
                  item.label
                )}
              </span>
            ))}
          </motion.p>
        )}

        {/* Eyebrow */}
        {eyebrow && (
          <motion.span
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="inline-block text-light-blue text-xs font-bold tracking-[0.18em] uppercase border border-white/20 rounded-full px-4 py-1.5 mb-5"
          >
            {eyebrow}
          </motion.span>
        )}

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-white font-extrabold leading-[1.05] text-3xl sm:text-4xl lg:text-5xl max-w-4xl"
        >
          {headline.split("\n").map((line, i) => (
            <span key={i} className="block">{line}</span>
          ))}
        </motion.h1>

        {/* Cyan underline accent */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
          style={{ transformOrigin: "left" }}
          className="mt-4 mb-7 w-27.5 h-1 rounded-full bg-light-blue"
        />

        {/* Subtext */}
        {subtext && (
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.25 }}
            className="text-white/75 text-base lg:text-base leading-[1.8] max-w-2xl"
          >
            {subtext}
          </motion.p>
        )}

        {/* Optional slot (breadcrumb, badge, CTA button, etc.) */}
        {children && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.35 }}
            className="mt-7"
          >
            {children}
          </motion.div>
        )}
      </div>
    </section>
  );
}