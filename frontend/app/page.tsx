import { AboutSection } from '@/components/about-section'
import { AboutUsSection } from '@/components/about-us-section'
import { ConnectionSection } from '@/components/connection-section'
import { DashboardSection } from '@/components/dashboard-section'
import { Hero } from '@/components/hero'
import { PricingSection } from '@/components/pricing-section'
import { ReportStrip } from '@/components/report-strip'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <div className="mt-20 lg:mt-24">
          <ReportStrip />
        </div>
        <AboutSection />
        <ConnectionSection />
        <DashboardSection />
        <PricingSection />
        <AboutUsSection />
      </main>
      <SiteFooter />
    </>
  )
}
