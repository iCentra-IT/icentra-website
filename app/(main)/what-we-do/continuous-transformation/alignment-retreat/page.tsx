import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import PageHero from "@/components/ui/page-hero";
import SectionHeading from "@/components/ui/section-heading";
import CultureAccordion, { type AccordionItem } from "@/components/sections/careers/culture-accordion";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/ui/motion/reveal";
import { AlignmentRetreatRequestForm } from "@/components/forms/all-forms";
import { ScopingCallLink } from "./scoping-call-link";
import { CALENDLY_URL, ALIGNMENT_RETREAT_PATH } from "@/lib/constants";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Alignment Retreat",
  description:
    "A facilitated retreat for CEOs and executive teams, from diagnosis to a 90-day drift check, built on the 4P Alignment Architecture™.",
  path: ALIGNMENT_RETREAT_PATH,
});

/* ─────────────────────────────────────────
   DATA
───────────────────────────────────────── */

const symptoms = [
  "Too many priorities, none fully resourced",
  "Projects that deliver outputs, not outcomes",
  "Capability built after the strategy needs it",
  "Leaders who agree in the room and act differently outside it",
];

const phases = [
  {
    step: "01 · DIAGNOSE",
    name: "Alignment Diagnostic",
    desc: "Your leadership team completes the 20-question Enterprise Alignment Self-Assessment ahead of the retreat.",
    getItems: [
      "Your band on the five-level Alignment Maturity Model",
      "Gaps flagged across Portfolio, Project, People, and Product",
      "A pre-retreat Alignment Brief for the CEO",
    ],
  },
  {
    step: "02 · ALIGN",
    name: "Alignment Retreat",
    desc: "A facilitated one- or two-day leadership retreat built on the 4P Alignment Architecture™, starting from your diagnostic data.",
    getItems: [
      "An enterprise alignment map, not another strategy document",
      "Named owners and decision rights for each priority",
      "Optional 4P Leader designation for the executive team",
    ],
  },
  {
    step: "03 · SUSTAIN",
    name: "90-Day Drift Check",
    desc: "iCentra returns after 90 days to test whether retreat decisions survived contact with operations, budgets, and day-to-day pressure.",
    getItems: [
      "A drift report against the retreat commitments",
      "Corrective actions for the board and executive team",
      "Option to extend into PMO and delivery support",
    ],
  },
];

const whoItsFor = [
  { bold: "CEOs and managing directors", rest: "preparing a new strategy or budget cycle" },
  { bold: "Executive teams", rest: "after a merger, restructuring, or leadership change" },
  { bold: "Boards and executive committees", rest: "whose priorities have outgrown their capacity to deliver" },
  { bold: "Public-sector leadership teams", rest: "turning policy commitments into delivery" },
];

const whyDifferent = [
  {
    title: "Starts from evidence.",
    desc: "The diagnostic gives the room a shared fact base before anyone takes a position.",
  },
  {
    title: "Ends in decisions, not documents.",
    desc: "You leave with an alignment map: priorities, owners, and decision rights across all four pillars.",
  },
  {
    title: "Comes back to check.",
    desc: "The 90-day drift check tests whether the decisions held, and what to correct if they didn't.",
  },
];

const format: { label: string; value: string }[] = [
  { label: "Retreat length", value: "One or two days, facilitated" },
  {
    label: "Participants",
    value: "The CEO and the executives who own strategy, budget, delivery, and people",
  },
  { label: "Location", value: "Your venue or an off-site location" },
  {
    label: "Before the retreat",
    value: "20-question Enterprise Alignment Self-Assessment and a CEO Alignment Brief",
  },
  { label: "After the retreat", value: "90-day drift check, with the option to extend into PMO and delivery support" },
  { label: "Investment", value: "Scoped to your team and priorities. Request a proposal." },
];

const faqItems: AccordionItem[] = [
  {
    title: "Is this a strategy off-site?",
    type: "text",
    content:
      "No. The retreat starts where strategy ends. It aligns your portfolio, execution, capability, and value delivery to the strategy you already have, so it can actually be delivered.",
  },
  {
    title: "How long does the whole engagement take?",
    type: "text",
    content:
      "The diagnostic runs before the retreat, the retreat itself takes one or two days, and the drift check takes place 90 days later.",
  },
  {
    title: "Who should attend?",
    type: "text",
    content: "The CEO and the executives who own strategy, budget, delivery, and people. The diagnostic is completed by the same group.",
  },
  {
    title: "What do we need to prepare?",
    type: "text",
    content:
      "Each leader completes the 20-question Enterprise Alignment Self-Assessment. iCentra turns the results into an Alignment Brief for the CEO before the retreat.",
  },
  {
    title: "What is the 4P Leader designation?",
    type: "text",
    content:
      "An optional iCentra designation for executives who complete the retreat and commit to leading with the 4P Alignment Architecture™.",
  },
  {
    title: "What happens after the drift check?",
    type: "text",
    content:
      "You receive a drift report and corrective actions. If you need ongoing support, the engagement can extend into PMO and delivery support through an iCentra PMO Partnership.",
  },
];

