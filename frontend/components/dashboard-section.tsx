import Link from 'next/link'
import {
  ArrowUpRight,
  BarChart3,
  Crown,
  Eye,
  FileText,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react'

const kpis = [
  { label: 'Net revenue', value: '$4.28M', delta: '+18.4%', up: true },
  { label: 'Gross margin', value: '62.1%', delta: '+2.3pt', up: true },
  { label: 'Churn', value: '1.9%', delta: '−0.4pt', up: true },
  { label: 'CAC payback', value: '9.2 mo', delta: '+0.6 mo', up: false },
]

const line = [22, 30, 26, 41, 38, 52, 47, 63, 58, 71, 80, 92]
const sidebarItems = [
  { icon: LayoutDashboard, label: 'Dashboard', active: true },
  { icon: BarChart3, label: 'Overview' },
  { icon: TrendingUp, label: 'Sales' },
  { icon: Users, label: 'Customers' },
  { icon: Package, label: 'Products' },
  { icon: ShoppingBag, label: 'Orders' },
  { icon: FileText, label: 'Reports' },
  { icon: Settings, label: 'Settings' },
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
    <section id="dashboard" className="relative overflow-hidden bg-white dark:bg-[#070f1c] py-6 lg:py-8 transition-colors duration-300">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-0">
        {/* Right hand ambient flash: Vibrant Navy Blue in Light Mode, Yellow/Gold in Dark Mode */}
        <div className="animate-aurora absolute -top-32 right-0 h-[480px] w-[580px] rounded-full bg-[#071a3d]/35 dark:bg-[#c78c06]/20 blur-[100px]" />
      </div>

      <div className="relative mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#071a3d] dark:text-[#c78c06] uppercase font-bold">
              03 — Dashboard
            </p>
            <h2 className="mt-5 max-w-[20ch] text-balance text-[34px] leading-[1.1] font-medium tracking-[-0.015em] text-[#071a3d] dark:text-[#ddd3d2] sm:text-[42px]">
              Reports become a
              <span className="font-serif italic font-normal text-[#c78c06] dark:text-[#c78c06]"> living dashboard</span>
            </h2>
          </div>
          <p className="max-w-[34ch] text-[15px] leading-relaxed text-[#071a3d]/80 dark:text-[#ddd3d2]/80 font-medium">
            Premium workspaces keep every upload wired to a board that refreshes itself and alerts
            you when a metric breaks its band.
          </p>
        </div>

        {/* dashboard mock */}
        <div className="mt-14 overflow-hidden rounded-3xl p-2 relative group/card border border-[#071a3d]/30 dark:border-[#c78c06]/35 bg-[#fdf7d3]/70 dark:bg-[#22333b]/90 backdrop-blur-xl shadow-xl">
          <div className="overflow-hidden rounded-2xl bg-white dark:bg-[#22333b] border border-[#071a3d]/20 dark:border-[#c78c06]/25 relative shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#071a3d]/15 dark:border-[#c78c06]/20 px-5 py-3.5 bg-[#fdf7d3]/60 dark:bg-[#22333b]">
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-[#071a3d]/30 dark:bg-white/20" />
                <span className="size-2.5 rounded-full bg-[#071a3d]/30 dark:bg-white/20" />
                <span className="size-2.5 rounded-full bg-[#071a3d] dark:bg-[#c78c06]" />
                <span className="ml-3 font-mono text-[11px] text-[#071a3d]/70 dark:text-[#ddd3d2]/80 font-medium">
                  workspace / q3-revenue
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ffee8c] dark:bg-[#c78c06]/20 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-[#071a3d] dark:text-[#c78c06] uppercase font-bold border border-[#071a3d]/20 dark:border-transparent">
                <Crown className="size-3 text-[#071a3d] dark:text-[#c78c06]" aria-hidden="true" />
                premium
              </span>
            </div>

            <div className="grid lg:grid-cols-[190px_1fr]">
              <aside className="hidden border-r border-[#071a3d]/15 dark:border-[#c78c06]/20 bg-[#fdf7d3]/80 dark:bg-[#22333b]/90 p-4 lg:block">
                <ul className="grid gap-1">
                  {sidebarItems.map(({ icon: Icon, label, active }) => (
                    <li key={label}>
                      <span
                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium ${
                          active ? 'bg-[#071a3d] text-white dark:bg-[#c78c06] dark:text-black shadow-sm' : 'text-[#071a3d]/80 dark:text-[#ddd3d2]/80'
                        }`}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                        {label}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 rounded-xl bg-white dark:bg-[#000000]/40 p-3 border border-[#071a3d]/15 dark:border-[#c78c06]/20">
                  <p className="font-mono text-[9px] tracking-[0.16em] text-[#071a3d]/60 dark:text-[#c78c06] uppercase font-bold">
                    refresh
                  </p>
                  <p className="mt-1.5 text-[12px] text-[#071a3d] dark:text-[#ddd3d2] font-semibold">Live · every 15 min</p>
                </div>
              </aside>

              <div className="p-5 sm:p-7 bg-white dark:bg-[#22333b]">
                <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#071a3d]/20 dark:border-[#c78c06]/30 bg-[#ffee8c]/40 dark:bg-[#c78c06]/30 lg:grid-cols-4">
                  {kpis.map(({ label, value, delta, up }) => (
                    <div key={label} className="bg-white dark:bg-[#22333b] p-4">
                      <p className="text-[11px] tracking-wide text-[#071a3d]/70 dark:text-[#ddd3d2]/80 uppercase font-semibold">{label}</p>
                      <p className="mt-2 font-mono text-[22px] text-[#071a3d] dark:text-[#ddd3d2] font-bold">{value}</p>
                      <p
                        className={`mt-1 inline-flex items-center gap-0.5 text-[12px] font-bold ${
                          up ? 'text-[#071a3d] dark:text-[#c78c06]' : 'text-[#071a3d]/60 dark:text-[#ddd3d2]/50'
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
                  <figure className="rounded-xl border border-[#071a3d]/20 dark:border-[#c78c06]/30 bg-[#fdf7d3]/70 dark:bg-black/40 p-5">
                    <figcaption className="flex items-baseline justify-between">
                      <span className="text-[13px] font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
                        Revenue trend · 12 months
                      </span>
                      <span className="font-mono text-[10px] text-[#071a3d]/70 dark:text-[#ddd3d2]/60 font-medium">USD</span>
                    </figcaption>
                    <svg
                      viewBox="0 0 300 100"
                      className="mt-4 h-32 w-full"
                      role="img"
                      aria-label="Revenue rising steadily across twelve months"
                    >
                      <defs>
                        {/* Light Mode Rich Navy Blue Gradient Fill */}
                        <linearGradient id="insightflow-fill-light" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#071a3d" stopOpacity="0.65" />
                          <stop offset="100%" stopColor="#071a3d" stopOpacity="0.05" />
                        </linearGradient>
                        {/* Dark Mode Yellow/Gold Gradient Fill */}
                        <linearGradient id="insightflow-fill-dark" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#ffee8c" stopOpacity="0.5" />
                          <stop offset="100%" stopColor="#ffee8c" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      {[0, 30, 60, 90].map((y) => (
                        <line
                          key={y}
                          x1="0"
                          y1={y}
                          x2="300"
                          y2={y}
                          stroke="currentColor"
                          className="text-[#071a3d]/20 dark:text-white/10"
                          strokeWidth="1"
                        />
                      ))}
                      {/* Fill torch: Vibrant Navy Blue in Light Mode, Gold/Yellow in Dark Mode */}
                      <path d={`${path} L300,100 L0,100 Z`} fill="url(#insightflow-fill-light)" className="dark:hidden" />
                      <path d={`${path} L300,100 L0,100 Z`} fill="url(#insightflow-fill-dark)" className="hidden dark:block" />

                      {/* Stroke Line: Deep Navy Blue in Light Mode, Gold in Dark Mode */}
                      <path
                        d={path}
                        fill="none"
                        className="stroke-[#071a3d] dark:stroke-[#c78c06]"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      {/* Marker Dot: Deep Navy Blue in Light Mode, Gold in Dark Mode */}
                      <circle cx="300" cy="8" r="4" className="fill-[#071a3d] dark:fill-[#c78c06] animate-marker" />
                    </svg>
                  </figure>

                  <div className="rounded-xl border border-[#071a3d]/15 dark:border-[#c78c06]/30 bg-[#fdf7d3]/60 dark:bg-black/40 p-5">
                    <p className="text-[13px] font-semibold text-[#071a3d] dark:text-[#ddd3d2]">Revenue by segment</p>
                    <ul className="mt-5 grid gap-4">
                      {segments.map(({ label, pct }, i) => (
                        <li key={label}>
                          <div className="flex items-baseline justify-between">
                            <span className="text-[13px] text-[#071a3d]/80 dark:text-[#ddd3d2]/80">{label}</span>
                            <span className="font-mono text-[12px] text-[#071a3d] dark:text-[#ddd3d2] font-bold">{pct}%</span>
                          </div>
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#071a3d]/15 dark:bg-white/15">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${pct}%`,
                                background:
                                  i === 0
                                    ? '#c78c06'
                                    : `color-mix(in oklab, #071a3d ${90 - i * 22}%, #ffee8c)`,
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
                href="/dashboard"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#ffee8c] text-[#071a3d] border border-[#071a3d] dark:bg-[#c78c06] dark:text-black dark:border-[#c78c06] px-6 py-3 font-mono text-[13px] font-bold shadow-2xl hover:bg-[#071a3d] hover:text-white dark:hover:bg-[#ffee8c] dark:hover:text-black transition-all duration-300 hover:scale-105 group/btn"
              >
                <Eye className="size-4 transition-transform group-hover/btn:scale-110" />
                <span>VIEW</span>
                <ArrowUpRight className="size-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 font-mono text-[11px] tracking-[0.14em] text-[#071a3d]/80 dark:text-[#ddd3d2]/70 uppercase font-semibold">
          <span>Scheduled refresh</span>
          <span>Threshold alerts</span>
          <span>Shared workspaces</span>
          <span>PDF &amp; Sheets export</span>
        </div>
      </div>
    </section>
  )
}
