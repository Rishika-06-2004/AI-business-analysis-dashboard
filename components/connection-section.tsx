import { Cloud, Database, FileSpreadsheet, FileText, Table2, UploadCloud } from 'lucide-react'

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

export function ConnectionSection() {
  return (
    <section id="connection" className="py-24 lg:py-32">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-teal uppercase">
              02 — Connection
            </p>
            <h2 className="mt-5 text-balance text-[34px] leading-[1.1] font-medium tracking-[-0.015em] text-navy sm:text-[42px]">
              Bring the data
              <span className="font-serif italic font-normal"> however it lives</span>
            </h2>
          </div>
          <p className="max-w-[34ch] text-[15px] leading-relaxed text-navy/60">
            One upload panel, twenty-four formats. Files never leave your region and are purged on a
            schedule you set.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          {/* dropzone */}
          <div className="relative overflow-hidden rounded-3xl border border-dashed border-teal/40 bg-beige/70 p-10 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.5]"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 1px 1px, rgba(47,65,86,0.12) 1px, transparent 0)',
                backgroundSize: '22px 22px',
              }}
            />
            <div className="relative">
              <span className="animate-glass-float glass mx-auto grid size-16 place-items-center rounded-2xl">
                <UploadCloud className="size-7 text-teal" aria-hidden="true" />
              </span>
              <h3 className="mt-7 font-serif text-[26px] text-navy">Drop your file here</h3>
              <p className="mx-auto mt-3 max-w-[38ch] text-[14px] leading-relaxed text-navy/60">
                Up to 1.2 million rows or a 400-page PDF. First three reports are free, no card.
              </p>
              <button
                type="button"
                className="mt-7 rounded-full bg-navy px-6 py-3 text-[15px] font-medium text-white transition-colors hover:bg-teal"
              >
                Browse files
              </button>
              <p className="mt-5 font-mono text-[10px] tracking-[0.16em] text-navy/40 uppercase">
                AES-256 at rest · SOC 2 Type II · EU &amp; US regions
              </p>
            </div>
          </div>

          {/* sources + steps */}
          <div className="grid gap-6">
            <ul className="grid gap-px overflow-hidden rounded-2xl border border-navy/10 bg-navy/10 sm:grid-cols-2">
              {sources.map(({ icon: Icon, name, detail }) => (
                <li key={name} className="flex items-center gap-3 bg-white px-5 py-4">
                  <Icon className="size-4 shrink-0 text-teal" aria-hidden="true" />
                  <span>
                    <span className="block text-[14px] font-medium text-navy">{name}</span>
                    <span className="block font-mono text-[10px] text-navy/45">{detail}</span>
                  </span>
                </li>
              ))}
              <li className="flex items-center bg-sky/50 px-5 py-4 text-[13px] text-navy/70">
                + 19 more via API
              </li>
            </ul>

            <ol className="grid gap-3">
              {steps.map(({ n, title, body }) => (
                <li
                  key={n}
                  className="flex gap-4 rounded-xl border border-navy/10 bg-white px-5 py-4"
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
