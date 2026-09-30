import { ArrowRight, FileSpreadsheet, FileText, Sparkles, Table2 } from 'lucide-react'

const fileTypes = [
  { icon: FileSpreadsheet, label: '.xlsx' },
  { icon: Table2, label: '.csv' },
  { icon: FileText, label: '.pdf' },
]

const bars = [42, 68, 55, 88, 74, 96, 61]

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden pt-16 lg:pt-20 pb-4">
      {/* soft aurora field, kept quiet */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="animate-aurora absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-sky/55 blur-[110px]" />
        <div className="absolute top-24 right-0 h-[320px] w-[320px] rounded-full bg-beige blur-[90px]" />
      </div>

      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#071a3d]/15 dark:border-[#c78c06]/35 bg-[#fdf7d3]/80 dark:bg-[#22333b]/80 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.18em] text-[#071a3d] dark:text-[#c78c06] uppercase backdrop-blur font-bold">
              <Sparkles className="size-3.5 text-[#071a3d] dark:text-[#c78c06]" aria-hidden="true" />
              Business intelligence assistant
            </span>

            <h1 className="mt-7 text-balance text-[44px] leading-[1.04] font-medium tracking-[-0.02em] text-[#071a3d] dark:text-[#ddd3d2] sm:text-[58px] lg:text-[68px]">
              Any file in.
              <br />
              <span className="font-serif italic font-normal text-[#071a3d] dark:text-[#c78c06]">A real report</span> out.
            </h1>

            <p className="mt-6 max-w-[52ch] text-pretty text-[17px] leading-relaxed text-[#071a3d]/75 dark:text-[#ddd3d2]/85">
              Drop a spreadsheet, a CSV export or a scanned PDF. InsightFlow reads the structure, cleans
              the mess, finds what moved and writes the narrative your team can act on — in about
              forty seconds.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href="#connection"
                className="group inline-flex items-center gap-2 rounded-full bg-[#071a3d] dark:bg-[#c78c06] dark:text-black dark:hover:bg-[#ffee8c] px-6 py-3.5 text-[15px] font-medium text-white transition-colors hover:bg-[#c78c06] hover:text-black shadow-md"
              >
                Generate a free report
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
              <a
                href="#dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-[#071a3d]/20 dark:border-[#c78c06]/40 bg-[#fdf7d3] dark:bg-[#22333b]/60 px-6 py-3.5 text-[15px] text-[#071a3d] dark:text-[#ddd3d2] transition-colors hover:bg-[#ffee8c]/60 dark:hover:bg-[#22333b] backdrop-blur-sm"
              >
                See the dashboard
              </a>
            </div>

            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-[#071a3d]/15 dark:border-[#ddd3d2]/15 pt-7">
              {[
                ['38s', 'Median report time'],
                ['1.2M', 'Rows per upload'],
                ['24', 'Source formats'],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="font-mono text-[22px] text-[#071a3d] dark:text-[#ddd3d2] font-bold">{value}</dt>
                  <dd className="mt-1 text-[13px] leading-snug text-[#071a3d]/65 dark:text-[#ddd3d2]/70">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* signature element: the glass report card */}
          <div className="relative animate-rise [animation-delay:150ms]">
            <div className="animate-glass-float relative">
              <div className="glass dark:glass-dark relative overflow-hidden rounded-3xl p-7 border border-[#ffee8c] dark:border-[#c78c06]/50 bg-[#ffffff]/90 dark:!bg-[#22333b]/95 backdrop-blur-xl shadow-2xl">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
                >
                  <span className="animate-sheen absolute top-0 left-0 h-[160%] w-1/3 bg-gradient-to-r from-transparent via-[#ffee8c]/40 dark:via-[#c78c06]/30 to-transparent" />
                </div>

                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.22em] text-[#071a3d] dark:text-[#c78c06] uppercase font-bold">
                      Report · Q3 revenue
                    </p>
                    <p className="mt-2 font-serif text-[26px] leading-none text-[#071a3d] dark:text-[#ddd3d2]">
                      sales_q3_final.xlsx
                    </p>
                  </div>
                  <span className="rounded-full bg-[#ffee8c] dark:bg-[#c78c06] dark:text-black px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-[#071a3d] font-bold uppercase shadow-sm">
                    ready
                  </span>
                </div>

                <div className="relative mt-7">
                  <div className="flex h-40 items-end gap-2.5">
                    {bars.map((h, i) => (
                      <div
                        key={i}
                        className="animate-grow-bar flex-1 rounded-t-sm bg-[#071a3d] dark:bg-[#c78c06]"
                        style={{
                          height: `${h}%`,
                          animationDelay: `${300 + i * 90}ms`,
                          opacity: 0.45 + (i * 0.08),
                        }}
                      />
                    ))}
                  </div>
                  <div className="mt-2 flex gap-2.5">
                    {['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'].map((m) => (
                      <span
                        key={m}
                        className="flex-1 text-center font-mono text-[9px] text-[#071a3d]/70 dark:text-[#ddd3d2]/80 font-bold"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="relative mt-5 rounded-xl border border-[#071a3d]/15 dark:border-[#c78c06]/40 bg-[#fdf7d3]/90 dark:bg-[#000000]/80 p-4 backdrop-blur-sm">
                  <p className="text-[13px] leading-relaxed text-[#071a3d] dark:text-[#ddd3d2]">
                    <span className="font-semibold text-[#071a3d] dark:text-[#c78c06]">Insight —</span> December outperformed
                    forecast by 18.4%, driven almost entirely by the enterprise tier. Two SKUs
                    account for 61% of the lift.
                  </p>
                </div>

                {/* File formats chip */}
                <div className="relative mt-4 flex items-center gap-2.5">
                  <div className="inline-flex items-center gap-3 rounded-xl border border-[#ffee8c] dark:border-[#c78c06]/40 bg-[#fdf7d3] dark:bg-[#121e2b] px-3.5 py-1.5 backdrop-blur-md shadow-sm">
                    {fileTypes.map(({ icon: Icon, label }) => (
                      <span key={label} className="flex items-center gap-1.5">
                        <Icon className="size-3.5 text-[#071a3d] dark:text-[#c78c06]" aria-hidden="true" />
                        <span className="font-mono text-[11px] font-medium text-[#071a3d] dark:text-[#ddd3d2]">{label}</span>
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
