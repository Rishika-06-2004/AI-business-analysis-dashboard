const items = [
  'sales_q3_final.xlsx',
  'ledger_2025.csv',
  'supplier_invoices.pdf',
  'churn_export.json',
  'hr_headcount.xlsx',
  'ad_spend_meta.csv',
  'board_pack_v7.pdf',
  'inventory_snapshot.tsv',
]

export function ReportStrip() {
  return (
    <div className="border-y border-white/15 bg-[#070b12]/60 backdrop-blur-xl py-5 shadow-lg text-white">
      <div
        className="relative flex overflow-hidden"
        style={{
          maskImage:
            'linear-gradient(to right, transparent, black 12%, black 88%, transparent)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent, black 12%, black 88%, transparent)',
        }}
      >
        <ul className="animate-ticker flex shrink-0 items-center gap-12 pr-12" aria-hidden="true">
          {[...items, ...items].map((name, i) => (
            <li
              key={`${name}-${i}`}
              className="flex shrink-0 items-center gap-3 font-mono text-[12px] whitespace-nowrap text-sky/80"
            >
              <span className="size-1.5 rounded-full bg-teal" />
              {name}
            </li>
          ))}
        </ul>
      </div>
      <p className="sr-only">
        InsightFlow processes Excel, CSV, TSV, JSON and PDF files from finance, HR, marketing and
        operations teams.
      </p>
    </div>
  )
}
