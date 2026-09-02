'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  BarChart3,
  Box,
  Clock,
  Compass,
  Download,
  HelpCircle,
  Info,
  MapPin,
  Package,
  RefreshCw,
  RotateCcw,
  Search,
  Sliders,
  ThumbsDown,
  TrendingUp,
  Users,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'

// Sample data for Material Shipments
const initialMaterials = [
  { name: 'Auto Parts', val: 980 },
  { name: 'Empty Trays', val: 240 },
  { name: 'Grs Starter', val: 180 },
  { name: 'Solenoid Assembly', val: 140 },
  { name: 'Wiper Motor Link', val: 110 },
  { name: 'Empty Bin', val: 90 },
  { name: 'Solenoid Switch', val: 75 },
  { name: 'Brake Disc', val: 60 },
  { name: 'Clutch Plate', val: 45 },
]

// Sample data for Suppliers
const initialSuppliers = [
  { name: 'Ekta Transport Company', val: 210 },
  { name: 'Unknown', val: 185 },
  { name: 'Trans Cargo India', val: 170 },
  { name: 'Krc Logistics', val: 148 },
  { name: 'Vj Logistics', val: 142 },
  { name: 'Sunita Carriers Private Limited', val: 125 },
  { name: 'Arvinth Transport', val: 105 },
  { name: 'Express Line', val: 88 },
  { name: 'National Haul', val: 64 },
]

// Sample timeline data for Month Trend
const monthTrendData = [
  { month: 'Apr', year: '19', val: 15 },
  { month: 'May', year: '19', val: 12 },
  { month: 'Jun', year: '19', val: 18 },
  { month: 'Jul', year: '19', val: 24 },
  { month: 'Aug', year: '19', val: 10 },
  { month: 'Sep', year: '19', val: 32 },
  { month: 'Oct', year: '19', val: 28 },
  { month: 'Nov', year: '19', val: 45 },
  { month: 'Dec', year: '19', val: 320 },
  { month: 'Jan', year: '20', val: 480 },
  { month: 'Feb', year: '20', val: 95 },
  { month: 'Mar', year: '20', val: 68 },
  { month: 'Apr', year: '20', val: 110 },
  { month: 'May', year: '20', val: 82 },
  { month: 'Jun', year: '20', val: 620 },
  { month: 'Jul', year: '20', val: 780 },
  { month: 'Aug', year: '20', val: 940 },
  { month: 'Sep', year: '20', val: 22 },
  { month: 'Oct', year: '20', val: 48 },
  { month: 'Nov', year: '20', val: 35 },
  { month: 'Dec', year: '20', val: 28 },
]

