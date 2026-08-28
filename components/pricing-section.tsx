'use client'

import { useRef, useState } from 'react'
import { Check } from 'lucide-react'

type Plan = {
  name: string
  price: string
  cadence: string
  blurb: string
  features: string[]
  cta: string
  featured?: boolean
}

const plans: Plan[] = [
  {
    name: 'Analyst',
    price: '$0',
    cadence: 'forever',
    blurb: 'For one-off files and quick sanity checks.',
    features: [
      '3 reports per month',
      'Excel, CSV and PDF input',
      'Written summary + 4 charts',
      'Files purged after 24 hours',
    ],
    cta: 'Start free',
  },
  {
    name: 'Premium',
    price: '$39',
    cadence: 'per user / month',
    blurb: 'Reports that stay alive as a dashboard.',
    features: [
      'Unlimited reports',
      'Live dashboards with 15-min refresh',
      'Warehouse & drive connections',
      'Threshold alerts to email and Slack',
      'Shared workspaces, 10 seats',
      'Sheets, PDF and API export',
    ],
    cta: 'Go premium',
    featured: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    cadence: 'annual',
    blurb: 'For regulated teams and large estates.',
    features: [
      'Everything in Premium',
      'SSO, SCIM and audit logs',
      'Private region deployment',
      'Named solutions architect',
    ],
    cta: 'Talk to us',
  },
]

function PlanCard({ plan }: { plan: Plan }) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ x: 50, y: 50, active: false })

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    setPos({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
      active: true,
    })
  }

  const featured = plan.featured

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`group relative overflow-hidden rounded-3xl transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1.5 ${
        featured ? 'glass-dark p-8 lg:-my-4 lg:py-12' : 'glass p-8'
      }`}
    >
      {/* motion glass: cursor-tracked highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(240px circle at ${pos.x}% ${pos.y}%, ${
            featured ? 'rgba(200,217,230,0.28)' : 'rgba(255,255,255,0.95)'
          }, transparent 65%)`,
        }}
      />
      {/* motion glass: travelling sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
      >
        <span
          className={`absolute top-0 left-0 h-[180%] w-1/4 bg-gradient-to-r from-transparent to-transparent ${
            featured
              ? 'via-white/20 animate-sheen'
              : 'via-white/80 opacity-0 transition-opacity duration-300 group-hover:animate-sheen group-hover:opacity-100'
          }`}
        />
      </span>

      <div className="relative">
        {featured ? (
          <span className="mb-5 inline-block rounded-full bg-beige px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-navy uppercase">
            most chosen
          </span>
        ) : null}

        <h3
          className={`font-serif text-[24px] leading-none ${featured ? 'text-white' : 'text-navy'}`}
        >
          {plan.name}
        </h3>
        <p className={`mt-3 text-[14px] leading-relaxed ${featured ? 'text-sky/80' : 'text-navy/60'}`}>
          {plan.blurb}
        </p>

        <div className="mt-7 flex items-baseline gap-2">
          <span
            className={`leading-none tracking-tight ${
              plan.price === 'Custom' ? 'font-serif text-[36px]' : 'font-mono text-[40px]'
            } ${featured ? 'text-white' : 'text-navy'}`}
          >
            {plan.price}
          </span>
          <span className={`text-[13px] ${featured ? 'text-sky/70' : 'text-navy/50'}`}>
            {plan.cadence}
          </span>
        </div>

        <a
          href="#login"
          className={`mt-7 block rounded-full py-3 text-center text-[15px] font-medium transition-colors ${
            featured
              ? 'bg-white text-navy hover:bg-sky'
              : 'border border-navy/20 text-navy hover:bg-sky/45'
          }`}
        >
          {plan.cta}
        </a>

        <ul className="mt-8 grid gap-3.5">
          {plan.features.map((f) => (
            <li key={f} className="flex gap-3">
              <Check
                className={`mt-0.5 size-4 shrink-0 ${featured ? 'text-sky' : 'text-teal'}`}
                aria-hidden="true"
              />
              <span
                className={`text-[14px] leading-snug ${featured ? 'text-white/85' : 'text-navy/70'}`}
              >
                {f}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function PricingSection() {
  return (
    <section id="pricing" className="relative overflow-hidden py-24 lg:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-1/4 h-[420px] bg-beige/80" />
        <div className="animate-aurora absolute top-10 left-1/2 h-[380px] w-[720px] -translate-x-1/2 rounded-full bg-sky/50 blur-[110px]" />
      </div>

      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mx-auto max-w-[46ch] text-center">
          <p className="font-mono text-[11px] tracking-[0.22em] text-teal uppercase">
            04 — Pricing
          </p>
          <h2 className="mt-5 text-balance text-[34px] leading-[1.1] font-medium tracking-[-0.015em] text-navy sm:text-[42px]">
            Free to try,
            <span className="font-serif italic font-normal"> premium to live in</span>
          </h2>
          <p className="mt-5 text-pretty leading-relaxed text-navy/60">
            Reports are free. Dashboards, connections and alerts are what premium buys you.
          </p>
        </div>

        <div className="mt-16 grid items-start gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <PlanCard key={plan.name} plan={plan} />
          ))}
        </div>

        <p className="mt-10 text-center font-mono text-[11px] tracking-[0.14em] text-navy/40 uppercase">
          14-day premium trial · cancel anytime · invoices for teams
        </p>
      </div>
    </section>
  )
}
