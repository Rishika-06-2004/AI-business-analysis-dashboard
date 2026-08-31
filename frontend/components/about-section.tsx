import Image from 'next/image'
import { Braces, GitCompareArrows, ScanLine, Wand2 } from 'lucide-react'

const capabilities = [
  {
    icon: ScanLine,
    title: 'Reads the file, not the filename',
    body: 'Merged cells, multi-tab workbooks, scanned invoices, footnotes. Lumen resolves the real table underneath before a single number is used.',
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
    <section id="about" className="relative py-16 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl sm:rounded-[2.5rem] p-6 sm:p-10 lg:p-16 border border-slate-200/80 dark:border-white/20 shadow-2xl bg-white dark:bg-[#070b12]">
          {/* Light Mode About background image */}
          <Image
            src="/about-light-mode.png"
            alt="About Section Light Background"
            fill
            className="object-cover object-center scale-[1.08] brightness-105 contrast-105 dark:hidden"
            priority
            unoptimized
          />

          {/* Dark Mode About background image */}
          <Image
            src="/about-dark-mode.png"
            alt="About Section Dark Background"
            fill
            className="object-cover object-center scale-[1.08] brightness-105 contrast-105 hidden dark:block"
            priority
            unoptimized
          />

          <div className="relative z-10 grid gap-8 sm:gap-12 lg:grid-cols-[0.85fr_1.15fr]">
            {/* Left Column */}
            <div className="flex flex-col justify-between">
              <div>
                <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-teal dark:text-cyan-400 uppercase font-bold">
                  01 — About
                </p>
                <h2 className="mt-4 sm:mt-5 text-balance text-[32px] sm:text-[40px] lg:text-[44px] leading-[1.1] font-semibold tracking-[-0.015em] text-navy dark:text-white drop-shadow-sm">
                  An analyst that reads
                  <span className="font-serif italic font-normal text-teal dark:text-cyan-400"> every row</span>
                </h2>

                <div className="mt-5 sm:mt-6 max-w-[46ch] rounded-2xl bg-cyan-50/70 dark:bg-cyan-950/40 backdrop-blur-xl border border-cyan-200/80 dark:border-cyan-400/30 p-4 sm:p-5 shadow-[0_4px_20px_rgba(6,182,212,0.15)]">
                  <p className="text-[15px] sm:text-[16.5px] leading-relaxed text-slate-800 dark:text-cyan-100 font-normal">
                    Most teams do not lack data — they lack the{' '}
                    <span className="font-semibold text-cyan-600 dark:text-cyan-300 underline decoration-cyan-400 decoration-2 underline-offset-4">
                      two days
                    </span>{' '}
                    it takes to make sense of it. Lumen closes that gap by treating a raw file the way a senior analyst would:{' '}
                    <span className="font-semibold text-cyan-600 dark:text-cyan-300">verify, clean, compare, then explain</span>.
                  </p>
                </div>
              </div>

              <div className="mt-6 sm:mt-8">
                <a
                  href="#connection"
                  className="inline-flex items-center gap-2 rounded-full bg-cyan-50/80 dark:bg-cyan-950/50 backdrop-blur-xl border border-cyan-300/80 dark:border-cyan-400/40 px-5 py-2.5 font-mono text-[11px] sm:text-[12px] tracking-[0.1em] text-cyan-700 dark:text-cyan-300 uppercase transition-all duration-300 hover:bg-cyan-500 hover:text-white dark:hover:bg-cyan-500 dark:hover:text-white hover:border-cyan-400 shadow-[0_4px_16px_rgba(6,182,212,0.2)] hover:shadow-[0_6px_24px_rgba(6,182,212,0.4)] hover:scale-[1.02]"
                >
                  How the engine works →
                </a>
              </div>
            </div>

            {/* Right Column - Light Cyan Glassmorphism Capability Cards */}
            <div className="grid gap-3.5 sm:gap-4 grid-cols-1 sm:grid-cols-2">
              {capabilities.map(({ icon: Icon, title, body }) => (
                <article
                  key={title}
                  className="bg-cyan-50/70 dark:bg-cyan-950/40 backdrop-blur-xl border border-cyan-200/80 dark:border-cyan-400/30 p-5 sm:p-7 rounded-xl sm:rounded-2xl shadow-[0_4px_20px_rgba(6,182,212,0.15)] hover:shadow-[0_8px_30px_rgba(6,182,212,0.3)] hover:bg-cyan-100/80 dark:hover:bg-cyan-900/50 hover:border-cyan-400/80 dark:hover:border-cyan-400/60 transition-all duration-300 group"
                >
                  <div className="p-2 sm:p-2.5 rounded-xl bg-cyan-500/15 dark:bg-cyan-400/20 border border-cyan-400/40 w-fit group-hover:bg-cyan-500 group-hover:text-white transition-colors duration-300">
                    <Icon className="size-4 sm:size-5 text-cyan-700 dark:text-cyan-300 group-hover:text-white transition-colors" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 sm:mt-5 text-[15px] sm:text-[17px] leading-snug font-semibold text-slate-900 dark:text-white">{title}</h3>
                  <p className="mt-2.5 sm:mt-3 text-[13px] sm:text-[14px] leading-relaxed text-slate-700 dark:text-cyan-100/90 font-normal">{body}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
