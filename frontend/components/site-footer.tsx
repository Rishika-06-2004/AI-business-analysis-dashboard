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
    <footer id="learn" className="relative bg-white dark:bg-[#070f1c] text-[#071a3d] dark:text-[#ddd3d2] border-t-2 border-[#071a3d] dark:border-[#c78c06]/30 transition-colors duration-300">
      <div className="mx-auto max-w-[1200px] px-6 py-16 sm:py-20">
        <div className="grid gap-14 lg:grid-cols-[1.2fr_1.8fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="relative grid size-8 place-items-center rounded-md bg-[#ffee8c] dark:bg-[#c78c06] shadow-sm">
                <span className="block h-3 w-[2px] bg-[#071a3d] dark:bg-black" />
                <span className="absolute bottom-[9px] left-[9px] block h-[6px] w-[2px] bg-[#071a3d] dark:bg-white" />
                <span className="absolute right-[9px] bottom-[9px] block h-[9px] w-[2px] bg-[#071a3d]/60 dark:bg-black" />
              </span>
              <span className="font-serif text-[22px] leading-none font-bold text-[#071a3d] dark:text-[#ddd3d2]">InsightFlow</span>
            </div>
            <p className="mt-5 max-w-[34ch] text-[14px] leading-relaxed text-[#071a3d]/80 dark:text-[#ddd3d2]/80 font-medium">
              A business intelligence assistant for teams that would rather read the answer than
              build the spreadsheet.
            </p>

            <form className="mt-8 flex max-w-sm items-center gap-2 rounded-full border border-[#071a3d]/30 dark:border-[#c78c06]/40 bg-[#fdf7d3]/80 dark:bg-[#22333b]/60 p-1.5 backdrop-blur shadow-sm">
              <label htmlFor="footer-email" className="sr-only">
                Work email
              </label>
              <input
                id="footer-email"
                type="email"
                placeholder="you@company.com"
                className="min-w-0 flex-1 bg-transparent px-4 text-[14px] text-[#071a3d] dark:text-[#ddd3d2] placeholder:text-[#071a3d]/60 dark:placeholder:text-[#ddd3d2]/50 focus:outline-none font-medium"
              />
              <button
                type="submit"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-[#071a3d] text-white dark:bg-[#c78c06] dark:text-black transition-transform hover:scale-105 shadow-sm"
                aria-label="Subscribe"
              >
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          <div className="grid gap-10 sm:grid-cols-3">
            {columns.map(({ title, links }) => (
              <nav key={title} aria-label={title}>
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#071a3d] dark:text-[#c78c06] uppercase font-bold">
                  {title}
                </p>
                <ul className="mt-5 grid gap-3">
                  {links.map((l) => (
                    <li key={l}>
                      <a
                        href="#"
                        className="text-[14px] text-[#071a3d]/75 dark:text-[#ddd3d2]/80 font-medium transition-colors hover:text-[#071a3d] dark:hover:text-[#c78c06]"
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

        <div className="mt-16 flex flex-col gap-4 border-t border-[#071a3d]/20 dark:border-[#c78c06]/20 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[11px] tracking-[0.14em] text-[#071a3d] dark:text-[#c78c06]/70 uppercase font-bold">
            © 2026 InsightFlow Intelligence
          </p>
          <ul className="flex gap-7 text-[13px] text-[#071a3d]/75 dark:text-[#ddd3d2]/70 font-medium">
            <li>
              <a href="#" className="transition-colors hover:text-[#071a3d] dark:hover:text-[#c78c06]">
                Privacy
              </a>
            </li>
            <li>
              <a href="#" className="transition-colors hover:text-[#071a3d] dark:hover:text-[#c78c06]">
                Terms
              </a>
            </li>
            <li>
              <a href="#" className="transition-colors hover:text-[#071a3d] dark:hover:text-[#c78c06]">
                Status
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
