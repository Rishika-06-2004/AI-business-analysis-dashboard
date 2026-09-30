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
      className={`group relative rounded-[28px] p-8 lg:p-9 transition-all duration-500 flex flex-col justify-between overflow-hidden glass-card-crystal dark:glass-card-crystal-dark ${
        featured
          ? 'lg:-translate-y-2 ring-2 ring-[#071a3d] dark:ring-[#c78c06] shadow-[0_25px_60px_rgba(7,26,61,0.25)] dark:shadow-[0_25px_60px_rgba(199,140,6,0.3)]'
          : 'hover:-translate-y-1.5'
      }`}
    >
      {/* Glossy Specular Light Reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]"
      >
        <span className="animate-sheen absolute top-0 left-0 h-[160%] w-1/3 bg-gradient-to-r from-transparent via-white/50 dark:via-white/20 to-transparent" />
      </div>

      {/* Interactive spotlight glow tracking */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[28px] transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(350px circle at ${pos.x}% ${pos.y}%, rgba(255, 238, 140, 0.35), transparent 70%)`,
        }}
      />

      <div className="relative z-10">
        {/* Card Header */}
        <div className="text-[#071a3d] dark:text-[#ddd3d2] text-lg font-bold mb-1 tracking-tight">
          {plan.subtitle}
        </div>

        <div className="mt-2 flex items-baseline gap-1">
          <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#071a3d] dark:text-[#ddd3d2] font-sans drop-shadow-sm">
            {price}
          </span>
        </div>

        <p className="mt-4 text-[#071a3d]/85 dark:text-[#ddd3d2]/85 text-sm leading-relaxed font-normal min-h-[42px]">
          {plan.blurb}
        </p>

        {/* Feature List */}
        <ul className="mt-8 space-y-3.5">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="w-5 h-5 rounded-full flex items-center justify-center text-xs shrink-0 transition-colors bg-[#071a3d] text-[#ffee8c] dark:bg-[#071a3d] dark:text-[#c78c06] border border-[#ffee8c]/40 dark:border-[#c78c06]/50 font-bold backdrop-blur-sm shadow-sm"
              >
                ✓
              </span>
              <span className="text-[#071a3d] dark:text-[#ddd3d2] text-sm font-semibold leading-snug">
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
          className="block w-full py-3.5 rounded-full text-center text-sm font-extrabold transition-all duration-300 bg-[#071a3d] text-white dark:bg-[#c78c06] dark:text-black hover:bg-[#ffee8c] hover:text-[#071a3d] dark:hover:bg-[#ffee8c] shadow-lg hover:scale-[1.02]"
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
    <section id="pricing" className="relative overflow-hidden bg-gradient-to-b from-[#071a3d]/10 via-white/40 to-[#071a3d]/10 dark:from-black dark:via-[#09111e] dark:to-black py-8 lg:py-12 text-[#071a3d] dark:text-[#ddd3d2] rounded-3xl mx-2 sm:mx-6 my-4 border border-[#071a3d]/15 dark:border-[#c78c06]/30 shadow-2xl">
      {/* Background image layer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <Image
          src="/subscription-dark.jpg"
          alt="Subscription Background"
          fill
          className="object-cover object-center opacity-40 dark:opacity-50 brightness-110 contrast-110"
          priority
          unoptimized
        />

        {/* Subtle gradient vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#fdf7d3]/40 via-transparent to-[#fdf7d3]/40 dark:from-black/70 dark:via-black/30 dark:to-black/70" />
      </div>

      {/* Theme-Aware Glowing Ambient Orbs (Gold, Navy, Yellow, Cyan) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* Top-Right Gold/Yellow Glow */}
        <div className="animate-aurora absolute -top-12 right-10 w-[450px] h-[450px] rounded-full bg-gradient-to-br from-[#ffee8c]/60 via-[#c78c06]/40 to-transparent blur-[90px] opacity-75" />
        {/* Center-Left Deep Navy / Slate Glow */}
        <div className="animate-aurora absolute top-1/3 -left-12 w-[480px] h-[480px] rounded-full bg-gradient-to-tr from-[#071a3d]/50 via-[#22333b]/60 to-transparent blur-[95px] opacity-70" />
        {/* Bottom Gold-Cyan Ambient Glow */}
        <div className="animate-aurora absolute -bottom-16 right-1/3 w-[550px] h-[450px] rounded-full bg-gradient-to-r from-[#ffee8c]/50 via-[#c78c06]/45 to-[#00f2fe]/35 blur-[95px] opacity-75" />
      </div>

      <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="mx-auto max-w-[50ch] text-center mb-14">
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#071a3d] dark:text-[#ddd3d2]">
            Free to try,
            <span className="italic font-normal text-[#071a3d]/75 dark:text-[#c78c06]"> premium to live in</span>
          </h2>
          <p className="mt-4 text-[#071a3d]/80 dark:text-[#ddd3d2]/80 text-base leading-relaxed font-medium">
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
              className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 flex items-center ${isYearly ? 'bg-[#071a3d] dark:bg-[#c78c06]' : 'bg-[#071a3d]/20 dark:bg-white/20'
                }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-[#ffee8c] dark:bg-black transition-transform duration-300 shadow-md ${isYearly ? 'translate-x-6' : 'translate-x-0'
                  }`}
              />
            </div>
            <span className="text-[#071a3d] dark:text-[#ddd3d2] text-base font-semibold select-none">Yearly</span>
            {isYearly && (
              <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-[#ffee8c] text-[#071a3d] dark:bg-[#c78c06]/30 dark:text-[#c78c06] border border-[#071a3d]/20 dark:border-[#c78c06]/40 animate-pulse font-bold">
                20% OFF
              </span>
            )}
          </button>
        </div>
      </div>
    </section>
  )
}
