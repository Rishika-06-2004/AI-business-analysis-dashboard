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
    <section id="about" className="relative bg-sky/45 py-24 lg:py-32">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-teal uppercase">
              01 — About
            </p>
            <h2 className="mt-5 text-balance text-[34px] leading-[1.1] font-medium tracking-[-0.015em] text-navy sm:text-[42px]">
              An analyst that reads
              <span className="font-serif italic font-normal"> every row</span>
            </h2>
            <p className="mt-6 max-w-[42ch] text-pretty leading-relaxed text-navy/65">
              Most teams do not lack data — they lack the two days it takes to make sense of it.
              Lumen closes that gap by treating a raw file the way a senior analyst would: verify,
              clean, compare, then explain.
            </p>
            <a
              href="#learn"
              className="mt-8 inline-block border-b border-navy/25 pb-1 text-[15px] text-navy transition-colors hover:border-navy"
            >
              How the engine works
            </a>
          </div>

          <div className="grid gap-px overflow-hidden rounded-2xl border border-navy/10 bg-navy/10 sm:grid-cols-2">
            {capabilities.map(({ icon: Icon, title, body }) => (
              <article key={title} className="bg-white/85 p-7 backdrop-blur-sm">
                <Icon className="size-5 text-teal" aria-hidden="true" />
                <h3 className="mt-5 text-[17px] leading-snug font-medium text-navy">{title}</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-navy/60">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
