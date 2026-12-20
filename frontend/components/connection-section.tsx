'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Database,
  Eye,
  File,
  FileSpreadsheet,
  FileText,
  Loader2,
  Sparkles,
  Table2,
  UploadCloud,
  X,
} from 'lucide-react'
import { useAuth } from '@/components/auth-provider'
import {
  getDashboardData,
  uploadFileForAnalysis,
  MAX_UPLOAD_MB,
  type DashboardApiResponse,
} from '@/lib/api'

const sources = [
  { icon: FileSpreadsheet, name: 'Excel', detail: 'xlsx · xls · xlsm' },
  { icon: Table2, name: 'Delimited', detail: 'csv · tsv · json' },
  { icon: FileText, name: 'Documents', detail: 'pdf · docx' },
  { icon: Database, name: 'Warehouses', detail: 'Postgres · BigQuery' },
  { icon: Cloud, name: 'Drives', detail: 'Drive · Dropbox · S3' },
]

const steps = [
  {
    stepNumber: '01',
    title: 'Connect or drop',
    body: 'Point InsightFlow at a file or a live source. Nothing is stored unless you ask.',
    icon: UploadCloud,
    badgePathClass: 'fill-[#071a3d] dark:fill-[#c78c06]',
    badgeTextClass: 'fill-white dark:fill-black',
    dotBg: 'bg-[#071a3d] dark:bg-[#c78c06]',
  },
  {
    stepNumber: '02',
    title: 'Schema resolved',
    body: 'Columns are typed, keys inferred, anomalies flagged for your review.',
    icon: Table2,
    badgePathClass: 'fill-[#22333b] dark:fill-[#ffee8c]',
    badgeTextClass: 'fill-[#ffee8c] dark:fill-[#071a3d]',
    dotBg: 'bg-[#22333b] dark:bg-[#ffee8c]',
  },
  {
    stepNumber: '03',
    title: 'Report delivered',
    body: 'A written summary, ranked findings and export-ready charts.',
    icon: Sparkles,
    badgePathClass: 'fill-[#071a3d] dark:fill-[#c78c06]',
    badgeTextClass: 'fill-[#ffee8c] dark:fill-black',
    dotBg: 'bg-[#071a3d] dark:bg-[#c78c06]',
  },
]

type KpiValue = { value: string; change: string; up: boolean } | null

type DashboardKpis = {
  totalSales?: KpiValue
  orders?: KpiValue
  customers?: KpiValue
  avgOrderValue?: KpiValue
  conversionRate?: KpiValue
  marketing?: {
    revenue?: KpiValue
    spend?: KpiValue
    roas?: KpiValue
    ctr?: KpiValue
  }
}

