import Image from 'next/image'
import { Braces, GitCompareArrows, ScanLine, Wand2 } from 'lucide-react'

const capabilities = [
  {
    icon: ScanLine,
    title: 'Reads the file, not the filename',
    body: 'Merged cells, multi-tab workbooks, scanned invoices, footnotes. InsightFlow resolves the real table underneath before a single number is used.',
  },
  {
    icon: Wand2,
    title: 'Cleans without asking',
    body: 'Duplicate rows, mixed date formats, currency strings and blank columns are normalised, and every correction is listed in the audit trail.',
  },
  {
    icon: GitCompareArrows,
    title: 'Finds what actually moved',
    body: 'Period-over-period deltas, cohort drift and outliers are ranked by materiality, so the report leads with the number worth a meeting.',
  },
  {
    icon: Braces,
    title: 'Explains itself in plain language',
    body: 'Each finding ships with the query that produced it. Hand the report to finance or to an engineer and both get what they need.',
  },
]

export function AboutSection() {
  return (
    <section id="about" className="relative py-4 sm:py-6 lg:py-8">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl sm:rounded-[2.5rem] p-6 sm:p-10 lg:p-16 border border-[#071a3d]/30 dark:border-[#c78c06]/30 shadow-2xl bg-white dark:bg-[#070f1c]">
          {/* Light Mode About background image */}
          <Image
            src="/about-light-mode.png"
            alt="About Section Light Background"
            fill
            className="object-cover object-center scale-[1.08] brightness-105 contrast-105 dark:hidden opacity-40"
            priority
            unoptimized
          />

          {/* Dark Mode About background image */}
          <Image
            src="/about-dark-mode.png"
            alt="About Section Dark Background"
            fill
            className="object-cover object-center scale-[1.08] brightness-105 contrast-105 hidden dark:block opacity-40"
            priority
            unoptimized
          />

          <div className="relative z-10 grid gap-8 sm:gap-12 lg:grid-cols-[0.85fr_1.15fr]">
            {/* Left Column */}
            <div className="flex flex-col justify-between">
              <div>
                <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#071a3d] dark:text-[#c78c06] uppercase font-bold">
                  01 — About
                </p>
                <h2 className="mt-4 sm:mt-5 text-balance text-[32px] sm:text-[40px] lg:text-[44px] leading-[1.1] font-semibold tracking-[-0.015em] text-[#071a3d] dark:text-[#ddd3d2] drop-shadow-sm">
                  An analyst that reads
                  <span className="font-serif italic font-normal text-[#071a3d] dark:text-[#c78c06]"> every row</span>
                </h2>

                <div className="mt-5 sm:mt-6 max-w-[46ch] rounded-2xl bg-[#fdf7d3] dark:bg-[#22333b]/90 backdrop-blur-xl border border-[#071a3d]/30 dark:border-[#c78c06]/40 p-4 sm:p-5 shadow-lg">
                  <p className="text-[15px] sm:text-[16.5px] leading-relaxed text-[#071a3d] dark:text-[#ddd3d2] font-normal">
                    Most teams do not lack data — they lack the{' '}
                    <span className="font-semibold text-[#071a3d] dark:text-[#c78c06] underline decoration-[#071a3d]/50 dark:decoration-[#c78c06] decoration-2 underline-offset-4">
                      two days
                    </span>{' '}
                    it takes to make sense of it. InsightFlow closes that gap by treating a raw file the way a senior analyst would:{' '}
                    <span className="font-semibold text-[#071a3d] dark:text-[#c78c06]">verify, clean, compare, then explain</span>.
                  </p>
                </div>
              </div>

              {/* Mobile / Small screen button */}
              <div className="mt-6 sm:mt-8 lg:hidden">
                <a
                  href="#connection"
                  className="inline-flex items-center gap-2 rounded-full bg-[#071a3d] text-white dark:bg-[#c78c06] dark:text-black backdrop-blur-xl border border-[#071a3d] dark:border-[#c78c06] px-5 py-2.5 font-mono text-[11px] sm:text-[12px] tracking-[0.1em] font-bold uppercase transition-all duration-300 hover:bg-[#ffee8c] hover:text-[#071a3d] dark:hover:bg-[#ffee8c] dark:hover:text-black shadow-md hover:scale-[1.02]"
                >
                  How the engine works →
                </a>
              </div>
            </div>

            {/* Right Column - Theme Matching Glass Cards */}
            <div className="flex flex-col gap-3.5 sm:gap-4">
              {/* Large screen top-of-cards button */}
              <div className="hidden lg:flex items-center justify-start pb-1">
                <a
                  href="#connection"
                  className="inline-flex items-center gap-2 rounded-full bg-[#071a3d] text-white dark:bg-[#c78c06] dark:text-black backdrop-blur-xl border border-[#071a3d] dark:border-[#c78c06] px-5 py-2.5 font-mono text-[11px] sm:text-[12px] tracking-[0.1em] font-bold uppercase transition-all duration-300 hover:bg-[#ffee8c] hover:text-[#071a3d] dark:hover:bg-[#ffee8c] dark:hover:text-black shadow-md hover:scale-[1.02]"
                >
                  How the engine works →
                </a>
              </div>

              <div className="grid gap-3.5 sm:gap-4 grid-cols-1 sm:grid-cols-2">
                {capabilities.map(({ icon: Icon, title, body }) => (
                  <article
                    key={title}
                    className="bg-[#fdf7d3]/90 dark:bg-[#22333b]/80 backdrop-blur-xl border border-[#071a3d]/30 dark:border-[#c78c06]/35 p-5 sm:p-7 rounded-xl sm:rounded-2xl shadow-md hover:shadow-xl hover:border-[#071a3d] dark:hover:border-[#c78c06] transition-all duration-300 group"
                  >
                    <div className="p-2 sm:p-2.5 rounded-xl bg-[#071a3d]/12 dark:bg-[#c78c06]/20 border border-[#071a3d]/25 dark:border-[#c78c06]/50 w-fit group-hover:bg-[#071a3d] group-hover:text-white dark:group-hover:bg-[#c78c06] dark:group-hover:text-black transition-colors duration-300">
                      <Icon className="size-4 sm:size-5 text-[#071a3d] dark:text-[#c78c06] group-hover:text-white dark:group-hover:text-black transition-colors" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 sm:mt-5 text-[15px] sm:text-[17px] leading-snug font-semibold text-[#071a3d] dark:text-[#ddd3d2]">{title}</h3>
                    <p className="mt-2.5 sm:mt-3 text-[13px] sm:text-[14px] leading-relaxed text-[#071a3d]/75 dark:text-[#ddd3d2]/85 font-normal">{body}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
