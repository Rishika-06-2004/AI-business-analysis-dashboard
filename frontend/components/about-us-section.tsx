const people = [
  { name: 'Maya Rahman', role: 'Co-founder, Product', note: 'Ex-analytics lead, two fintechs.' },
  { name: 'Idris Kaine', role: 'Co-founder, Engineering', note: 'Built query engines for a decade.' },
  { name: 'Lena Ortiz', role: 'Head of Research', note: 'Statistician, teaches inference.' },
  { name: 'Tomás Wehr', role: 'Design', note: 'Interfaces for dense information.' },
]

export function AboutUsSection() {
  return (
    <section id="about-us" className="relative py-24 lg:py-32">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-teal dark:text-cyan-400 uppercase">
              05 — About us
            </p>
            <h2 className="mt-5 text-balance text-[34px] leading-[1.1] font-medium tracking-[-0.015em] text-navy dark:text-white sm:text-[42px]">
              Built by the people who
              <span className="font-serif italic font-normal text-teal dark:text-cyan-400"> hated the waiting</span>
            </h2>
            <p className="mt-6 max-w-[44ch] text-pretty leading-relaxed text-navy/65 dark:text-slate-300">
              Lumen started as an internal tool at a company where every board deck cost three
              analysts a weekend. We open-sourced the cleaning layer, kept the reasoning layer, and
              turned it into a product for teams who need the answer on Monday.
            </p>

            <blockquote className="mt-10 border-l-2 border-teal pl-5 bg-white/50 dark:bg-slate-900/60 backdrop-blur-md p-4 rounded-r-2xl border-y border-r border-white/40 dark:border-slate-700 shadow-sm">
              <p className="font-serif text-[20px] leading-relaxed text-navy dark:text-white">
                “The report arrived before the meeting invite did.”
              </p>
              <footer className="mt-3 font-mono text-[11px] tracking-[0.14em] text-navy/55 dark:text-slate-400 uppercase">
                Head of finance, series B logistics
              </footer>
            </blockquote>
          </div>

          <div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {people.map(({ name, role, note }) => (
                <li key={name} className="bg-white/70 dark:bg-slate-900/80 backdrop-blur-xl border border-white/60 dark:border-slate-700 p-6 rounded-2xl shadow-xl hover:shadow-2xl hover:bg-white/85 dark:hover:bg-slate-900 transition duration-300">
                  <span className="grid size-10 place-items-center rounded-full bg-teal/15 dark:bg-cyan-950 border border-teal/30 dark:border-cyan-400/40 font-mono text-[13px] text-teal dark:text-cyan-300 font-bold">
                    {name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </span>
                  <p className="mt-5 text-[15px] font-medium text-navy dark:text-white">{name}</p>
                  <p className="mt-1 text-[13px] text-teal dark:text-cyan-400 font-medium">{role}</p>
                  <p className="mt-3 text-[13px] leading-relaxed text-navy/55 dark:text-slate-400">{note}</p>
                </li>
              ))}
            </ul>

            <dl className="mt-6 grid grid-cols-3 gap-4">
              {[
                ['2023', 'Founded'],
                ['4,100+', 'Workspaces'],
                ['31', 'Countries'],
              ].map(([v, l]) => (
                <div key={l} className="bg-white/70 dark:bg-slate-900/80 backdrop-blur-xl border border-white/60 dark:border-slate-700 p-6 rounded-2xl shadow-lg">
                  <dt className="font-mono text-[20px] text-navy dark:text-white font-bold">{v}</dt>
                  <dd className="mt-1 text-[12px] text-navy/55 dark:text-slate-400">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
