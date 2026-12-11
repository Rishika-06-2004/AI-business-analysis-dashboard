'use client'

import {
  BarChart3,
  FileText,
  Globe,
  Package,
  ShoppingBag,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react'
import type {
  DashboardAnalysis,
  DashboardAnalysisChart,
  DashboardApiResponse,
} from '@/lib/api'

const CHART_COLORS = [
  '#c78c06',
  '#071a3d',
  '#e0a51a',
  '#22446f',
  '#8a6d3b',
  '#4b6a8f',
  '#d9b44a',
  '#5c7fa3',
]

const DATASET_ICONS: Record<string, typeof BarChart3> = {
  education: Users,
  university: Users,
  marketing: TrendingUp,
  sales: ShoppingBag,
  hr: Users,
  finance: Target,
  generic: BarChart3,
}

const DATASET_LABELS: Record<string, string> = {
  education: 'Education data',
  university: 'University data',
  marketing: 'Marketing data',
  sales: 'Sales data',
  hr: 'Workforce data',
  finance: 'Finance data',
  generic: 'General dataset',
}

type ChartData = DashboardAnalysisChart['data']

function formatValue(value: number): string {
  return value.toLocaleString('en-IN', { maximumFractionDigits: 2 })
}

function BarSeries({ data }: { data: ChartData }) {
  const max = Math.max(...data.map((item) => Math.abs(item.value)), 1)

  return (
    <div className="space-y-2.5">
      {data.map((item, index) => (
        <div key={`${item.label}-${index}`} className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="truncate font-semibold text-[#071a3d] dark:text-white">
              {item.label}
            </span>
            <span className="shrink-0 font-mono text-[#071a3d]/70 dark:text-[#ddd3d2]/70">
              {formatValue(item.value)}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#071a3d]/10 dark:bg-white/10">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.max((Math.abs(item.value) / max) * 100, 2)}%`,
                background: CHART_COLORS[index % CHART_COLORS.length],
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

function DonutSeries({ data }: { data: ChartData }) {
  const total = data.reduce((sum, item) => sum + Math.abs(item.value), 0) || 1
  const shares = data.map((item) => (Math.abs(item.value) / total) * 100)

  const stops = shares
    .map((share, index) => {
      const start = shares
        .slice(0, index)
        .reduce((sum, value) => sum + value, 0)
      return `${CHART_COLORS[index % CHART_COLORS.length]} ${start}% ${start + share}%`
    })
    .join(', ')

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div
        className="relative size-28 shrink-0 rounded-full"
        style={{ background: `conic-gradient(${stops})` }}
      >
        <div className="absolute inset-[22%] rounded-full bg-white dark:bg-[#22333b]" />
      </div>
      <ul className="w-full space-y-1.5">
        {data.map((item, index) => (
          <li
            key={`${item.label}-${index}`}
            className="flex items-center justify-between gap-2 text-[11px]"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ background: CHART_COLORS[index % CHART_COLORS.length] }}
              />
              <span className="truncate font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
                {item.label}
              </span>
            </span>
            <span className="shrink-0 font-mono text-[#071a3d]/70 dark:text-[#ddd3d2]/70">
              {((Math.abs(item.value) / total) * 100).toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function LineSeries({ data }: { data: ChartData }) {
  if (data.length === 0) return null

  const values = data.map((item) => item.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1

  const points = data.map((item, index) => {
    const x = data.length === 1 ? 300 : (index / (data.length - 1)) * 560 + 20
    const y = 145 - ((item.value - min) / range) * 120
    return { x, y, item }
  })

  return (
    <div>
      <svg
        viewBox="0 0 600 170"
        className="h-32 w-full overflow-visible"
        preserveAspectRatio="none"
      >
        <polyline
          points={points.map((point) => `${point.x},${point.y}`).join(' ')}
          fill="none"
          stroke="#c78c06"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map((point, index) => (
          <circle
            key={`${point.item.label}-${index}`}
            cx={point.x}
            cy={point.y}
            r="3"
            fill="#c78c06"
          />
        ))}
      </svg>
      <div className="mt-1 flex justify-between text-[9px] text-[#071a3d]/60 dark:text-[#ddd3d2]/60">
        <span>{data[0]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  )
}

function HistogramSeries({ data }: { data: ChartData }) {
  const max = Math.max(...data.map((item) => item.value), 1)

  return (
    <div>
      <div className="flex h-40 items-end gap-1.5">
        {data.map((item, index) => (
          <div
            key={`${item.label}-${index}`}
            className="group relative flex h-full flex-1 flex-col justify-end"
          >
            <div
              className="w-full rounded-t bg-gradient-to-t from-[#071a3d] to-[#c78c06] transition-all duration-300 dark:from-[#c78c06] dark:to-[#ffee8c]"
              style={{ height: `${Math.max((item.value / max) * 100, 2)}%` }}
            />
            <span className="pointer-events-none absolute bottom-full left-1/2 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-[#071a3d] px-2 py-1 text-[9px] font-bold text-white group-hover:block">
              {item.label}: {item.value}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[9px] text-[#071a3d]/60 dark:text-[#ddd3d2]/60">
        <span>{data[0]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  )
}

function ChartCard({ chart }: { chart: DashboardAnalysisChart }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_18px_50px_-24px_rgba(7,26,61,0.5)] dark:border-[#c78c06]/20 dark:bg-[#22333b]">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold text-[#071a3d] dark:text-white">
            {chart.title}
          </h3>
          {chart.subtitle && (
            <p className="text-[11px] font-medium text-[#071a3d]/60 dark:text-[#ddd3d2]/60">
              {chart.subtitle}
            </p>
          )}
        </div>
        {chart.value_label && (
          <span className="shrink-0 rounded-lg border border-[#071a3d]/10 bg-[#fdf7d3] px-2 py-1 text-[10px] font-semibold text-[#071a3d]/70 dark:border-[#c78c06]/30 dark:bg-[#121c2b] dark:text-[#ddd3d2]/70">
            {chart.value_label}
          </span>
        )}
      </div>

      {chart.type === 'line' && <LineSeries data={chart.data} />}
      {chart.type === 'donut' && <DonutSeries data={chart.data} />}
      {chart.type === 'histogram' && <HistogramSeries data={chart.data} />}
      {(chart.type === 'bar' || !chart.type) && <BarSeries data={chart.data} />}
    </div>
  )
}

export function DynamicDashboard({
  analysis,
  filename,
  summary,
  variant = 'full',
}: {
  analysis: DashboardAnalysis | null
  filename?: string
  summary?: DashboardApiResponse['dashboard']['summary']
  variant?: 'full' | 'overview'
}) {
  if (!analysis) return null

  const isOverview = variant === 'overview'

  const Icon = DATASET_ICONS[analysis.dataset_type] ?? BarChart3
  const datasetLabel = DATASET_LABELS[analysis.dataset_type] ?? 'General dataset'

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-gradient-to-br from-white via-[#fffdf3] to-[#fff6ce] p-6 shadow-[0_18px_50px_-24px_rgba(7,26,61,0.45)] dark:border-[#c78c06]/25 dark:from-[#22333b] dark:via-[#121c2b] dark:to-[#0c1421]">
        <div className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-[#c78c06]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 size-56 rounded-full bg-[#071a3d]/10 blur-3xl dark:bg-[#c78c06]/10" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#071a3d] to-[#22446f] text-[#ffee8c] shadow-lg dark:from-[#c78c06] dark:to-[#e7b019] dark:text-black">
              <Icon className="size-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#071a3d] dark:text-white">
                {analysis.title}
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-[#071a3d]/60 dark:text-[#ddd3d2]/60">
                {analysis.subtitle}
              </p>
            </div>
          </div>
          <span className="rounded-xl border border-[#071a3d]/15 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-[#071a3d] dark:border-[#c78c06]/30 dark:bg-[#121c2b] dark:text-[#ddd3d2]">
            {filename ?? analysis.filename ?? 'Uploaded dataset'}
          </span>
        </div>
      </div>

      {/* Summary strip */}
      <div className="rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] dark:border-[#c78c06]/20 dark:bg-[#22333b]">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Records', value: summary?.total_rows },
            { label: 'Columns', value: summary?.total_columns },
            { label: 'Sheets', value: summary?.total_sheets },
            { label: 'Detected as', value: datasetLabel },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[#071a3d]/10 bg-[#fdf7d3]/70 px-3 py-2.5 dark:border-[#c78c06]/30 dark:bg-[#121c2b]"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#071a3d]/60 dark:text-[#ddd3d2]/70">
                {item.label}
              </p>
              <p className="truncate text-sm font-extrabold text-[#071a3d] dark:text-white">
                {item.value ?? '—'}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* KPIs */}
      {analysis.kpis.length > 0 && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {analysis.kpis.map((item) => (
            <div
              key={item.label}
              className="group relative overflow-hidden rounded-2xl border border-[#071a3d]/10 bg-white/80 p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-[#c78c06]/20 dark:bg-[#22333b]"
            >
              <p className="text-xs font-semibold text-[#071a3d]/70 dark:text-[#ddd3d2]/70">
                {item.label}
              </p>
              <p className="mt-3 text-2xl font-extrabold font-mono tracking-tight text-[#071a3d] dark:text-white">
                {item.value}
              </p>
              {item.hint && (
                <p className="mt-1 text-[11px] font-medium text-[#071a3d]/50 dark:text-[#ddd3d2]/50">
                  {item.hint}
                </p>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Charts */}
      {!isOverview && analysis.charts.length > 0 && (
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {analysis.charts.map((chart) => (
            <ChartCard key={chart.id} chart={chart} />
          ))}
        </section>
      )}

      {/* Insights + column preview */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className={`relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm dark:border-[#c78c06]/20 dark:bg-[#22333b] ${isOverview ? 'lg:col-span-12' : 'lg:col-span-5'}`}>
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#071a3d] dark:text-white">
            <Sparkles className="size-4 text-[#c78c06]" />
            Key Insights
          </h3>
          <ul className="mt-3 max-h-72 space-y-2.5 overflow-y-auto pr-1">
            {analysis.insights.length > 0 ? (
              analysis.insights.map((insight, index) => (
                <li
                  key={index}
                  className="flex gap-2 text-xs text-[#071a3d]/80 dark:text-[#ddd3d2]/80"
                >
                  <span className="mt-1 size-1.5 shrink-0 rounded-full bg-[#c78c06]" />
                  <span>{insight}</span>
                </li>
              ))
            ) : (
              <li className="text-xs text-[#071a3d]/50 dark:text-[#ddd3d2]/50">
                No insights available for this dataset.
              </li>
            )}
          </ul>
        </div>

        {!isOverview && (
          <div className="relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm lg:col-span-7 dark:border-[#c78c06]/20 dark:bg-[#22333b]">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#071a3d] dark:text-white">
              <Globe className="size-4 text-[#c78c06]" />
              Column Highlights
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {analysis.table.columns.slice(0, 6).map((column) => (
                <div
                  key={column}
                  className="flex items-center gap-2 rounded-xl border border-[#071a3d]/10 px-3 py-2 text-[11px] dark:border-[#c78c06]/20"
                >
                  <FileText className="size-3.5 shrink-0 text-[#c78c06]" />
                  <span className="truncate font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
                    {column}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[#071a3d]/50 dark:text-[#ddd3d2]/50">
              <Package className="size-3.5" />
              {analysis.charts.length} charts and {analysis.kpis.length} KPIs were
              generated automatically from your file.
            </p>
          </div>
        )}
      </section>

      {/* Data preview */}
      {!isOverview && (
        <div className="relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm dark:border-[#c78c06]/20 dark:bg-[#22333b]">
          <h3 className="text-sm font-bold text-[#071a3d] dark:text-white">
            {analysis.table.title}
          </h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#071a3d]/10 dark:border-white/10">
                  {analysis.table.columns.map((column) => (
                    <th
                      key={column}
                      className="whitespace-nowrap px-3 py-2.5 text-xs font-bold text-[#071a3d] dark:text-[#ddd3d2]"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {analysis.table.rows.map((row, rowIndex) => (
                  <tr
                    key={rowIndex}
                    className="border-b border-[#071a3d]/5 dark:border-white/5"
                  >
                    {analysis.table.columns.map((column) => (
                      <td
                        key={column}
                        className="max-w-[220px] truncate px-3 py-2.5 text-xs text-[#071a3d]/80 dark:text-[#ddd3d2]/80"
                      >
                        {String(row[column] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {analysis.table.rows.length === 0 && (
            <p className="py-6 text-center text-sm text-[#071a3d]/60 dark:text-[#ddd3d2]/60">
              No rows available in this file.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
