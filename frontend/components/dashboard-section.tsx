import Link from 'next/link'
import { ArrowUpRight, Crown, LayoutGrid, LineChart, Settings2, Users, Eye } from 'lucide-react'

const kpis = [
  { label: 'Net revenue', value: '$4.28M', delta: '+18.4%', up: true },
  { label: 'Gross margin', value: '62.1%', delta: '+2.3pt', up: true },
  { label: 'Churn', value: '1.9%', delta: '−0.4pt', up: true },
  { label: 'CAC payback', value: '9.2 mo', delta: '+0.6 mo', up: false },
]

const line = [22, 30, 26, 41, 38, 52, 47, 63, 58, 71, 80, 92]
const sidebarItems = [
  { icon: LayoutGrid, label: 'Overview', active: true },
  { icon: LineChart, label: 'Trends' },
  { icon: Users, label: 'Cohorts' },
  { icon: Settings2, label: 'Sources' },
]

const segments = [
  { label: 'Enterprise', pct: 46 },
  { label: 'Mid-market', pct: 31 },
  { label: 'SMB', pct: 17 },
  { label: 'Self-serve', pct: 6 },
]

function linePath(values: number[], w: number, h: number) {
  const max = Math.max(...values)
  const step = w / (values.length - 1)
  return values
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(1)},${(h - (v / max) * h).toFixed(1)}`)
    .join(' ')
}

export function DashboardSection() {
  const path = linePath(line, 300, 90)

  return (
    <section id="dashboard" className="relative overflow-hidden bg-navy py-24 lg:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-0">
        <div className="animate-aurora absolute -top-32 right-0 h-[420px] w-[520px] rounded-full bg-teal/35 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-sky uppercase">
              03 — Dashboard
            </p>
            <h2 className="mt-5 max-w-[20ch] text-balance text-[34px] leading-[1.1] font-medium tracking-[-0.015em] text-white sm:text-[42px]">
              Reports become a
              <span className="font-serif italic font-normal text-sky"> living dashboard</span>
            </h2>
          </div>
          <p className="max-w-[34ch] text-[15px] leading-relaxed text-sky/75">
            Premium workspaces keep every upload wired to a board that refreshes itself and alerts
            you when a metric breaks its band.
          </p>
        </div>

        {/* dashboard mock */}
        <div className="glass-dark mt-14 overflow-hidden rounded-3xl p-2 relative group/card">
          <div className="overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-white/20 dark:border-white/10 relative">
            <div className="flex items-center justify-between border-b border-navy/10 dark:border-white/10 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-navy/15 dark:bg-white/20" />
                <span className="size-2.5 rounded-full bg-navy/15 dark:bg-white/20" />
                <span className="size-2.5 rounded-full bg-teal dark:bg-cyan-400" />
                <span className="ml-3 font-mono text-[11px] text-navy/50 dark:text-slate-400">
                  workspace / q3-revenue
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-beige dark:bg-slate-800 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-navy dark:text-cyan-300 uppercase">
                <Crown className="size-3 text-teal dark:text-cyan-400" aria-hidden="true" />
                premium
              </span>
            </div>

            <div className="grid lg:grid-cols-[190px_1fr]">
              <aside className="hidden border-r border-navy/10 dark:border-white/10 bg-beige/50 dark:bg-slate-950/60 p-4 lg:block">
                <ul className="grid gap-1">
                  {sidebarItems.map(({ icon: Icon, label, active }) => (
                    <li key={label}>
                      <span
                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] ${
                          active ? 'bg-white dark:bg-slate-800 text-navy dark:text-white shadow-sm' : 'text-navy/55 dark:text-slate-400'
                        }`}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                        {label}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 rounded-xl bg-white dark:bg-slate-800/80 p-3">
                  <p className="font-mono text-[9px] tracking-[0.16em] text-navy/40 dark:text-slate-400 uppercase">
                    refresh
                  </p>
                  <p className="mt-1.5 text-[12px] text-navy/70 dark:text-slate-200">Live · every 15 min</p>
                </div>
              </aside>

              <div className="p-5 sm:p-7">
                <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-navy/10 dark:border-white/10 bg-navy/10 dark:bg-slate-800 lg:grid-cols-4">
                  {kpis.map(({ label, value, delta, up }) => (
                    <div key={label} className="bg-white dark:bg-slate-900 p-4">
                      <p className="text-[11px] tracking-wide text-navy/50 dark:text-slate-400 uppercase">{label}</p>
                      <p className="mt-2 font-mono text-[22px] text-navy dark:text-white font-bold">{value}</p>
                      <p
                        className={`mt-1 inline-flex items-center gap-0.5 text-[12px] ${
                          up ? 'text-teal dark:text-cyan-400' : 'text-navy/45 dark:text-slate-400'
                        }`}
                      >
                        <ArrowUpRight
                          className={`size-3 ${up ? '' : 'rotate-90'}`}
                          aria-hidden="true"
                        />
                        {delta}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
                  <figure className="rounded-xl border border-navy/10 dark:border-white/15 bg-white/50 dark:bg-slate-800/50 p-5">
                    <figcaption className="flex items-baseline justify-between">
                      <span className="text-[13px] font-medium text-navy dark:text-white">
                        Revenue trend · 12 months
                      </span>
                      <span className="font-mono text-[10px] text-navy/40 dark:text-slate-400">USD</span>
                    </figcaption>
                    <svg
                      viewBox="0 0 300 100"
                      className="mt-4 h-32 w-full"
                      role="img"
                      aria-label="Revenue rising steadily across twelve months"
                    >
                      <defs>
                        <linearGradient id="lumen-fill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--teal)" stopOpacity="0.38" />
                          <stop offset="100%" stopColor="var(--teal)" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      {[0, 30, 60, 90].map((y) => (
                        <line
                          key={y}
                          x1="0"
                          y1={y}
                          x2="300"
                          y2={y}
                          stroke="rgba(200, 217, 230, 0.3)"
                          strokeWidth="1"
                        />
                      ))}
                      <path d={`${path} L300,100 L0,100 Z`} fill="url(#lumen-fill)" />
                      <path
                        d={path}
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <circle cx="300" cy="8" r="4" fill="#38bdf8" className="animate-marker" />
                    </svg>
                  </figure>

                  <div className="rounded-xl border border-navy/10 dark:border-white/15 bg-white/50 dark:bg-slate-800/50 p-5">
                    <p className="text-[13px] font-medium text-navy dark:text-white">Revenue by segment</p>
                    <ul className="mt-5 grid gap-4">
                      {segments.map(({ label, pct }, i) => (
                        <li key={label}>
                          <div className="flex items-baseline justify-between">
                            <span className="text-[13px] text-navy/70 dark:text-slate-300">{label}</span>
                            <span className="font-mono text-[12px] text-navy dark:text-white font-medium">{pct}%</span>
                          </div>
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sky/60 dark:bg-slate-700">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${pct}%`,
                                background:
                                  i === 0
                                    ? '#38bdf8'
                                    : `color-mix(in oklab, #567c8d ${90 - i * 22}%, #c8d9e6)`,
                              }}
                            />
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Right Floating VIEW Button */}
            <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 z-20">
              <Link
                href="/full_dashboard"
                className="inline-flex items-center gap-2.5 rounded-full bg-navy border border-teal/50 px-6 py-3 font-mono text-[13px] font-bold text-white shadow-2xl hover:bg-teal hover:border-sky transition-all duration-300 hover:scale-105 group/btn"
              >
                <Eye className="size-4 text-sky group-hover/btn:scale-110 transition-transform" />
                <span>VIEW</span>
                <ArrowUpRight className="size-4 text-sky transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 font-mono text-[11px] tracking-[0.14em] text-sky/60 uppercase">
          <span>Scheduled refresh</span>
          <span>Threshold alerts</span>
          <span>Shared workspaces</span>
          <span>PDF &amp; Sheets export</span>
        </div>
      </div>
    </section>
  )
}
