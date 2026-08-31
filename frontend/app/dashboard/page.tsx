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
    <div className="min-h-screen bg-[#0d1726] text-white font-sans flex flex-col overflow-x-hidden selection:bg-teal selection:text-white">
      {/* Top Navigation Header Bar */}
      <header className="border-b border-[#2f4156]/40 bg-[#0d1726]/90 backdrop-blur-xl sticky top-0 z-50 px-4 sm:px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-sky/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-sky hover:bg-white/10 hover:text-white transition-all"
          >
            <ArrowLeft className="size-3.5" />
            Back to Home
          </Link>

          <div className="h-4 w-[1px] bg-sky/20 hidden sm:block" />

          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-teal animate-pulse" />
            <h1 className="text-sm font-semibold tracking-wide text-white">
              AI Business Assistant <span className="text-sky/70 font-normal">/ Full Dashboard</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => alert('Refreshing live metrics...')}
            className="inline-flex items-center gap-1.5 rounded-full border border-sky/20 bg-white/5 px-3.5 py-1.5 text-xs text-sky hover:bg-white/10 transition"
          >
            <RefreshCw className="size-3.5 text-teal" />
            <span className="hidden sm:inline">Sync Data</span>
          </button>

          <button
            type="button"
            onClick={() => alert('Exporting dashboard PDF report...')}
            className="inline-flex items-center gap-1.5 rounded-full bg-navy border border-teal/40 px-4 py-1.5 text-xs font-semibold text-white hover:bg-teal transition-all shadow-[0_0_20px_rgba(86,124,141,0.3)]"
          >
            <Download className="size-3.5 text-sky" />
            <span>Export Report</span>
          </button>
        </div>
      </header>

      {/* Main Dashboard Workspace */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Left Vertical Navigation Bar */}
        <aside className="w-full md:w-16 border-r border-[#2f4156]/40 bg-[#09101c] p-3 flex md:flex-col items-center justify-between shrink-0 gap-4">
          <div className="flex md:flex-col items-center gap-4 w-full">
            <button
              type="button"
              className="p-2.5 rounded-xl bg-white/5 border border-sky/10 text-sky/60 hover:text-white hover:border-sky/30 transition"
              title="Search filters"
            >
              <Search className="size-4" />
            </button>

            <div className="h-[1px] w-full bg-[#2f4156]/40 hidden md:block" />

            <div className="flex md:flex-col items-center gap-3 w-full">
              <button
                type="button"
                onClick={() => setActiveTab('performance')}
                className={`relative p-2.5 rounded-xl border transition-all ${
                  activeTab === 'performance'
                    ? 'bg-teal/20 border-teal/60 text-sky shadow-[0_0_15px_rgba(86,124,141,0.4)]'
                    : 'border-transparent text-sky/50 hover:bg-white/5 hover:text-white'
                }`}
                title="Performance"
              >
                {activeTab === 'performance' && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-teal rounded-r-full hidden md:block" />
                )}
                <BarChart3 className="size-5" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('shipments')}
                className={`relative p-2.5 rounded-xl border transition-all ${
                  activeTab === 'shipments'
                    ? 'bg-teal/20 border-teal/60 text-sky shadow-[0_0_15px_rgba(86,124,141,0.4)]'
                    : 'border-transparent text-sky/50 hover:bg-white/5 hover:text-white'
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
                    ? 'bg-teal/20 border-teal/60 text-sky shadow-[0_0_15px_rgba(86,124,141,0.4)]'
                    : 'border-transparent text-sky/50 hover:bg-white/5 hover:text-white'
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
              className="p-2.5 rounded-xl text-sky/50 hover:bg-white/5 hover:text-white transition"
              title="Refresh"
            >
              <RefreshCw className="size-4" />
            </button>
            <button
              type="button"
              className="p-2.5 rounded-xl text-sky/50 hover:bg-white/5 hover:text-white transition"
              title="Information"
            >
              <Info className="size-4" />
            </button>
            <div className="size-7 rounded-lg bg-teal/15 border border-teal/40 text-sky font-bold text-xs flex items-center justify-center font-serif leading-none">
              in
            </div>
          </div>
        </aside>

        {/* Central Workspace Canvas */}
        <main className="flex-1 p-4 sm:p-6 space-y-6 overflow-y-auto max-w-[1600px] mx-auto">
          {/* Performance Control Bar & Filters */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#121e30]/80 backdrop-blur-xl p-4 sm:px-6 rounded-2xl border border-[#2f4156]/50 shadow-xl">
            <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
              Performance
            </h2>

            {/* Radio Filter Controls */}
            <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm font-medium text-sky/80">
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
                    className="flex items-center gap-2 cursor-pointer group hover:text-white"
                  >
                    <input
                      type="radio"
                      name="distance"
                      checked={distanceFilter === opt.id}
                      onChange={() => setDistanceFilter(opt.id as any)}
                      className="accent-teal cursor-pointer size-4"
                    />
                    <span className={distanceFilter === opt.id ? 'text-white font-semibold' : 'text-sky/70'}>
                      {opt.label}
                    </span>
                  </label>
                ))}
              </div>

              <div className="h-4 w-[1px] bg-sky/20 hidden sm:block" />

              {/* Year Filter Radios */}
              <div className="flex items-center gap-5">
                {['2019', '2020'].map((yr) => (
                  <label
                    key={yr}
                    className="flex items-center gap-2 cursor-pointer group hover:text-white"
                  >
                    <input
                      type="radio"
                      name="year"
                      checked={selectedYear === yr}
                      onChange={() => setSelectedYear(yr as any)}
                      className="accent-teal cursor-pointer size-4"
                    />
                    <span className={selectedYear === yr ? 'text-white font-semibold' : 'text-sky/70'}>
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
            <div className="lg:col-span-4 bg-[#121e30]/80 backdrop-blur-xl rounded-2xl p-5 border border-teal/40 shadow-xl flex flex-col justify-between">
              <div className="grid grid-cols-2 gap-4 h-full">
                {/* KPI 1: Total Shipments */}
                <div className="rounded-xl bg-white/[0.04] border border-[#2f4156]/40 p-4 flex flex-col justify-between hover:border-teal/50 transition">
                  <div className="p-2.5 rounded-lg bg-teal/15 border border-teal/30 w-fit text-sky">
                    <Box className="size-5" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight">
                      3.59K
                    </div>
                    <div className="text-xs text-sky/60 mt-1 font-medium">Total Shipments</div>
                  </div>
                </div>

                {/* KPI 2: Count of Customers */}
                <div className="rounded-xl bg-white/[0.04] border border-[#2f4156]/40 p-4 flex flex-col justify-between hover:border-teal/50 transition">
                  <div className="p-2.5 rounded-lg bg-teal/15 border border-teal/30 w-fit text-sky">
                    <Users className="size-5" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight">
                      36
                    </div>
                    <div className="text-xs text-sky/60 mt-1 font-medium">Count of Customers</div>
                  </div>
                </div>

                {/* KPI 3: Avg Distance KM */}
                <div className="rounded-xl bg-white/[0.04] border border-[#2f4156]/40 p-4 flex flex-col justify-between hover:border-teal/50 transition">
                  <div className="p-2.5 rounded-lg bg-teal/15 border border-teal/30 w-fit text-sky">
                    <Compass className="size-5" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight">
                      806.4
                    </div>
                    <div className="text-xs text-sky/60 mt-1 font-medium">Avg Transportation Distance KM</div>
                  </div>
                </div>

                {/* KPI 4: Punctuality Rate */}
                <div className="rounded-xl bg-white/[0.04] border border-[#2f4156]/40 p-4 flex flex-col justify-between hover:border-teal/50 transition">
                  <div className="p-2.5 rounded-lg bg-teal/15 border border-teal/30 w-fit text-sky">
                    <Clock className="size-5" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-extrabold font-mono tracking-tight text-sky">
                      41.1%
                    </div>
                    <div className="text-xs text-sky/60 mt-1 font-medium">Punctuality Rate</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Donut Chart: Shipments Based on Timeliness (3 cols span) */}
            <div className="lg:col-span-3 bg-[#121e30]/80 backdrop-blur-xl rounded-2xl p-5 border border-[#2f4156]/50 shadow-xl flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h3 className="text-xs sm:text-sm font-semibold text-white">Shipments Based on Timeliness</h3>
                <button type="button" title="Help info" className="text-sky/40 hover:text-sky transition">
                  <HelpCircle className="size-3.5" />
                </button>
              </div>

              {/* Donut Chart SVG */}
              <div className="relative py-3 flex items-center justify-center">
                <svg className="size-40 transform -rotate-90" viewBox="0 0 100 100">
                  {/* Outer ring path */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="11" />
                  {/* Delayed Segment (58.86%) - Navy/Slate */}
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#2f4156"
                    strokeWidth="11"
                    strokeDasharray="238"
                    strokeDashoffset="98"
                  />
                  {/* Early Segment (30.21%) - Teal */}
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#567c8d"
                    strokeWidth="11"
                    strokeDasharray="238"
                    strokeDashoffset="168"
                  />
                  {/* On Time Segment (10.93%) - Sky */}
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#c8d9e6"
                    strokeWidth="11"
                    strokeDasharray="238"
                    strokeDashoffset="213"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] text-sky/50 font-mono uppercase tracking-wider">Status</span>
                  <span className="text-sm font-bold text-white">Average</span>
                </div>
              </div>

              {/* Donut Legend */}
              <div className="grid grid-cols-3 gap-1 text-center border-t border-[#2f4156]/40 pt-3 text-[11px]">
                <div>
                  <span className="block text-sky font-bold">10.93%</span>
                  <span className="text-sky/60 text-[10px]">On Time</span>
                </div>
                <div>
                  <span className="block text-teal font-bold">30.21%</span>
                  <span className="text-sky/60 text-[10px]">Early</span>
                </div>
                <div>
                  <span className="block text-slate-300 font-bold">58.86%</span>
                  <span className="text-sky/60 text-[10px]">Delayed</span>
                </div>
              </div>
            </div>

            {/* Stem Chart: Month Trend (5 cols span) */}
            <div className="lg:col-span-5 bg-[#121e30]/80 backdrop-blur-xl rounded-2xl p-5 border border-[#2f4156]/50 shadow-xl flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h3 className="text-xs sm:text-sm font-semibold text-white">Month Trend</h3>

                <div className="flex items-center gap-3">
                  {/* Granularity Toggle M | D | H */}
                  <div className="flex items-center rounded-lg bg-white/5 border border-sky/20 p-0.5 text-xs font-mono">
                    {(['M', 'D', 'H'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setTimeGranularity(mode)}
                        className={`px-2.5 py-0.5 rounded-md transition ${
                          timeGranularity === mode
                            ? 'bg-teal text-white font-bold'
                            : 'text-sky/60 hover:text-white'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>

                  <button type="button" title="Help info" className="text-sky/40 hover:text-sky transition">
                    <HelpCircle className="size-3.5" />
                  </button>
                </div>
              </div>

              {/* Stem Graph SVG with Log lines */}
              <div className="relative h-44 my-2 flex items-end justify-between gap-1 px-2 border-b border-[#2f4156]/50">
                {/* Logarithmic lines */}
                <div className="absolute inset-x-0 top-3 border-b border-white/5 text-[9px] font-mono text-sky/40 pl-1">
                  1K -
                </div>
                <div className="absolute inset-x-0 top-14 border-b border-white/5 text-[9px] font-mono text-sky/40 pl-1">
                  100 -
                </div>
                <div className="absolute inset-x-0 top-28 border-b border-white/5 text-[9px] font-mono text-sky/40 pl-1">
                  10 -
                </div>

                {monthTrendData.map((item, idx) => {
                  const heightPct = Math.max(8, Math.min(95, (item.val / 940) * 100))
                  const isHigh = item.val > 500

                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group relative">
                      {/* Tooltip */}
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-[#09101c] border border-teal/50 text-sky text-[10px] font-mono px-2 py-0.5 rounded shadow-lg z-30 pointer-events-none whitespace-nowrap">
                        {item.month} '{item.year}: {item.val}
                      </div>

                      {/* Stem Dot */}
                      <div
                        className={`size-2 rounded-full transition-transform group-hover:scale-150 ${
                          isHigh ? 'bg-sky shadow-[0_0_10px_#c8d9e6]' : 'bg-teal'
                        }`}
                      />

                      {/* Vertical Line */}
                      <div
                        className={`w-[2px] transition-all ${
                          isHigh ? 'bg-gradient-to-t from-teal to-sky' : 'bg-teal/60'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                  )
                })}
              </div>

              {/* Month X-Axis Labels */}
              <div className="flex justify-between text-[9px] font-mono text-sky/50 px-1 pt-1">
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
            <div className="lg:col-span-7 bg-[#121e30]/80 backdrop-blur-xl rounded-2xl p-5 border border-[#2f4156]/50 shadow-xl space-y-5">
              {/* Slider Control Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2f4156]/40 pb-4">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded bg-white/10 font-mono text-sm font-bold text-white border border-sky/20">
                    {topN}
                  </span>
                  <input
                    type="range"
                    min="3"
                    max="9"
                    value={topN}
                    onChange={(e) => setTopN(Number(e.target.value))}
                    className="accent-teal cursor-pointer w-36 sm:w-48"
                  />
                </div>
                <div className="text-sm font-bold tracking-wider text-sky uppercase flex items-center gap-2">
                  <Sliders className="size-4 text-teal" />
                  Top N
                </div>
              </div>

              {/* 2 Parallel Horizontal Bar Charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Material Shipments Chart */}
                <div>
                  <div className="flex items-center justify-between mb-3 text-xs font-semibold text-white">
                    <span>Material Shipments</span>
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-sky/60">
                      <span className="hover:text-white cursor-pointer">↩ Back</span>
                      <span className="hover:text-white cursor-pointer">🔍 Zoom-out</span>
                      <span className="hover:text-white cursor-pointer border border-sky/30 px-1 rounded">Lin</span>
                      <HelpCircle className="size-3 cursor-pointer" />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {visibleMaterials.map((mat) => (
                      <div key={mat.name} className="space-y-1">
                        <div className="flex justify-between text-[11px] text-sky/70">
                          <span className="truncate max-w-[130px]">{mat.name}</span>
                          <span className="font-mono text-white font-medium">{mat.val}</span>
                        </div>
                        <div className="h-3.5 w-full bg-white/[0.05] rounded overflow-hidden p-0.5">
                          <div
                            className="h-full rounded bg-gradient-to-r from-[#2f4156] via-[#567c8d] to-[#c8d9e6] transition-all duration-500"
                            style={{ width: `${(mat.val / 980) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shipments by Supplier Name Chart */}
                <div>
                  <div className="flex items-center justify-between mb-3 text-xs font-semibold text-white">
                    <span>Shipments by Supplier Name</span>
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-sky/60">
                      <span className="hover:text-white cursor-pointer">↩ Back</span>
                      <span className="hover:text-white cursor-pointer">🔍 Zoom-out</span>
                      <span className="hover:text-white cursor-pointer border border-sky/30 px-1 rounded">Lin</span>
                      <HelpCircle className="size-3 cursor-pointer" />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {visibleSuppliers.map((sup) => (
                      <div key={sup.name} className="space-y-1">
                        <div className="flex justify-between text-[11px] text-sky/70">
                          <span className="truncate max-w-[140px]">{sup.name}</span>
                          <span className="font-mono text-white font-medium">{sup.val}</span>
                        </div>
                        <div className="h-3.5 w-full bg-white/[0.05] rounded overflow-hidden p-0.5">
                          <div
                            className="h-full rounded bg-gradient-to-r from-[#2f4156] via-[#567c8d] to-[#c8d9e6] transition-all duration-500"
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
            <div className="lg:col-span-5 bg-[#121e30]/80 backdrop-blur-xl rounded-2xl p-5 border border-[#2f4156]/50 shadow-xl flex flex-col justify-between relative overflow-hidden min-h-[360px]">
              <div className="flex items-center justify-between mb-2 z-10">
                <h3 className="text-xs sm:text-sm font-semibold text-white">Shipments Distribution</h3>
                <button type="button" title="Help info" className="text-sky/40 hover:text-sky transition">
                  <HelpCircle className="size-3.5" />
                </button>
              </div>

              {/* Geographic India Map Visual with Pin Badges */}
              <div className="relative flex-1 flex items-center justify-center my-2">
                <svg className="w-full h-64 text-[#2f4156] opacity-70" viewBox="0 0 500 450" fill="currentColor">
                  {/* Regional Geographic Polygons */}
                  <path d="M 180,40 L 250,50 L 290,100 L 270,160 L 220,180 L 160,130 Z" opacity="0.5" />
                  <path d="M 270,160 L 380,180 L 420,240 L 360,290 L 300,240 L 260,210 Z" opacity="0.6" />
                  <path d="M 140,160 L 240,195 L 260,300 L 190,360 L 120,280 Z" opacity="0.7" />
                  <path d="M 220,300 L 310,300 L 290,420 L 210,410 Z" opacity="0.8" />
                </svg>

                {/* Regional Data Badges */}
                <div className="absolute top-5 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-sky text-navy px-2.5 py-1 rounded-full text-xs font-bold shadow-[0_0_15px_rgba(200,217,230,0.5)]">
                  <span>634</span>
                </div>

                <div className="absolute top-16 left-1/4 flex items-center gap-1 bg-teal text-white px-2.5 py-1 rounded-full text-xs font-bold shadow-md">
                  <span>335</span>
                </div>

                <div className="absolute top-16 right-1/3 flex items-center gap-1 bg-sky/90 text-navy px-2.5 py-1 rounded-full text-xs font-bold shadow-md">
                  <span>68</span>
                </div>

                <div className="absolute top-24 right-10 flex items-center gap-1 bg-teal text-white px-2.5 py-1 rounded-full text-xs font-bold shadow-md">
                  <span>248</span>
                </div>

                <div className="absolute top-40 right-1/4 flex items-center gap-1 bg-sky text-navy px-2.5 py-1 rounded-full text-xs font-bold shadow-md">
                  <span>114</span>
                </div>

                <div className="absolute top-44 left-1/3 flex items-center gap-1 bg-teal text-white px-2.5 py-1 rounded-full text-xs font-bold shadow-md">
                  <span>279</span>
                </div>

                <div className="absolute bottom-24 left-1/2 flex items-center gap-1 bg-sky/90 text-navy px-2.5 py-1 rounded-full text-xs font-bold shadow-md">
                  <span>170</span>
                </div>

                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-teal text-white px-3 py-1.5 rounded-full text-sm font-extrabold shadow-[0_0_20px_rgba(86,124,141,0.6)]">
                  <MapPin className="size-3.5" />
                  <span>1589</span>
                </div>
              </div>

              {/* Bottom Left Map Action Controls */}
              <div className="flex items-center gap-2 z-10">
                <button
                  type="button"
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sky transition"
                  title="Feedback"
                >
                  <ThumbsDown className="size-3.5" />
                </button>
                <button
                  type="button"
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sky transition"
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