export default function FullDashboardPage() {
  // Interactive State
  const [distanceFilter, setDistanceFilter] = useState<'short' | 'medium' | 'long' | 'far'>('long')
  const [selectedYear, setSelectedYear] = useState<'2019' | '2020'>('2020')
  const [topN, setTopN] = useState<number>(7)
  const [timeGranularity, setTimeGranularity] = useState<'M' | 'D' | 'H'>('M')
  const [activeTab, setActiveTab] = useState<'performance' | 'shipments' | 'analytics'>('performance')

  const visibleMaterials = initialMaterials.slice(0, topN)
  const visibleSuppliers = initialSuppliers.slice(0, topN)

  return (
    <div className="min-h-screen bg-[#fdf7d3] text-[#071a3d] dark:bg-black dark:text-[#ddd3d2] font-sans flex flex-col overflow-x-hidden selection:bg-[#ffee8c] selection:text-[#071a3d]">
      {/* Top Navigation Header Bar */}
      <header className="border-b border-[#071a3d]/15 bg-white/90 dark:bg-black/90 dark:border-[#c78c06]/30 backdrop-blur-xl sticky top-0 z-50 px-4 sm:px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#071a3d]/20 bg-[#fdf7d3] px-3.5 py-1.5 text-xs font-semibold text-[#071a3d] hover:bg-[#ffee8c] dark:border-[#c78c06]/40 dark:bg-[#22333b] dark:text-[#ddd3d2] dark:hover:bg-[#c78c06] dark:hover:text-black transition-all"
          >
            <ArrowLeft className="size-3.5" />
            Back to Home
          </Link>

          <div className="h-4 w-[1px] bg-[#071a3d]/20 dark:bg-[#c78c06]/30 hidden sm:block" />

          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-[#071a3d] dark:bg-[#c78c06] animate-pulse" />
            <h1 className="text-sm font-bold tracking-wide text-[#071a3d] dark:text-white">
              AI Business Assistant <span className="text-[#071a3d]/60 dark:text-[#ddd3d2]/70 font-normal">/ Full Dashboard</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => alert('Refreshing live metrics...')}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#071a3d]/20 bg-white px-3.5 py-1.5 text-xs text-[#071a3d] hover:bg-[#ffee8c] dark:border-[#c78c06]/40 dark:bg-[#22333b] dark:text-[#ddd3d2] dark:hover:bg-[#22333b]/80 transition font-medium"
          >
            <RefreshCw className="size-3.5 text-[#071a3d] dark:text-[#c78c06]" />
            <span className="hidden sm:inline">Sync Data</span>
          </button>

          <button
            type="button"
            onClick={() => alert('Exporting dashboard PDF report...')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#071a3d] border border-[#071a3d] dark:bg-[#c78c06] dark:border-[#c78c06] dark:text-black px-4 py-1.5 text-xs font-bold text-white hover:bg-[#ffee8c] hover:text-[#071a3d] dark:hover:bg-[#ffee8c] transition-all shadow-md"
          >
            <Download className="size-3.5" />
            <span>Export Report</span>
          </button>
        </div>
      </header>

      {/* Main Dashboard Workspace */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Left Vertical Navigation Bar */}
        <aside className="w-full md:w-16 border-r border-[#071a3d]/15 bg-white p-3 flex md:flex-col items-center justify-between shrink-0 gap-4 dark:border-[#c78c06]/30 dark:bg-black">
          <div className="flex md:flex-col items-center gap-4 w-full">
            <button
              type="button"
              className="p-2.5 rounded-xl bg-[#fdf7d3] border border-[#071a3d]/20 text-[#071a3d] hover:bg-[#ffee8c] dark:bg-[#22333b] dark:border-[#c78c06]/30 dark:text-[#ddd3d2] transition"
              title="Search filters"
            >
              <Search className="size-4" />
            </button>

            <div className="h-[1px] w-full bg-[#071a3d]/10 dark:bg-[#c78c06]/20 hidden md:block" />

            <div className="flex md:flex-col items-center gap-3 w-full">
              <button
                type="button"
                onClick={() => setActiveTab('performance')}
                className={`relative p-2.5 rounded-xl border transition-all ${
                  activeTab === 'performance'
                    ? 'bg-[#071a3d] text-white border-[#071a3d] dark:bg-[#c78c06] dark:text-black dark:border-[#c78c06]'
                    : 'border-transparent text-[#071a3d]/60 hover:bg-[#ffee8c]/50 dark:text-[#ddd3d2]/60 dark:hover:bg-[#22333b]'
                }`}
                title="Performance"
              >
                {activeTab === 'performance' && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#ffee8c] dark:bg-black rounded-r-full hidden md:block" />
                )}
                <BarChart3 className="size-5" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('shipments')}
                className={`relative p-2.5 rounded-xl border transition-all ${
                  activeTab === 'shipments'
                    ? 'bg-[#071a3d] text-white border-[#071a3d] dark:bg-[#c78c06] dark:text-black dark:border-[#c78c06]'
                    : 'border-transparent text-[#071a3d]/60 hover:bg-[#ffee8c]/50 dark:text-[#ddd3d2]/60 dark:hover:bg-[#22333b]'
                }`}
                title="Shipments"
              >
                <Package className="size-5" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('analytics')}
                className={`relative p-2.5 rounded-xl border transition-all ${
                  activeTab === 'analytics'
                    ? 'bg-[#071a3d] text-white border-[#071a3d] dark:bg-[#c78c06] dark:text-black dark:border-[#c78c06]'
                    : 'border-transparent text-[#071a3d]/60 hover:bg-[#ffee8c]/50 dark:text-[#ddd3d2]/60 dark:hover:bg-[#22333b]'
                }`}
                title="Analytics"
              >
                <TrendingUp className="size-5" />
              </button>
            </div>
          </div>

          <div className="flex md:flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => alert('Refreshing workspace state...')}
              className="p-2.5 rounded-xl text-[#071a3d]/60 hover:bg-[#ffee8c]/50 dark:text-[#ddd3d2]/60 dark:hover:bg-[#22333b] transition"
              title="Refresh"
            >
              <RefreshCw className="size-4" />
            </button>
            <button
              type="button"
              className="p-2.5 rounded-xl text-[#071a3d]/60 hover:bg-[#ffee8c]/50 dark:text-[#ddd3d2]/60 dark:hover:bg-[#22333b] transition"
              title="Information"
            >
              <Info className="size-4" />
            </button>
            <div className="size-7 rounded-lg bg-[#071a3d] border border-[#071a3d] text-[#ffee8c] dark:bg-[#c78c06] dark:text-black font-bold text-xs flex items-center justify-center font-serif leading-none">
              in
            </div>
          </div>
        </aside>

        {/* Central Workspace Canvas */}
        <main className="flex-1 p-4 sm:p-6 space-y-6 overflow-y-auto max-w-[1600px] mx-auto">
          {/* Performance Control Bar & Filters */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white/90 dark:bg-[#22333b] backdrop-blur-xl p-4 sm:px-6 rounded-2xl border border-[#ffee8c] dark:border-[#c78c06]/30 shadow-md">
            <h2 className="text-2xl font-bold tracking-tight text-[#071a3d] dark:text-[#ddd3d2] flex items-center gap-3">
              Performance
            </h2>

            {/* Radio Filter Controls */}
            <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm font-semibold text-[#071a3d]/80 dark:text-[#ddd3d2]/80">
              {/* Distance Filter Radios */}
              <div className="flex items-center gap-5 flex-wrap">
                {[
                  { id: 'short', label: 'Short Distance' },
                  { id: 'medium', label: 'Medium Distance' },
                  { id: 'long', label: 'Long Distance' },
                  { id: 'far', label: 'Far Distance' },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className="flex items-center gap-2 cursor-pointer group hover:text-[#071a3d] dark:hover:text-white"
                  >
                    <input
                      type="radio"
                      name="distance"
                      checked={distanceFilter === opt.id}
                      onChange={() => setDistanceFilter(opt.id as any)}
                      className="accent-[#071a3d] dark:accent-[#c78c06] cursor-pointer size-4"
                    />
                    <span className={distanceFilter === opt.id ? 'text-[#071a3d] dark:text-[#c78c06] font-bold' : 'text-[#071a3d]/70 dark:text-[#ddd3d2]/70'}>
                      {opt.label}
                    </span>
                  </label>
                ))}
              </div>

              <div className="h-4 w-[1px] bg-[#071a3d]/20 dark:bg-[#c78c06]/30 hidden sm:block" />

              {/* Year Filter Radios */}
              <div className="flex items-center gap-5">
                {['2019', '2020'].map((yr) => (
                  <label
                    key={yr}
                    className="flex items-center gap-2 cursor-pointer group hover:text-[#071a3d] dark:hover:text-white"
                  >
                    <input
                      type="radio"
                      name="year"
                      checked={selectedYear === yr}
                      onChange={() => setSelectedYear(yr as any)}
                      className="accent-[#071a3d] dark:accent-[#c78c06] cursor-pointer size-4"
                    />
                    <span className={selectedYear === yr ? 'text-[#071a3d] dark:text-[#c78c06] font-bold' : 'text-[#071a3d]/70 dark:text-[#ddd3d2]/70'}>
                      {yr}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Top Row: KPIs (Left) + Donut Chart (Middle) + Stem Chart (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* KPI Block (4 cols span) */}
            <div className="lg:col-span-4 bg-white/90 dark:bg-[#22333b] backdrop-blur-xl rounded-2xl p-5 border border-[#ffee8c] dark:border-[#c78c06]/30 shadow-md flex flex-col justify-between">
              <div className="grid grid-cols-2 gap-4 h-full">
                {/* KPI 1: Total Shipments */}
                <div className="rounded-xl bg-[#fdf7d3] dark:bg-black/40 border border-[#071a3d]/15 dark:border-[#c78c06]/30 p-4 flex flex-col justify-between transition">
                  <div className="p-2.5 rounded-lg bg-[#071a3d] text-[#ffee8c] dark:bg-[#c78c06] dark:text-black w-fit font-bold">
                    <Box className="size-5" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-[#071a3d] dark:text-[#ddd3d2] font-mono tracking-tight">
                      3.59K
                    </div>
                    <div className="text-xs text-[#071a3d]/60 dark:text-[#ddd3d2]/70 mt-1 font-medium">Total Shipments</div>
                  </div>
                </div>

                {/* KPI 2: Count of Customers */}
                <div className="rounded-xl bg-[#fdf7d3] dark:bg-black/40 border border-[#071a3d]/15 dark:border-[#c78c06]/30 p-4 flex flex-col justify-between transition">
                  <div className="p-2.5 rounded-lg bg-[#071a3d] text-[#ffee8c] dark:bg-[#c78c06] dark:text-black w-fit font-bold">
                    <Users className="size-5" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-[#071a3d] dark:text-[#ddd3d2] font-mono tracking-tight">
                      36
                    </div>
                    <div className="text-xs text-[#071a3d]/60 dark:text-[#ddd3d2]/70 mt-1 font-medium">Count of Customers</div>
                  </div>
                </div>

                {/* KPI 3: Avg Distance KM */}
                <div className="rounded-xl bg-[#fdf7d3] dark:bg-black/40 border border-[#071a3d]/15 dark:border-[#c78c06]/30 p-4 flex flex-col justify-between transition">
                  <div className="p-2.5 rounded-lg bg-[#071a3d] text-[#ffee8c] dark:bg-[#c78c06] dark:text-black w-fit font-bold">
                    <Compass className="size-5" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-[#071a3d] dark:text-[#ddd3d2] font-mono tracking-tight">
                      806.4
                    </div>
                    <div className="text-xs text-[#071a3d]/60 dark:text-[#ddd3d2]/70 mt-1 font-medium">Avg Transportation Distance KM</div>
                  </div>
                </div>

                {/* KPI 4: Punctuality Rate */}
                <div className="rounded-xl bg-[#fdf7d3] dark:bg-black/40 border border-[#071a3d]/15 dark:border-[#c78c06]/30 p-4 flex flex-col justify-between transition">
                  <div className="p-2.5 rounded-lg bg-[#071a3d] text-[#ffee8c] dark:bg-[#c78c06] dark:text-black w-fit font-bold">
                    <Clock className="size-5" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-extrabold font-mono tracking-tight text-[#071a3d] dark:text-[#c78c06]">
                      41.1%
                    </div>
                    <div className="text-xs text-[#071a3d]/60 dark:text-[#ddd3d2]/70 mt-1 font-medium">Punctuality Rate</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Donut Chart: Shipments Based on Timeliness (3 cols span) */}
            <div className="lg:col-span-3 bg-white/90 dark:bg-[#22333b] backdrop-blur-xl rounded-2xl p-5 border border-[#ffee8c] dark:border-[#c78c06]/30 shadow-md flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h3 className="text-xs sm:text-sm font-bold text-[#071a3d] dark:text-[#ddd3d2]">Shipments Based on Timeliness</h3>
                <button type="button" title="Help info" className="text-[#071a3d]/50 hover:text-[#071a3d] dark:text-[#ddd3d2]/50 dark:hover:text-white transition">
                  <HelpCircle className="size-3.5" />
                </button>
              </div>

              {/* Donut Chart SVG */}
              <div className="relative py-3 flex items-center justify-center">
                <svg className="size-40 transform -rotate-90" viewBox="0 0 100 100">
                  {/* Outer ring path */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(7,26,61,0.06)" strokeWidth="11" />
                  {/* Delayed Segment (58.86%) - Deep Navy */}
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#071a3d"
                    strokeWidth="11"
                    strokeDasharray="238"
                    strokeDashoffset="98"
                  />
                  {/* Early Segment (30.21%) - Accent Yellow / Gold */}
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#c78c06"
                    strokeWidth="11"
                    strokeDasharray="238"
                    strokeDashoffset="168"
                  />
                  {/* On Time Segment (10.93%) - Cream */}
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#ffee8c"
                    strokeWidth="11"
                    strokeDasharray="238"
                    strokeDashoffset="213"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] text-[#071a3d]/50 dark:text-[#ddd3d2]/50 font-mono uppercase tracking-wider">Status</span>
                  <span className="text-sm font-bold text-[#071a3d] dark:text-white">Average</span>
                </div>
              </div>

              {/* Donut Legend */}
              <div className="grid grid-cols-3 gap-1 text-center border-t border-[#071a3d]/15 dark:border-[#c78c06]/30 pt-3 text-[11px]">
                <div>
                  <span className="block text-[#071a3d] dark:text-[#c78c06] font-bold">10.93%</span>
                  <span className="text-[#071a3d]/60 dark:text-[#ddd3d2]/70 text-[10px]">On Time</span>
                </div>
                <div>
                  <span className="block text-[#c78c06] dark:text-[#ffee8c] font-bold">30.21%</span>
                  <span className="text-[#071a3d]/60 dark:text-[#ddd3d2]/70 text-[10px]">Early</span>
                </div>
                <div>
                  <span className="block text-[#071a3d]/80 dark:text-[#ddd3d2] font-bold">58.86%</span>
                  <span className="text-[#071a3d]/60 dark:text-[#ddd3d2]/70 text-[10px]">Delayed</span>
                </div>
              </div>
            </div>

            {/* Stem Chart: Month Trend (5 cols span) */}
            <div className="lg:col-span-5 bg-white/90 dark:bg-[#22333b] backdrop-blur-xl rounded-2xl p-5 border border-[#ffee8c] dark:border-[#c78c06]/30 shadow-md flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h3 className="text-xs sm:text-sm font-bold text-[#071a3d] dark:text-[#ddd3d2]">Month Trend</h3>

                <div className="flex items-center gap-3">
                  {/* Granularity Toggle M | D | H */}
                  <div className="flex items-center rounded-lg bg-[#fdf7d3] dark:bg-black/60 border border-[#071a3d]/20 dark:border-[#c78c06]/30 p-0.5 text-xs font-mono">
                    {(['M', 'D', 'H'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setTimeGranularity(mode)}
                        className={`px-2.5 py-0.5 rounded-md transition ${
                          timeGranularity === mode
                            ? 'bg-[#071a3d] text-white font-bold dark:bg-[#c78c06] dark:text-black'
                            : 'text-[#071a3d]/60 dark:text-[#ddd3d2]/60 hover:text-[#071a3d]'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>

                  <button type="button" title="Help info" className="text-[#071a3d]/40 hover:text-[#071a3d] dark:text-[#ddd3d2]/40 transition">
                    <HelpCircle className="size-3.5" />
                  </button>
                </div>
              </div>

              {/* Stem Graph SVG with Log lines */}
              <div className="relative h-44 my-2 flex items-end justify-between gap-1 px-2 border-b border-[#071a3d]/20 dark:border-[#c78c06]/30">
                {/* Logarithmic lines */}
                <div className="absolute inset-x-0 top-3 border-b border-[#071a3d]/10 dark:border-white/10 text-[9px] font-mono text-[#071a3d]/40 dark:text-[#ddd3d2]/40 pl-1">
                  1K -
                </div>
                <div className="absolute inset-x-0 top-14 border-b border-[#071a3d]/10 dark:border-white/10 text-[9px] font-mono text-[#071a3d]/40 dark:text-[#ddd3d2]/40 pl-1">
                  100 -
                </div>
                <div className="absolute inset-x-0 top-28 border-b border-[#071a3d]/10 dark:border-white/10 text-[9px] font-mono text-[#071a3d]/40 dark:text-[#ddd3d2]/40 pl-1">
                  10 -
                </div>

                {monthTrendData.map((item, idx) => {
                  const heightPct = Math.max(8, Math.min(95, (item.val / 940) * 100))
                  const isHigh = item.val > 500

                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group relative">
                      {/* Tooltip */}
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-[#071a3d] text-white dark:bg-black dark:text-[#ddd3d2] border border-[#ffee8c] text-[10px] font-mono px-2 py-0.5 rounded shadow-lg z-30 pointer-events-none whitespace-nowrap">
                        {item.month} '{item.year}: {item.val}
                      </div>

                      {/* Stem Dot */}
                      <div
                        className={`size-2 rounded-full transition-transform group-hover:scale-150 ${
                          isHigh ? 'bg-[#071a3d] dark:bg-[#c78c06]' : 'bg-[#c78c06] dark:bg-[#ffee8c]'
                        }`}
                      />

                      {/* Vertical Line */}
                      <div
                        className={`w-[2px] transition-all ${
                          isHigh ? 'bg-[#071a3d] dark:bg-[#c78c06]' : 'bg-[#071a3d]/40 dark:bg-[#c78c06]/50'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                  )
                })}
              </div>

              {/* Month X-Axis Labels */}
              <div className="flex justify-between text-[9px] font-mono text-[#071a3d]/60 dark:text-[#ddd3d2]/60 px-1 pt-1">
                <span>Apr 2019</span>
                <span>Aug</span>
                <span>Dec</span>
                <span>Apr 2020</span>
                <span>Aug</span>
                <span>Dec 2020</span>
              </div>
            </div>
          </div>

          {/* Bottom Row: Top N Horizontal Bar Charts (7 cols) + Shipments Distribution Map (5 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Top N Slider & Horizontal Bar Charts (7 cols) */}
            <div className="lg:col-span-7 bg-white/90 dark:bg-[#22333b] backdrop-blur-xl rounded-2xl p-5 border border-[#ffee8c] dark:border-[#c78c06]/30 shadow-md space-y-5">
              {/* Slider Control Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#071a3d]/15 dark:border-[#c78c06]/30 pb-4">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded bg-[#071a3d] text-white dark:bg-[#c78c06] dark:text-black font-mono text-sm font-bold border border-[#ffee8c]">
                    {topN}
                  </span>
                  <input
                    type="range"
                    min="3"
                    max="9"
                    value={topN}
                    onChange={(e) => setTopN(Number(e.target.value))}
                    className="accent-[#071a3d] dark:accent-[#c78c06] cursor-pointer w-36 sm:w-48"
                  />
                </div>
                <div className="text-sm font-bold tracking-wider text-[#071a3d] dark:text-[#c78c06] uppercase flex items-center gap-2">
                  <Sliders className="size-4 text-[#071a3d] dark:text-[#c78c06]" />
                  Top N
                </div>
              </div>

              {/* 2 Parallel Horizontal Bar Charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Material Shipments Chart */}
                <div>
                  <div className="flex items-center justify-between mb-3 text-xs font-bold text-[#071a3d] dark:text-[#ddd3d2]">
                    <span>Material Shipments</span>
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#071a3d]/60 dark:text-[#ddd3d2]/60">
                      <span className="hover:text-[#071a3d] dark:hover:text-white cursor-pointer">↩ Back</span>
                      <span className="hover:text-[#071a3d] dark:hover:text-white cursor-pointer">🔍 Zoom-out</span>
                      <span className="hover:text-[#071a3d] dark:hover:text-white cursor-pointer border border-[#071a3d]/20 dark:border-[#c78c06]/30 px-1 rounded">Lin</span>
                      <HelpCircle className="size-3 cursor-pointer" />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {visibleMaterials.map((mat) => (
                      <div key={mat.name} className="space-y-1">
                        <div className="flex justify-between text-[11px] text-[#071a3d]/70 dark:text-[#ddd3d2]/70 font-semibold">
                          <span className="truncate max-w-[130px]">{mat.name}</span>
                          <span className="font-mono text-[#071a3d] dark:text-[#ddd3d2] font-bold">{mat.val}</span>
                        </div>
                        <div className="h-3.5 w-full bg-[#071a3d]/5 dark:bg-black/40 rounded overflow-hidden p-0.5 border border-[#071a3d]/10 dark:border-[#c78c06]/20">
                          <div
                            className="h-full rounded bg-gradient-to-r from-[#071a3d] via-[#c78c06] to-[#ffee8c] transition-all duration-500"
                            style={{ width: `${(mat.val / 980) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shipments by Supplier Name Chart */}
                <div>
                  <div className="flex items-center justify-between mb-3 text-xs font-bold text-[#071a3d] dark:text-[#ddd3d2]">
                    <span>Shipments by Supplier Name</span>
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#071a3d]/60 dark:text-[#ddd3d2]/60">
                      <span className="hover:text-[#071a3d] dark:hover:text-white cursor-pointer">↩ Back</span>
                      <span className="hover:text-[#071a3d] dark:hover:text-white cursor-pointer">🔍 Zoom-out</span>
                      <span className="hover:text-[#071a3d] dark:hover:text-white cursor-pointer border border-[#071a3d]/20 dark:border-[#c78c06]/30 px-1 rounded">Lin</span>
                      <HelpCircle className="size-3 cursor-pointer" />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {visibleSuppliers.map((sup) => (
                      <div key={sup.name} className="space-y-1">
                        <div className="flex justify-between text-[11px] text-[#071a3d]/70 dark:text-[#ddd3d2]/70 font-semibold">
                          <span className="truncate max-w-[140px]">{sup.name}</span>
                          <span className="font-mono text-[#071a3d] dark:text-[#ddd3d2] font-bold">{sup.val}</span>
                        </div>
                        <div className="h-3.5 w-full bg-[#071a3d]/5 dark:bg-black/40 rounded overflow-hidden p-0.5 border border-[#071a3d]/10 dark:border-[#c78c06]/20">
                          <div
                            className="h-full rounded bg-gradient-to-r from-[#071a3d] via-[#c78c06] to-[#ffee8c] transition-all duration-500"
                            style={{ width: `${(sup.val / 210) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Geographic Map Distribution (5 cols) */}
            <div className="lg:col-span-5 bg-white/90 dark:bg-[#22333b] backdrop-blur-xl rounded-2xl p-5 border border-[#ffee8c] dark:border-[#c78c06]/30 shadow-md flex flex-col justify-between relative overflow-hidden min-h-[360px]">
              <div className="flex items-center justify-between mb-2 z-10">
                <h3 className="text-xs sm:text-sm font-bold text-[#071a3d] dark:text-[#ddd3d2]">Shipments Distribution</h3>
                <button type="button" title="Help info" className="text-[#071a3d]/50 hover:text-[#071a3d] dark:text-[#ddd3d2]/50 dark:hover:text-white transition">
                  <HelpCircle className="size-3.5" />
                </button>
              </div>

              {/* Geographic India Map Visual with Pin Badges */}
              <div className="relative flex-1 flex items-center justify-center my-2">
                <svg className="w-full h-64 text-[#071a3d]/20 dark:text-[#ddd3d2]/20 opacity-80" viewBox="0 0 500 450" fill="currentColor">
                  {/* Regional Geographic Polygons */}
                  <path d="M 180,40 L 250,50 L 290,100 L 270,160 L 220,180 L 160,130 Z" opacity="0.5" />
                  <path d="M 270,160 L 380,180 L 420,240 L 360,290 L 300,240 L 260,210 Z" opacity="0.6" />
                  <path d="M 140,160 L 240,195 L 260,300 L 190,360 L 120,280 Z" opacity="0.7" />
                  <path d="M 220,300 L 310,300 L 290,420 L 210,410 Z" opacity="0.8" />
                </svg>

                {/* Regional Data Badges */}
                <div className="absolute top-5 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-[#071a3d] text-[#ffee8c] dark:bg-[#c78c06] dark:text-black px-2.5 py-1 rounded-full text-xs font-bold shadow-md">
                  <span>634</span>
                </div>

                <div className="absolute top-16 left-1/4 flex items-center gap-1 bg-[#c78c06] text-black px-2.5 py-1 rounded-full text-xs font-bold shadow-md">
                  <span>335</span>
                </div>

                <div className="absolute top-16 right-1/3 flex items-center gap-1 bg-[#ffee8c] text-[#071a3d] px-2.5 py-1 rounded-full text-xs font-bold shadow-md">
                  <span>68</span>
                </div>

                <div className="absolute top-24 right-10 flex items-center gap-1 bg-[#071a3d] text-white px-2.5 py-1 rounded-full text-xs font-bold shadow-md">
                  <span>248</span>
                </div>

                <div className="absolute top-40 right-1/4 flex items-center gap-1 bg-[#ffee8c] text-[#071a3d] px-2.5 py-1 rounded-full text-xs font-bold shadow-md">
                  <span>114</span>
                </div>

                <div className="absolute top-44 left-1/3 flex items-center gap-1 bg-[#c78c06] text-black px-2.5 py-1 rounded-full text-xs font-bold shadow-md">
                  <span>279</span>
                </div>

                <div className="absolute bottom-24 left-1/2 flex items-center gap-1 bg-[#ffee8c] text-[#071a3d] px-2.5 py-1 rounded-full text-xs font-bold shadow-md">
                  <span>170</span>
                </div>

                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-[#071a3d] text-[#ffee8c] dark:bg-[#c78c06] dark:text-black px-3 py-1.5 rounded-full text-sm font-extrabold shadow-lg">
                  <MapPin className="size-3.5" />
                  <span>1589</span>
                </div>
              </div>

              {/* Bottom Left Map Action Controls */}
              <div className="flex items-center gap-2 z-10">
                <button
                  type="button"
                  className="p-1.5 rounded-lg bg-[#071a3d]/10 dark:bg-black/40 hover:bg-[#ffee8c]/50 text-[#071a3d] dark:text-[#ddd3d2] transition"
                  title="Feedback"
                >
                  <ThumbsDown className="size-3.5" />
                </button>
                <button
                  type="button"
                  className="p-1.5 rounded-lg bg-[#071a3d]/10 dark:bg-black/40 hover:bg-[#ffee8c]/50 text-[#071a3d] dark:text-[#ddd3d2] transition"
                  title="Reset view"
                >
                  <RotateCcw className="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
