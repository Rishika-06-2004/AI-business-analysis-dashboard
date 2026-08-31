'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'

type Plan = {
  name: string
  subtitle: string
  monthlyPrice: string
  yearlyPrice: string
  blurb: string
  features: string[]
  cta: string
  featured?: boolean
}

const plans: Plan[] = [
  {
    name: 'Free',
    subtitle: 'Free',
    monthlyPrice: 'Free',
    yearlyPrice: 'Free',
    blurb: 'For creators taking their first steps with Forma.',
    features: [
      'Image export up to 1080p',
      'Basic editing tools',
      'Free templates and icons',
      'Access via web and mobile app',
    ],
    cta: 'Choose Plan',
  },
  {
    name: 'Standard',
    subtitle: 'Standard',
    monthlyPrice: '$9,99/m',
    yearlyPrice: '$7,99/m',
    blurb: 'For freelancers and small teams who need more freedom and flexibility.',
    features: [
      'Up to 50 projects in the cloud',
      'Export up to 4K',
      'Advanced editing toolkit',
      'Access to premium template library',
    ],
    cta: 'Choose Plan',
  },
  {
    name: 'Pro',
    subtitle: 'Pro',
    monthlyPrice: '$19,99/m',
    yearlyPrice: '$15,99/m',
    blurb: 'For studios, agencies, and professional creators working with brands.',
    features: [
      'Unlimited projects',
      'Export up to 8K + animations',
      'AI-powered content generation tools',
      'Brand customization (logos, fonts, color palettes)',
    ],
    cta: 'Choose Plan',
    featured: true,
  },
]

function PlanCard({ plan, isYearly }: { plan: Plan; isYearly: boolean }) {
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
  const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`group relative rounded-[28px] p-8 lg:p-9 transition-all duration-500 flex flex-col justify-between glass-card-glow hover:shadow-[0_0_55px_-5px_rgba(56,189,248,0.5)] ${
        featured ? 'lg:-translate-y-2' : 'hover:-translate-y-1.5'
      }`}
    >
      {/* Interactive spotlight glow tracking */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[28px] transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(350px circle at ${pos.x}% ${pos.y}%, rgba(56, 189, 248, 0.28), transparent 70%)`,
        }}
      />

      <div className="relative z-10">
        {/* Card Header */}
        <div className="text-zinc-400 text-lg font-normal mb-1 tracking-tight">
          {plan.subtitle}
        </div>

        <div className="mt-2 flex items-baseline gap-1">
          <span className="text-4xl sm:text-5xl font-bold tracking-tight text-white font-sans">
            {price}
          </span>
        </div>

        <p className="mt-4 text-zinc-400 text-sm leading-relaxed font-light min-h-[42px]">
          {plan.blurb}
        </p>

        {/* Feature List */}
        <ul className="mt-8 space-y-3.5">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="w-5 h-5 rounded-full flex items-center justify-center text-xs shrink-0 transition-colors bg-cyan-500/20 text-cyan-300 border border-cyan-400/40"
              >
                ✓
              </span>
              <span className="text-zinc-300 text-sm font-light leading-snug">
                {feature}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* CTA Button */}
      <div className="relative z-10 mt-10">
        <a
          href="#signup"
          className="block w-full py-3.5 rounded-full text-center text-sm font-semibold transition-all duration-300 bg-white text-black hover:bg-cyan-50 shadow-[0_0_25px_rgba(56,189,248,0.4)] hover:scale-[1.02]"
        >
          {plan.cta}
        </a>
      </div>
    </div>
  )
}

export function PricingSection() {
  const [isYearly, setIsYearly] = useState(false)

  return (
    <section id="pricing" className="relative overflow-hidden bg-[#07080c] py-20 lg:py-28 text-white rounded-3xl mx-2 sm:mx-6 my-12 border border-white/10 shadow-2xl">
      {/* Background image layer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <Image
          src="/subscription-dark.jpg"
          alt="Subscription Background"
          fill
          className="object-cover object-center opacity-90 brightness-95 contrast-105"
          priority
          unoptimized
        />

        {/* Subtle gradient vignette to maintain text legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/30 to-black/80" />
      </div>

      {/* Glowing Ambient Aurora Orbs */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        {/* Top-Right Cyan/Blue Orb */}
        <div className="animate-aurora absolute top-0 right-1/4 w-[480px] h-[480px] rounded-full bg-gradient-to-br from-cyan-500/30 via-blue-600/20 to-indigo-600/5 blur-[130px]" />

        {/* Bottom Ambient Sphere Glow */}
        <div className="animate-aurora absolute -bottom-36 left-1/2 -translate-x-1/2 w-[720px] h-[520px] rounded-full bg-gradient-to-tr from-blue-600/30 via-cyan-400/25 to-indigo-500/10 blur-[140px]" />
      </div>

      <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="mx-auto max-w-[50ch] text-center mb-14">
          <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-white">
            Free to try,
            <span className="italic font-normal text-zinc-300"> premium to live in</span>
          </h2>
          <p className="mt-4 text-zinc-400 text-base leading-relaxed font-light">
            Start completely free. Upgrade anytime to unlock advanced cloud capacity.
          </p>
        </div>

        {/* 3 Pricing Glass Cards */}
        <div className="grid gap-6 lg:grid-cols-3 items-stretch">
          {plans.map((plan) => (
            <PlanCard key={plan.name} plan={plan} isYearly={isYearly} />
          ))}
        </div>

        {/* Bottom Toggle Switch ("Yearly") */}
        <div className="mt-12 flex items-center justify-between flex-wrap gap-4 pt-4">
          <button
            type="button"
            onClick={() => setIsYearly(!isYearly)}
            className="flex items-center gap-3 group cursor-pointer"
          >
            <div
              className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 flex items-center ${isYearly ? 'bg-cyan-500' : 'bg-white/20'
                }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white transition-transform duration-300 shadow-md ${isYearly ? 'translate-x-6' : 'translate-x-0'
                  }`}
              />
            </div>
            <span className="text-white text-base font-medium select-none">Yearly</span>
            {isYearly && (
              <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 animate-pulse">
                20% OFF
              </span>
            )}
          </button>
        </div>
      </div>
    </section>
  )
}