/* ─────────────────────────────────────────
   PAGE
───────────────────────────────────────── */
export default function AlignmentRetreatPage() {
  return (
    <main className="w-full overflow-x-hidden">
      {/* ══════════════════════════════════════
          1. HERO
      ══════════════════════════════════════ */}
      <PageHero
        breadcrumb={[
          { label: "Continuous Transformation", href: "/what-we-do/continuous-transformation" },
          { label: "Alignment Retreat" },
        ]}
        eyebrow="Alignment Retreat · 4P Alignment Architecture™"
        headline={"Get Your Leadership Team Aligned,\nand Keep It That Way."}
        subtext="A facilitated retreat for CEOs and executive teams, from diagnosis to a 90-day drift check, built on the 4P Alignment Architecture™."
      >
        <div className="flex flex-wrap items-center gap-4 mb-5">
          <Link
            href="#book"
            className="inline-flex items-center px-7 py-3.5 rounded-full bg-[#0066FF] text-white text-sm font-semibold hover:bg-[#25429A] transition-colors"
          >
            Book an Alignment Retreat
          </Link>
          <Link
            href="#how"
            className="inline-flex items-center px-7 py-3.5 rounded-full border border-white/40 text-white text-sm font-semibold hover:bg-white hover:text-[#1A274F] transition-colors"
          >
            See How It Works
          </Link>
        </div>
        <p className="text-white/60 text-sm">
          Built on <em className="not-italic font-semibold text-white">The Architecture of Enterprise Alignment</em> by
          Taopheek Babayeju.
        </p>
      </PageHero>

      {/* ══════════════════════════════════════
          2. THE CHALLENGE
      ══════════════════════════════════════ */}
      <section className="bg-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="max-w-3xl mb-10">
            <p className="text-[#0066FF] text-xs font-bold tracking-[0.14em] uppercase mb-3">The Challenge</p>
            <h2 className="text-[#1A274F] text-2xl lg:text-[32px] font-extrabold leading-tight mb-5">
              Most Leadership Retreats Produce Agreement. Few Produce Alignment.
            </h2>
            <p className="text-[#374151] text-base leading-[1.8]">
              Executive teams leave an off-site energized, with a fresh set of priorities. Within weeks, budgets,
              operations, and day-to-day pressure pull those decisions apart. The problem is rarely the strategy. It
              is that portfolio choices, execution, capability, and value delivery were never designed to work as one
              system.
            </p>
          </Reveal>

          <p className="text-[#1A274F] text-base font-semibold mb-5">Signs your leadership team is out of alignment:</p>
          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {symptoms.map((item) => (
              <StaggerItem key={item} className="bg-[#F7F9FC] border border-[#DCE0E8] rounded-xl p-5">
                <p className="text-[#374151] text-sm leading-relaxed">{item}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* ══════════════════════════════════════
          3. HOW IT WORKS
      ══════════════════════════════════════ */}
      <section id="how" className="bg-[#F7F9FC] py-16 lg:py-20 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="max-w-3xl mb-10">
            <p className="text-[#0066FF] text-xs font-bold tracking-[0.14em] uppercase mb-3">How It Works</p>
            <h2 className="text-[#1A274F] text-2xl lg:text-[32px] font-extrabold leading-tight mb-5">
              A Retreat That Starts With Data and Ends With Accountability
            </h2>
            <p className="text-[#374151] text-base leading-[1.8]">
              Your leadership team diagnoses alignment before the retreat, makes structural decisions during it, and
              tests whether those decisions held 90 days later. Every phase uses the 4P Alignment Architecture™:
              Portfolio, Project, People, and Product.
            </p>
          </Reveal>

          <StaggerGroup className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {phases.map((phase) => (
              <StaggerItem
                key={phase.step}
                className="bg-white border border-[#DCE0E8] border-t-4 border-t-[#0066FF] rounded-2xl p-7 flex flex-col gap-3"
              >
                <p className="text-[#0066FF] text-[11px] font-bold tracking-widest uppercase">{phase.step}</p>
                <h4 className="text-[#1A274F] text-lg font-bold">{phase.name}</h4>
                <p className="text-[#6B7280] text-sm leading-relaxed">{phase.desc}</p>
                <div className="border-t border-[#DCE0E8] pt-4 mt-auto">
                  <p className="text-[#9CA3AF] text-[11px] font-bold tracking-widest uppercase mb-2">You Get</p>
                  <ul className="flex flex-col gap-1.5">
                    {phase.getItems.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-[#374151] text-sm leading-relaxed">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#0066FF] shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* ══════════════════════════════════════
          4. MID-PAGE CTA
      ══════════════════════════════════════ */}
      <section className="bg-[#EAF3FB] py-10">
        <Reveal className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-between gap-5">
          <h2 className="text-[#1A274F] text-xl lg:text-2xl font-bold">
            Start with the diagnostic. We&apos;ll take it from there.
          </h2>
          <Link
            href="#book"
            className="inline-flex items-center px-7 py-3.5 rounded-full bg-[#0066FF] text-white text-sm font-semibold hover:bg-[#25429A] transition-colors shrink-0"
          >
            Book an Alignment Retreat
          </Link>
        </Reveal>
      </section>

      {/* ══════════════════════════════════════
          5. WHO IT'S FOR
      ══════════════════════════════════════ */}
      <section className="bg-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-[#0066FF] text-xs font-bold tracking-[0.14em] uppercase mb-3">Who It&apos;s For</p>
          <SectionHeading title="Built for Leadership Teams at a Turning Point" className="mb-10" />

          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {whoItsFor.map((item) => (
              <StaggerItem key={item.bold} className="bg-white border border-[#DCE0E8] rounded-xl p-6">
                <p className="text-[#374151] text-sm leading-relaxed">
                  <span className="font-bold text-[#1A274F]">{item.bold}</span> {item.rest}
                </p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* ══════════════════════════════════════
          6. WHY IT'S DIFFERENT
      ══════════════════════════════════════ */}
      <section className="bg-[#F7F9FC] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-[#0066FF] text-xs font-bold tracking-[0.14em] uppercase mb-3">Why It&apos;s Different</p>
          <SectionHeading title="Not Another Off-Site" className="mb-10" />

          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {whyDifferent.map((item, i) => (
              <StaggerItem key={item.title} className="flex flex-col gap-3">
                <span className="w-11 h-11 rounded-full bg-[#1A274F] text-white font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <h4 className="text-[#1A274F] text-base font-bold">{item.title}</h4>
                <p className="text-[#6B7280] text-sm leading-relaxed">{item.desc}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* ══════════════════════════════════════
          7. FORMAT
      ══════════════════════════════════════ */}
      <section className="bg-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-[#0066FF] text-xs font-bold tracking-[0.14em] uppercase mb-3">Format</p>
          <SectionHeading title="What the Engagement Looks Like" className="mb-10" />

          <Reveal className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <tbody>
                {format.map((row) => (
                  <tr key={row.label} className="border-b border-[#DCE0E8]">
                    <td className="py-4 pr-4 font-bold text-[#1A274F] align-top w-1/3 whitespace-nowrap">
                      {row.label}
                    </td>
                    <td className="py-4 text-[#374151] align-top leading-relaxed">{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════
          8. BUILT ON THE BOOK
      ══════════════════════════════════════ */}
      <section className="bg-[#0F1B3D] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row gap-10 lg:gap-14 items-center">
          <Reveal className="relative shrink-0 w-50 h-70 rounded-lg overflow-hidden shadow-2xl shadow-black/40">
            <Image
              src="/images/alignment-retreat/book-cover.jpg"
              alt="The Architecture of Enterprise Alignment, by Taopheek Babayeju"
              fill
              className="object-cover"
              sizes="200px"
            />
          </Reveal>
          <Reveal delay={0.1} className="flex-1 min-w-0 flex flex-col gap-4">
            <p className="text-light-blue text-xs font-bold tracking-[0.14em] uppercase">The Framework</p>
            <h2 className="text-white text-2xl lg:text-[32px] font-extrabold leading-tight">
              Built on <em className="not-italic">The Architecture of Enterprise Alignment</em>
            </h2>
            <p className="text-white/70 text-base leading-[1.8]">
              The retreat applies the 4P Alignment Architecture™ from Taopheek Babayeju&apos;s book: a practical model
              for keeping portfolio decisions, execution, capability, and value delivery working as one system.
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-2">
              <Link
                href="https://www.enterprisealignment.org/book#buy"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-7 py-3.5 rounded-full bg-[#0066FF] text-white text-sm font-semibold hover:bg-light-blue hover:text-[#1A274F] transition-colors"
              >
                Get the Book
              </Link>
              <Link
                href="https://www.enterprisealignment.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-7 py-3.5 rounded-full border border-white/40 text-white text-sm font-semibold hover:bg-white hover:text-[#1A274F] transition-colors"
              >
                Explore the Framework
              </Link>
            </div>
            <p className="text-white/60 text-sm mt-1">
              For individual executives: the{" "}
              <Link
                href="https://learning.icentra.com/executive-learning/enterprise-alignment"
                target="_blank"
                rel="noopener noreferrer"
                className="text-light-blue hover:underline"
              >
                Enterprise Alignment executive program
              </Link>{" "}
              on iCentra Learning.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════
          9. CLIENT PERSPECTIVE
      ══════════════════════════════════════ */}
      <section className="bg-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row gap-10 lg:gap-16">
          <Reveal className="flex-[2] min-w-0 flex flex-col gap-5">
            <p className="text-[#0066FF] text-xs font-bold tracking-[0.14em] uppercase">Client Perspective</p>
            <blockquote className="text-[#1A274F] text-lg lg:text-xl font-semibold leading-[1.5]">
              &ldquo;Building a stronger Enterprise PMO required more than processes. With iCentra&apos;s support, we
              improved portfolio governance, connected projects to institutional priorities, and developed the
              capabilities for more consistent execution.&rdquo;
            </blockquote>
            <p>
              <span className="text-[#1A274F] font-bold">Bisi Toro-Popoola</span>
              <br />
              <span className="text-[#6B7280] text-sm">
                Deputy Director &amp; Group Head, Enterprise Portfolio Management, Central Bank of Nigeria (CBN)
              </span>
            </p>
          </Reveal>

          <Reveal
            delay={0.15}
            className="flex-1 min-w-0 self-start"
          >
            <Link
              href="/industry/case-study/transforming-project-management-at-the-central-bank-of-nigeria"
              className="block border border-[#DCE0E8] rounded-2xl p-6 hover:border-[#0066FF] hover:shadow-lg hover:shadow-[#0066FF]/5 transition-all"
            >
              <p className="text-[#0066FF] text-xs font-bold tracking-[0.14em] uppercase mb-2">Case Study</p>
              <h4 className="text-[#1A274F] text-lg font-bold mb-3">
                Transforming Project Management at the Central Bank of Nigeria
              </h4>
              <span className="text-[#0066FF] text-sm font-semibold">Read the case study →</span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════
          10. FAQ
      ══════════════════════════════════════ */}
      <section className="bg-[#F7F9FC] py-16 lg:py-20">
        <div className="max-w-215 mx-auto px-6">
          <p className="text-[#0066FF] text-xs font-bold tracking-[0.14em] uppercase mb-3">FAQ</p>
          <SectionHeading title="Questions Leaders Ask" className="mb-8" />
          <div className="bg-white rounded-2xl border border-[#DCE0E8] px-6 lg:px-8">
            <CultureAccordion items={faqItems} />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          11. FINAL CTA + REQUEST FORM
      ══════════════════════════════════════ */}
      <section id="book" className="bg-[#1A274F] py-16 lg:py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row gap-12 lg:gap-16 items-center lg:items-start">
          <Reveal className="flex-1 min-w-0 flex flex-col gap-5">
            <h2 className="text-white text-[28px] lg:text-[36px] font-extrabold leading-tight">
              Align Your Leadership Team Before the Next Cycle Begins.
            </h2>
            <p className="text-white/70 text-base leading-relaxed">
              Book a 30-minute call to scope your retreat: your team, your priorities, and the right format.
            </p>
            <ScopingCallLink
              href={CALENDLY_URL}
              className="inline-flex items-center px-7 py-3.5 rounded-full bg-[#0066FF] text-white text-sm font-semibold hover:bg-[#25429A] transition-colors w-fit"
            >
              Book a Scoping Call
            </ScopingCallLink>
            <p className="text-white/60 text-sm">
              Or email{" "}
              <a href="mailto:solutions@icentra.com" className="text-light-blue font-semibold hover:underline">
                solutions@icentra.com
              </a>
            </p>
          </Reveal>

          <Reveal delay={0.15} className="flex-1 min-w-0 w-full flex justify-center lg:justify-end">
            <AlignmentRetreatRequestForm />
          </Reveal>
        </div>
      </section>
    </main>
  );
}
