import { AboutSection } from '@/components/about-section'
import { AboutUsSection } from '@/components/about-us-section'
import { ConnectionSection } from '@/components/connection-section'
import { DashboardSection } from '@/components/dashboard-section'
import { Hero } from '@/components/hero'
import { PricingSection } from '@/components/pricing-section'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'

export default function Page() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-navy selection:bg-teal selection:text-white">
      <SiteHeader />
      <main className="relative z-10 space-y-2 sm:space-y-4">
        <Hero />
        <AboutSection />
        <ConnectionSection />
        <DashboardSection />
        <PricingSection />
        <AboutUsSection />
      </main>
      <SiteFooter />
    </div>
  )
}