type GeneratedReport = {
  fileId: string
  filename: string
  dashboard: DashboardApiResponse['dashboard']
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

export function ConnectionSection() {
  const router = useRouter()
  const { user } = useAuth()

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [report, setReport] = useState<GeneratedReport | null>(null)
  const [reportError, setReportError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const reportRef = useRef<HTMLDivElement>(null)

  // Bring the freshly generated chart into view so the result is not missed
  // below the tall upload dropzone.
  useEffect(() => {
    if (report) {
      reportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [report])

  const resetReport = () => {
    setReport(null)
    setReportError(null)
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0])
      resetReport()
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0])
      resetReport()
    }
  }

  const handleBrowseClick = () => {
    fileInputRef.current?.click()
  }

  const handleClearFile = (e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedFile(null)
    resetReport()
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleGenerateReport = async (e: React.MouseEvent) => {
    e.stopPropagation()

    if (!selectedFile || isGenerating) return

    setIsGenerating(true)
    setReportError(null)
    setReport(null)

    try {
      // 1. Upload the file so the backend can store and parse it.
      const uploaded = await uploadFileForAnalysis(
        selectedFile,
        user?.organizationId ?? null
      )

      // Keep the file ID and access token for the dashboard even if the
      // inline preview fails.
      const fileToken = uploaded.file_token ?? null
      try {
        sessionStorage.setItem('dashboard_file_id', uploaded.file_id)
        sessionStorage.setItem('dashboard_filename', uploaded.filename)
        if (fileToken) {
          sessionStorage.setItem('dashboard_file_token', fileToken)
        } else {
          sessionStorage.removeItem('dashboard_file_token')
        }
      } catch {
        // sessionStorage can be unavailable; the inline preview still works.
      }

      // 2. Analyze the uploaded file into KPIs, trend and summary data.
      const response = await getDashboardData(uploaded.file_id, fileToken)

      setReport({
        fileId: uploaded.file_id,
        filename: uploaded.filename,
        dashboard: response.dashboard,
      })
    } catch (error) {
      setReportError(
        error instanceof Error
          ? error.message
          : 'Could not generate the report. Please try again.'
      )
    } finally {
      setIsGenerating(false)
    }
  }

  const kpis = report ? (report.dashboard.kpis as DashboardKpis) : null
  const marketing = kpis?.marketing

  const reportKpis = (
    kpis
      ? [
          { label: 'Revenue', value: kpis.totalSales?.value ?? marketing?.revenue?.value },
          { label: 'Orders', value: kpis.orders?.value },
          { label: 'Customers', value: kpis.customers?.value },
          { label: 'Avg. order', value: kpis.avgOrderValue?.value },
          { label: 'Conversion', value: kpis.conversionRate?.value },
          { label: 'Ad spend', value: marketing?.spend?.value },
          { label: 'ROAS', value: marketing?.roas?.value },
        ].filter((item): item is { label: string; value: string } => Boolean(item.value))
      : []
  ).slice(0, 6)

  const trend = report?.dashboard.sales_overview?.slice(-14) ?? []
  const maxTrend = Math.max(...trend.map((point) => point.value), 1)

  return (
    <section id="connection" className="py-4 sm:py-6 lg:py-8">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#071a3d] dark:text-[#c78c06] uppercase font-bold">
              02 — Connection
            </p>
            <h2 className="mt-4 sm:mt-5 text-balance text-[28px] sm:text-[38px] lg:text-[42px] leading-[1.1] font-medium tracking-[-0.015em] text-[#071a3d] dark:text-[#ddd3d2]">
              Bring the data
              <span className="font-serif italic font-normal text-[#071a3d] dark:text-[#c78c06]"> however it lives</span>
            </h2>
          </div>
          <p className="max-w-[34ch] text-[14px] sm:text-[15px] leading-relaxed text-[#071a3d]/70 dark:text-[#ddd3d2]/80">
            One upload panel, twenty-four formats. Files never leave your region and are purged on a
            schedule you set.
          </p>
        </div>

        <div className="mt-10 sm:mt-14 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Dropzone + generated report preview */}
          <div className="flex flex-col gap-6">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-dashed p-6 sm:p-10 text-center transition-all duration-300 backdrop-blur-xl shadow-xl flex flex-col items-center justify-center min-h-[400px] sm:min-h-[440px] ${
                isDragging
                  ? 'border-[#071a3d] bg-[#ffee8c]/60 scale-[1.01] shadow-2xl dark:border-[#c78c06] dark:bg-[#22333b]'
                  : selectedFile
                  ? 'border-[#071a3d]/60 bg-[#fdf7d3] dark:border-[#c78c06]/60 dark:bg-[#22333b]'
                  : 'border-[#071a3d]/30 bg-[#fdf7d3]/80 dark:border-[#c78c06]/35 dark:bg-[#22333b]/80 dark:hover:border-[#c78c06]/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                className="hidden"
                accept=".xlsx,.xls,.csv,.pdf,.txt,.md"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.5]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 1px 1px, rgba(7,26,61,0.12) 1px, transparent 0)',
                  backgroundSize: '22px 22px',
                }}
              />

              <div className="relative z-10 w-full flex flex-col items-center justify-center">
                {selectedFile ? (
                  /* Selected File State */
                  <div className="animate-rise flex flex-col items-center">
                    <span className="mx-auto grid size-14 sm:size-16 place-items-center rounded-2xl bg-[#071a3d] text-[#ffee8c] dark:bg-[#c78c06] dark:text-black shadow-md">
                      <CheckCircle2 className="size-7 sm:size-8" />
                    </span>
                    <div className="mt-4 flex items-center gap-2 max-w-[95%] sm:max-w-[85%] rounded-xl border border-[#071a3d]/15 dark:border-[#c78c06]/30 bg-white dark:bg-[#22333b] backdrop-blur-md px-3 sm:px-4 py-2.5 shadow-sm">
                      <File className="size-5 shrink-0 text-[#071a3d] dark:text-[#c78c06]" />
                      <div className="text-left overflow-hidden">
                        <p className="truncate text-xs sm:text-sm font-medium text-[#071a3d] dark:text-[#ddd3d2]">{selectedFile.name}</p>
                        <p className="font-mono text-[10px] sm:text-[11px] text-[#071a3d]/60 dark:text-[#ddd3d2]/60">{formatFileSize(selectedFile.size)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearFile}
                        className="ml-2 rounded-full p-1 text-[#071a3d]/40 hover:bg-[#071a3d]/10 dark:hover:bg-white/10 dark:text-[#ddd3d2] transition-colors"
                        title="Remove file"
                      >
                        <X className="size-4" />
                      </button>
                    </div>

                    <p className="mt-4 text-xs font-semibold text-[#071a3d] dark:text-[#c78c06] flex items-center gap-1.5">
                      <Sparkles className="size-3.5" /> File ready for instant report generation
                    </p>

                    <div className="mt-6 flex flex-col sm:flex-row gap-3 w-full sm:w-auto justify-center">
                      <button
                        type="button"
                        onClick={handleGenerateReport}
                        disabled={isGenerating}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#071a3d] px-6 py-3 text-[14px] sm:text-[15px] font-medium text-white dark:bg-[#c78c06] dark:text-black shadow-md hover:bg-[#c78c06] hover:text-black dark:hover:bg-[#ffee8c] transition-colors w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {isGenerating && <Loader2 className="size-4 animate-spin" />}
                        {isGenerating ? 'Generating report…' : 'Generate Report'}
                      </button>
                      <button
                        type="button"
                        onClick={handleBrowseClick}
                        className="rounded-full border border-[#071a3d]/20 bg-white/90 dark:bg-[#22333b] dark:border-[#c78c06]/40 px-5 py-3 text-[13px] sm:text-[14px] font-medium text-[#071a3d] dark:text-[#ddd3d2] hover:bg-[#ffee8c]/40 transition-colors w-full sm:w-auto"
                      >
                        Change file
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Default Dropzone State */
                  <>
                    <span className={`animate-glass-float glass mx-auto grid size-14 sm:size-16 place-items-center rounded-2xl border border-[#ffee8c] dark:border-[#c78c06]/40 bg-[#fdf7d3] dark:bg-[#22333b] transition-transform ${isDragging ? 'scale-110' : ''}`}>
                      <UploadCloud className="size-6 sm:size-7 text-[#071a3d] dark:text-[#c78c06]" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 sm:mt-7 font-serif text-[22px] sm:text-[26px] text-[#071a3d] dark:text-[#ddd3d2]">
                      {isDragging ? 'Drop file to upload' : 'Drop your file here'}
                    </h3>
                    <p className="mx-auto mt-2 sm:mt-3 max-w-[38ch] text-[13px] sm:text-[14px] leading-relaxed text-[#071a3d]/70 dark:text-[#ddd3d2]/80">
                      Up to 1.2 million rows or a 400-page PDF. First three reports are free, no card.
                    </p>
                    <button
                      type="button"
                      onClick={handleBrowseClick}
                      className="mt-5 sm:mt-7 rounded-full bg-[#071a3d] dark:bg-[#c78c06] dark:text-black px-6 py-3 text-[14px] sm:text-[15px] font-medium text-white transition-colors hover:bg-[#c78c06] hover:text-black dark:hover:bg-[#ffee8c] shadow-md w-full sm:w-auto"
                    >
                      Browse files
                    </button>
                    <p className="mt-3 font-mono text-[10px] sm:text-[11px] tracking-[0.12em] text-[#071a3d]/60 dark:text-[#ddd3d2]/70 uppercase">
                      PDF · CSV · XLSX · XLS · TXT · MD · max {MAX_UPLOAD_MB} MB
                    </p>
                    <p className="mt-5 font-mono text-[9px] sm:text-[10px] tracking-[0.14em] text-[#071a3d]/50 dark:text-[#ddd3d2]/60 uppercase font-semibold">
                      AES-256 at rest · SOC 2 Type II · EU &amp; US regions
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Error state */}
            {reportError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{reportError}</span>
              </div>
            )}

            {/* Generated report preview */}
            {report && (
              <div
                ref={reportRef}
                className="animate-rise scroll-mt-24 rounded-2xl sm:rounded-3xl border border-[#071a3d]/25 dark:border-[#c78c06]/30 bg-[#fdf7d3]/90 dark:bg-[#22333b]/90 backdrop-blur-xl p-5 sm:p-6 shadow-xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#071a3d] text-[#ffee8c] dark:bg-[#c78c06] dark:text-black">
                      <Sparkles className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
                        {report.filename}
                      </p>
                      <p className="font-mono text-[10px] text-[#071a3d]/60 dark:text-[#ddd3d2]/60">
                        {report.dashboard.summary.total_rows.toLocaleString('en-IN')} rows ·{' '}
                        {report.dashboard.summary.total_columns} columns
                        {report.dashboard.summary.total_sheets > 1
                          ? ` · ${report.dashboard.summary.total_sheets} sheets`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => router.push('/dashboard')}
                    className="inline-flex items-center gap-2 rounded-full bg-[#071a3d] px-5 py-2.5 text-xs font-bold text-white shadow-md transition-colors hover:bg-[#c78c06] hover:text-black dark:bg-[#c78c06] dark:text-black dark:hover:bg-[#ffee8c]"
                  >
                    <Eye className="size-3.5" />
                    View dashboard
                  </button>
                </div>

                {reportKpis.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {reportKpis.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xl border border-[#071a3d]/15 bg-white/80 px-3 py-2.5 dark:border-[#c78c06]/25 dark:bg-[#121c2b]/70"
                      >
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-[#071a3d]/60 dark:text-[#ddd3d2]/60">
                          {item.label}
                        </p>
                        <p className="mt-1 truncate font-mono text-sm font-bold text-[#071a3d] dark:text-white">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-semibold text-[#071a3d]/70 dark:text-[#ddd3d2]/70">
                      Sales trend
                    </p>
                    <p className="font-mono text-[10px] text-[#071a3d]/50 dark:text-[#ddd3d2]/50">
                      last {trend.length} points
                    </p>
                  </div>

                  {trend.length > 0 ? (
                    <div className="mt-2 flex h-24 items-end gap-1">
                      {trend.map((point, index) => (
                        <div
                          key={`${point.label}-${index}`}
                          className="group relative flex h-full flex-1 flex-col justify-end"
                        >
                          <div
                            className="min-h-[2px] w-full rounded-t bg-gradient-to-t from-[#071a3d] to-[#c78c06] transition-all dark:from-[#c78c06] dark:to-[#ffee8c]"
                            style={{ height: `${Math.max((point.value / maxTrend) * 100, 2)}%` }}
                          />
                          <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-[#071a3d] px-2 py-1 text-[9px] font-bold text-white group-hover:block">
                            {point.label}: {point.value.toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-[11px] text-[#071a3d]/50 dark:text-[#ddd3d2]/50">
                      No trend data found in this file.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* sources + steps */}
          <div className="grid gap-6">
            <ul className="grid gap-2 sm:grid-cols-2">
              {sources.map(({ icon: Icon, name, detail }) => (
                <li key={name} className="flex items-center gap-3 bg-[#fdf7d3]/90 dark:bg-[#22333b]/90 backdrop-blur-xl border border-[#071a3d]/25 dark:border-[#c78c06]/30 rounded-xl px-5 py-3.5 shadow-sm hover:shadow-md transition">
                  <Icon className="size-4 shrink-0 text-[#071a3d] dark:text-[#c78c06]" aria-hidden="true" />
                  <span>
                    <span className="block text-[14px] font-medium text-[#071a3d] dark:text-[#ddd3d2]">{name}</span>
                    <span className="block font-mono text-[10px] text-[#071a3d]/60 dark:text-[#ddd3d2]/60">{detail}</span>
                  </span>
                </li>
              ))}
              <li className="flex items-center bg-[#fdf7d3]/70 dark:bg-[#22333b]/70 backdrop-blur-xl border border-[#071a3d]/20 dark:border-[#c78c06]/20 rounded-xl px-5 py-3.5 text-[13px] text-[#071a3d]/70 dark:text-[#ddd3d2]/80 font-medium shadow-sm">
                + 19 more via API
              </li>
            </ul>

            {/* Timeline Vertical Roadmap with Speech-Bubble / Comment Cards (Matching Image reference) */}
            <div className="relative ml-4 sm:ml-6 pl-6 sm:pl-8 border-l-2 border-[#071a3d]/30 dark:border-[#c78c06]/40 space-y-5 sm:space-y-6 my-2">
              {steps.map(({ stepNumber, title, body, icon: StepIcon, badgePathClass, badgeTextClass, dotBg }) => (
                <div key={stepNumber} className="relative group flex items-center">
                  {/* Connected timeline node dot */}
                  <div
                    className={`absolute -left-[31px] sm:-left-[39px] top-1/2 -translate-y-1/2 size-4 sm:size-5 rounded-full ${dotBg} border-2 border-white dark:border-[#22333b] shadow-md transition-transform group-hover:scale-125 z-10`}
                  />
                  {/* Connector line pointing to badge tail tip */}
                  <div className="absolute -left-[23px] sm:-left-[31px] top-[calc(50%+10px)] -translate-y-1/2 w-6 sm:w-8 h-0.5 bg-[#071a3d]/30 dark:bg-[#c78c06]/40" />

                  {/* Speech Bubble Card Container */}
                  <div className="flex items-center w-full rounded-r-2xl sm:rounded-r-full border border-[#071a3d]/30 dark:border-[#c78c06]/40 bg-[#fdf7d3]/95 dark:bg-[#22333b]/90 backdrop-blur-xl shadow-md hover:shadow-xl hover:border-[#071a3d] dark:hover:border-[#c78c06] transition-all duration-300 overflow-hidden">
                    {/* SVG Speech Bubble Badge (Concave wave separator + bottom-left tail) */}
                    <div className="relative shrink-0 flex items-center -mr-3 sm:-mr-4 z-10">
                      <svg
                        viewBox="0 0 95 64"
                        className="w-[85px] sm:w-[100px] h-[58px] sm:h-[68px] shrink-0 drop-shadow-sm"
                      >
                        <path
                          d="M 2 54 C 14 52 14 30 14 16 C 14 6 22 0 32 0 H 76 C 62 18 62 44 76 64 H 28 C 18 64 8 58 2 54 Z"
                          className={badgePathClass}
                        />
                        <text
                          x="44"
                          y="22"
                          textAnchor="middle"
                          className={`font-mono text-[9px] sm:text-[10px] font-bold tracking-widest ${badgeTextClass}`}
                        >
                          STEP
                        </text>
                        <text
                          x="44"
                          y="48"
                          textAnchor="middle"
                          className={`font-mono text-[18px] sm:text-[22px] font-extrabold tracking-tight ${badgeTextClass}`}
                        >
                          {stepNumber}
                        </text>
                      </svg>
                    </div>

                    {/* Step Content */}
                    <div className="flex items-center gap-3 sm:gap-4 pl-5 sm:pl-7 pr-4 sm:pr-6 py-3 flex-1 min-w-0">
                      <div className="p-2 sm:p-2.5 rounded-xl bg-[#071a3d]/10 dark:bg-white/10 text-[#071a3d] dark:text-[#c78c06] shrink-0">
                        <StepIcon className="size-4 sm:size-5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-[14px] sm:text-[15px] font-semibold text-[#071a3d] dark:text-[#ddd3d2] leading-snug truncate sm:whitespace-normal">
                          {title}
                        </h4>
                        <p className="mt-0.5 text-[12px] sm:text-[13px] leading-relaxed text-[#071a3d]/75 dark:text-[#ddd3d2]/80 font-normal">
                          {body}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
