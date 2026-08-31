import { ArrowRight } from 'lucide-react'

const columns = [
  {
    title: 'Product',
    links: ['Report engine', 'Dashboards', 'Connections', 'Alerts', 'API'],
  },
  {
    title: 'Learn',
    links: ['Documentation', 'Method notes', 'Templates', 'Changelog'],
  },
  {
    title: 'Company',
    links: ['About us', 'Careers', 'Security', 'Contact'],
  },
]

export function SiteFooter() {
  return (
    <footer id="learn" className="relative bg-navy/85 text-white backdrop-blur-2xl border-t border-white/15">
      <div className="mx-auto max-w-[1200px] px-6 py-20">
        <div className="grid gap-14 lg:grid-cols-[1.2fr_1.8fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="relative grid size-8 place-items-center rounded-md bg-white/10">
                <span className="block h-3 w-[2px] bg-sky" />
                <span className="absolute bottom-[9px] left-[9px] block h-[6px] w-[2px] bg-teal" />
                <span className="absolute right-[9px] bottom-[9px] block h-[9px] w-[2px] bg-white/70" />
              </span>
              <span className="font-serif text-[22px] leading-none">Lumen</span>
            </div>
            <p className="mt-5 max-w-[34ch] text-[14px] leading-relaxed text-sky/70">
              A business intelligence assistant for teams that would rather read the answer than
              build the spreadsheet.
            </p>

            <form className="mt-8 flex max-w-sm items-center gap-2 rounded-full border border-white/15 bg-white/5 p-1.5 backdrop-blur">
              <label htmlFor="footer-email" className="sr-only">
                Work email
              </label>
              <input
                id="footer-email"
                type="email"
                placeholder="you@company.com"
                className="min-w-0 flex-1 bg-transparent px-4 text-[14px] text-white placeholder:text-sky/45 focus:outline-none"
              />
              <button
                type="submit"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-navy transition-colors hover:bg-sky"
                aria-label="Subscribe"
              >
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          <div className="grid gap-10 sm:grid-cols-3">
            {columns.map(({ title, links }) => (
              <nav key={title} aria-label={title}>
                <p className="font-mono text-[10px] tracking-[0.22em] text-sky/50 uppercase">
                  {title}
                </p>
                <ul className="mt-5 grid gap-3">
                  {links.map((l) => (
                    <li key={l}>
                      <a
                        href="#"
                        className="text-[14px] text-white/75 transition-colors hover:text-white"
                      >
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-white/10 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[11px] tracking-[0.14em] text-sky/45 uppercase">
            © 2026 Lumen Intelligence
          </p>
          <ul className="flex gap-7 text-[13px] text-sky/60">
            <li>
              <a href="#" className="transition-colors hover:text-white">
                Privacy
              </a>
            </li>
            <li>
              <a href="#" className="transition-colors hover:text-white">
                Terms
              </a>
            </li>
            <li>
              <a href="#" className="transition-colors hover:text-white">
                Status
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
