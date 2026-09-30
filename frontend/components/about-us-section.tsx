const people = [
  { name: 'Maya Rahman', role: 'Co-founder, Product', note: 'Ex-analytics lead, two fintechs.' },
  { name: 'Idris Kaine', role: 'Co-founder, Engineering', note: 'Built query engines for a decade.' },
  { name: 'Lena Ortiz', role: 'Head of Research', note: 'Statistician, teaches inference.' },
  { name: 'Tomás Wehr', role: 'Design', note: 'Interfaces for dense information.' },
]

export function AboutUsSection() {
  return (
    <section id="about-us" className="relative py-6 lg:py-8">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#071a3d] dark:text-[#c78c06] uppercase font-bold">
              05 — About us
            </p>
            <h2 className="mt-5 text-balance text-[34px] leading-[1.1] font-medium tracking-[-0.015em] text-[#071a3d] dark:text-[#ddd3d2] sm:text-[42px]">
              Built by the people who
              <span className="font-serif italic font-normal text-[#071a3d] dark:text-[#c78c06]"> hated the waiting</span>
            </h2>
            <p className="mt-6 max-w-[44ch] text-pretty leading-relaxed text-[#071a3d]/70 dark:text-[#ddd3d2]/80">
              InsightFlow started as an internal tool at a company where every board deck cost three
              analysts a weekend. We open-sourced the cleaning layer, kept the reasoning layer, and
              turned it into a product for teams who need the answer on Monday.
            </p>

            <blockquote className="mt-10 border-l-4 border-[#ffee8c] dark:border-[#c78c06] pl-5 bg-[#fdf7d3]/90 dark:bg-[#22333b]/90 backdrop-blur-md p-4 rounded-r-2xl border-y border-r border-[#ffee8c] dark:border-[#c78c06]/30 shadow-md">
              <p className="font-serif text-[20px] leading-relaxed text-[#071a3d] dark:text-[#ddd3d2]">
                “The report arrived before the meeting invite did.”
              </p>
              <footer className="mt-3 font-mono text-[11px] tracking-[0.14em] text-[#071a3d]/60 dark:text-[#ddd3d2]/60 uppercase font-semibold">
                Head of finance, series B logistics
              </footer>
            </blockquote>
          </div>

          <div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {people.map(({ name, role, note }) => (
                <li key={name} className="bg-[#fdf7d3]/90 dark:bg-[#22333b]/90 backdrop-blur-xl border border-[#ffee8c] dark:border-[#c78c06]/30 p-6 rounded-2xl shadow-md hover:shadow-xl transition duration-300">
                  <span className="grid size-10 place-items-center rounded-full bg-[#ffee8c] dark:bg-[#c78c06]/20 border border-[#071a3d]/20 dark:border-[#c78c06]/50 font-mono text-[13px] text-[#071a3d] dark:text-[#c78c06] font-bold">
                    {name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </span>
                  <p className="mt-5 text-[15px] font-bold text-[#071a3d] dark:text-[#ddd3d2]">{name}</p>
                  <p className="mt-1 text-[13px] text-[#071a3d] dark:text-[#c78c06] font-medium">{role}</p>
                  <p className="mt-3 text-[13px] leading-relaxed text-[#071a3d]/70 dark:text-[#ddd3d2]/80">{note}</p>
                </li>
              ))}
            </ul>

            <dl className="mt-6 grid grid-cols-3 gap-4">
              {[
                ['2023', 'Founded'],
                ['4,100+', 'Workspaces'],
                ['31', 'Countries'],
              ].map(([v, l]) => (
                <div key={l} className="bg-[#fdf7d3]/90 dark:bg-[#22333b]/90 backdrop-blur-xl border border-[#ffee8c] dark:border-[#c78c06]/30 p-6 rounded-2xl shadow-md">
                  <dt className="font-mono text-[20px] text-[#071a3d] dark:text-[#ddd3d2] font-bold">{v}</dt>
                  <dd className="mt-1 text-[12px] text-[#071a3d]/60 dark:text-[#ddd3d2]/70">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
