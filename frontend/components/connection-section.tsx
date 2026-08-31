'use client'

import { useRef, useState } from 'react'
import { Cloud, Database, FileSpreadsheet, FileText, Table2, UploadCloud, CheckCircle2, X, File, Sparkles } from 'lucide-react'

const sources = [
  { icon: FileSpreadsheet, name: 'Excel', detail: 'xlsx · xls · xlsm' },
  { icon: Table2, name: 'Delimited', detail: 'csv · tsv · json' },
  { icon: FileText, name: 'Documents', detail: 'pdf · docx' },
  { icon: Database, name: 'Warehouses', detail: 'Postgres · BigQuery' },
  { icon: Cloud, name: 'Drives', detail: 'Drive · Dropbox · S3' },
]

const steps = [
  { n: 'Step 1', title: 'Connect or drop', body: 'Point Lumen at a file or a live source. Nothing is stored unless you ask.' },
  { n: 'Step 2', title: 'Schema resolved', body: 'Columns are typed, keys inferred, anomalies flagged for your review.' },
  { n: 'Step 3', title: 'Report delivered', body: 'A written summary, ranked findings and export-ready charts.' },
]

function formatFileSize(bytes: number) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

export function ConnectionSection() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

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
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0])
    }
  }

  const handleBrowseClick = () => {
    fileInputRef.current?.click()
  }

  const handleClearFile = (e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <section id="connection" className="py-16 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-teal dark:text-cyan-400 uppercase">
              02 — Connection
            </p>
            <h2 className="mt-4 sm:mt-5 text-balance text-[28px] sm:text-[38px] lg:text-[42px] leading-[1.1] font-medium tracking-[-0.015em] text-navy dark:text-white">
              Bring the data
              <span className="font-serif italic font-normal text-teal dark:text-cyan-400"> however it lives</span>
            </h2>
          </div>
          <p className="max-w-[34ch] text-[14px] sm:text-[15px] leading-relaxed text-navy/60 dark:text-slate-300">
            One upload panel, twenty-four formats. Files never leave your region and are purged on a
            schedule you set.
          </p>
        </div>

        <div className="mt-10 sm:mt-14 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Interactive Dropzone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={handleBrowseClick}
            className={`relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-dashed p-6 sm:p-10 text-center cursor-pointer transition-all duration-300 backdrop-blur-xl shadow-xl ${
              isDragging
                ? 'border-teal bg-sky/50 scale-[1.01] shadow-2xl dark:border-cyan-400 dark:bg-slate-800'
                : selectedFile
                ? 'border-teal/60 bg-white/80 dark:border-cyan-400/60 dark:bg-slate-900/90'
                : 'border-teal/40 bg-white/70 dark:border-slate-700 dark:bg-slate-900/80 hover:border-teal/70 hover:bg-white/85 dark:hover:border-cyan-400 dark:hover:bg-slate-900'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              className="hidden"
              accept=".xlsx,.xls,.csv,.tsv,.json,.pdf,.docx"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.5]"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 1px 1px, rgba(47,65,86,0.12) 1px, transparent 0)',
                backgroundSize: '22px 22px',
              }}
            />

            <div className="relative z-10">
              {selectedFile ? (
                /* Selected File State */
                <div className="animate-rise flex flex-col items-center">
                  <span className="mx-auto grid size-14 sm:size-16 place-items-center rounded-2xl bg-teal text-white shadow-md">
                    <CheckCircle2 className="size-7 sm:size-8" />
                  </span>
                  <div className="mt-4 flex items-center gap-2 max-w-[95%] sm:max-w-[85%] rounded-xl border border-navy/15 bg-white/90 backdrop-blur-md px-3 sm:px-4 py-2.5 shadow-sm">
                    <File className="size-5 shrink-0 text-teal" />
                    <div className="text-left overflow-hidden">
                      <p className="truncate text-xs sm:text-sm font-medium text-navy">{selectedFile.name}</p>
                      <p className="font-mono text-[10px] sm:text-[11px] text-navy/50">{formatFileSize(selectedFile.size)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleClearFile}
                      className="ml-2 rounded-full p-1 text-navy/40 hover:bg-navy/10 hover:text-navy transition-colors"
                      title="Remove file"
                    >
                      <X className="size-4" />
                    </button>
                  </div>

                  <p className="mt-4 text-xs font-medium text-teal flex items-center gap-1.5">
                    <Sparkles className="size-3.5" /> File ready for instant report generation
                  </p>

                  <div className="mt-6 flex flex-col sm:flex-row gap-3 w-full sm:w-auto justify-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        alert(`Analyzing file: ${selectedFile.name}`)
                      }}
                      className="rounded-full bg-navy px-6 py-3 text-[14px] sm:text-[15px] font-medium text-white shadow-md hover:bg-teal transition-colors w-full sm:w-auto"
                    >
                      Generate Report
                    </button>
                    <button
                      type="button"
                      onClick={handleBrowseClick}
                      className="rounded-full border border-navy/20 bg-white/90 px-5 py-3 text-[13px] sm:text-[14px] font-medium text-navy hover:bg-sky/30 transition-colors w-full sm:w-auto"
                    >
                      Change file
                    </button>
                  </div>
                </div>
              ) : (
                /* Default Dropzone State */
                <>
                  <span className={`animate-glass-float glass mx-auto grid size-14 sm:size-16 place-items-center rounded-2xl border border-white/60 bg-white/60 transition-transform ${isDragging ? 'scale-110' : ''}`}>
                    <UploadCloud className="size-6 sm:size-7 text-teal" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 sm:mt-7 font-serif text-[22px] sm:text-[26px] text-navy">
                    {isDragging ? 'Drop file to upload' : 'Drop your file here'}
                  </h3>
                  <p className="mx-auto mt-2 sm:mt-3 max-w-[38ch] text-[13px] sm:text-[14px] leading-relaxed text-navy/60">
                    Up to 1.2 million rows or a 400-page PDF. First three reports are free, no card.
                  </p>
                  <button
                    type="button"
                    onClick={handleBrowseClick}
                    className="mt-5 sm:mt-7 rounded-full bg-navy px-6 py-3 text-[14px] sm:text-[15px] font-medium text-white transition-colors hover:bg-teal shadow-md w-full sm:w-auto"
                  >
                    Browse files
                  </button>
                  <p className="mt-5 font-mono text-[9px] sm:text-[10px] tracking-[0.14em] text-navy/40 uppercase">
                    AES-256 at rest · SOC 2 Type II · EU &amp; US regions
                  </p>
                </>
              )}
            </div>
          </div>

          {/* sources + steps */}
          <div className="grid gap-6">
            <ul className="grid gap-2 sm:grid-cols-2">
              {sources.map(({ icon: Icon, name, detail }) => (
                <li key={name} className="flex items-center gap-3 bg-white/70 backdrop-blur-xl border border-white/60 rounded-xl px-5 py-4 shadow-sm hover:shadow-md transition">
                  <Icon className="size-4 shrink-0 text-teal" aria-hidden="true" />
                  <span>
                    <span className="block text-[14px] font-medium text-navy">{name}</span>
                    <span className="block font-mono text-[10px] text-navy/45">{detail}</span>
                  </span>
                </li>
              ))}
              <li className="flex items-center bg-white/60 backdrop-blur-xl border border-white/60 rounded-xl px-5 py-4 text-[13px] text-navy/70 shadow-sm">
                + 19 more via API
              </li>
            </ul>

            <ol className="grid gap-3">
              {steps.map(({ n, title, body }) => (
                <li
                  key={n}
                  className="flex gap-4 rounded-xl border border-white/60 bg-white/75 backdrop-blur-xl px-5 py-4 shadow-sm"
                >
                  <span className="mt-0.5 font-mono text-[10px] tracking-[0.14em] whitespace-nowrap text-teal uppercase">
                    {n}
                  </span>
                  <span>
                    <span className="block text-[14px] font-medium text-navy">{title}</span>
                    <span className="mt-1 block text-[13px] leading-relaxed text-navy/55">
                      {body}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
