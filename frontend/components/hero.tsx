import { ArrowRight, FileSpreadsheet, FileText, Sparkles, Table2 } from 'lucide-react'

const fileTypes = [
  { icon: FileSpreadsheet, label: '.xlsx' },
  { icon: Table2, label: '.csv' },
  { icon: FileText, label: '.pdf' },
]

const bars = [42, 68, 55, 88, 74, 96, 61]

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden pt-28 lg:pt-36">
      {/* soft aurora field, kept quiet */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="animate-aurora absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-sky/55 blur-[110px]" />
        <div className="absolute top-24 right-0 h-[320px] w-[320px] rounded-full bg-beige blur-[90px]" />
      </div>

      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-navy/12 dark:border-white/20 bg-white/70 dark:bg-slate-800/80 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.18em] text-teal dark:text-cyan-400 uppercase backdrop-blur">
              <Sparkles className="size-3.5 text-teal dark:text-cyan-400" aria-hidden="true" />
              Business intelligence assistant
            </span>

            <h1 className="mt-7 text-balance text-[44px] leading-[1.04] font-medium tracking-[-0.02em] text-navy dark:text-white sm:text-[58px] lg:text-[68px]">
              Any file in.
              <br />
              <span className="font-serif italic font-normal text-teal dark:text-cyan-400">A real report</span> out.
            </h1>

            <p className="mt-6 max-w-[52ch] text-pretty text-[17px] leading-relaxed text-navy/65 dark:text-slate-300">
              Drop a spreadsheet, a CSV export or a scanned PDF. Lumen reads the structure, cleans
              the mess, finds what moved and writes the narrative your team can act on — in about
              forty seconds.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href="#connection"
                className="group inline-flex items-center gap-2 rounded-full bg-navy dark:bg-teal dark:text-slate-950 dark:hover:bg-cyan-300 px-6 py-3.5 text-[15px] font-medium text-white transition-colors hover:bg-teal shadow-md"
              >
                Generate a free report
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
              <a
                href="#dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-navy/15 dark:border-white/20 bg-white/50 dark:bg-slate-800/50 px-6 py-3.5 text-[15px] text-navy dark:text-slate-200 transition-colors hover:bg-sky/40 dark:hover:bg-slate-700 backdrop-blur-sm"
              >
                See the dashboard
              </a>
            </div>

            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-navy/10 dark:border-white/10 pt-7">
              {[
                ['38s', 'Median report time'],
                ['1.2M', 'Rows per upload'],
                ['24', 'Source formats'],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="font-mono text-[22px] text-navy dark:text-white font-bold">{value}</dt>
                  <dd className="mt-1 text-[13px] leading-snug text-navy/55 dark:text-slate-400">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* signature element: the glass report card */}
          <div className="relative animate-rise [animation-delay:150ms]">
            <div className="animate-glass-float relative">
              <div className="glass relative overflow-hidden rounded-3xl p-7 border border-white/60 dark:border-cyan-500/30 bg-white/75 dark:bg-[#09283e]/90 backdrop-blur-xl shadow-2xl dark:shadow-[0_8px_32px_rgba(6,182,212,0.2)]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
                >
                  <span className="animate-sheen absolute top-0 left-0 h-[160%] w-1/3 bg-gradient-to-r from-transparent via-white/70 dark:via-cyan-300/15 to-transparent" />
                </div>

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.22em] text-teal dark:text-cyan-400 uppercase">
                      Report · Q3 revenue
                    </p>
                    <p className="mt-2 font-serif text-[26px] leading-none text-navy dark:text-white">
                      sales_q3_final.xlsx
                    </p>
                  </div>
                  <span className="rounded-full bg-navy dark:bg-teal dark:text-slate-950 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-white uppercase shadow-sm">
                    ready
                  </span>
                </div>

                <div className="relative mt-7">
                  <div className="flex h-40 items-end gap-2.5">
                    {bars.map((h, i) => (
                      <div
                        key={i}
                        className="animate-grow-bar flex-1 rounded-t-sm"
                        style={{
                          height: `${h}%`,
                          animationDelay: `${300 + i * 90}ms`,
                          background:
                            i === 5
                              ? 'var(--navy)'
                              : `color-mix(in oklab, var(--teal) ${45 + i * 7}%, var(--sky))`,
                        }}
                      />
                    ))}
                  </div>
                  <div className="mt-2 flex gap-2.5">
                    {['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'].map((m) => (
                      <span
                        key={m}
                        className="flex-1 text-center font-mono text-[9px] text-navy/40 dark:text-slate-300 font-semibold"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="relative mt-5 rounded-xl border border-navy/8 dark:border-cyan-500/20 bg-white/60 dark:bg-[#071c2c]/80 p-4 backdrop-blur-sm">
                  <p className="text-[13px] leading-relaxed text-navy/70 dark:text-slate-200">
                    <span className="font-medium text-navy dark:text-white">Insight —</span> December outperformed
                    forecast by 18.4%, driven almost entirely by the enterprise tier. Two SKUs
                    account for 61% of the lift.
                  </p>
                </div>

                {/* File formats chip - placed safely inside the card so it is 100% visible on all screen sizes */}
                <div className="relative mt-4 flex items-center gap-2.5">
                  <div className="inline-flex items-center gap-3 rounded-xl border border-white/90 dark:border-cyan-500/20 bg-white/85 dark:bg-[#071c2c]/90 px-3.5 py-1.5 backdrop-blur-md shadow-sm">
                    {fileTypes.map(({ icon: Icon, label }) => (
                      <span key={label} className="flex items-center gap-1.5">
                        <Icon className="size-3.5 text-teal dark:text-cyan-400" aria-hidden="true" />
                        <span className="font-mono text-[11px] font-medium text-navy/80 dark:text-slate-200">{label}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
