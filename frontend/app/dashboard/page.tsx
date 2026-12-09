'use client'

import { useEffect, useRef, useState } from 'react'
import { ApiError, getDashboardData } from '@/lib/api'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ThemeToggle } from '@/components/theme-toggle'
import { useAuth } from '@/components/auth-provider'
import {
  ArrowLeft,
  BarChart3,
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Download,
  FileCheck,
  FileText,
  Filter,
  Globe,
  HelpCircle,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Target,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from 'lucide-react'

export default function FullDashboardPage() {
  const router = useRouter()
  const { user, openAuthModal, logout } = useAuth()

  // Navigation & Control States
  const [activeNav, setActiveNav] = useState('Dashboard')
  const [salesTimeframe, setSalesTimeframe] = useState('This Week')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [attachedFile, setAttachedFile] = useState<File | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const searchFileInputRef = useRef<HTMLInputElement>(null)

  // Redirect to Assistant Page with query state
  const handleAiSearch = (queryText?: string) => {
    const q = (queryText ?? searchQuery).trim()
    if (!q && !attachedFile) return

    setIsSearching(true)

    // Simulate thinking state before redirecting to assistant
    setTimeout(() => {
      const params = new URLSearchParams()
      if (q) params.set('q', q)
      if (attachedFile) params.set('fileName', attachedFile.name)

      router.push(`/assistant?${params.toString()}`)
    }, 900)
  }

  // Functional Export Report CSV Generator
  const handleExportReport = () => {
    setIsExporting(true)
    setTimeout(() => {
      const timestamp = new Date().toLocaleString()
      const userName = user ? `${user.firstName} ${user.lastName}` : 'Guest User'
      const userEmail = user ? user.email : 'N/A'

      const reportRows = [
        ['SalesPro AI Analytics — Exported Report'],
        ['Generated At', `"${timestamp}"`],
        ['User Name', `"${userName}"`],
        ['User Email', `"${userEmail}"`],
        ['Active View', `"${activeNav}"`],
        [''],
        ['Metric Category', 'Value / Status'],
        ['Total Sales', `"${kpis.totalSales ? kpis.totalSales.value : 'No backend data'}"`],
        ['Orders Count', `"${kpis.orders ? kpis.orders.value : 'No backend data'}"`],
        ['New Customers', `"${kpis.customers ? kpis.customers.value : 'No backend data'}"`],
        ['Avg Order Value', `"${kpis.avgOrderValue ? kpis.avgOrderValue.value : 'No backend data'}"`],
        ['Conversion Rate', `"${kpis.conversionRate ? kpis.conversionRate.value : 'No backend data'}"`],
      ]

      const csvString = reportRows.map((e) => e.join(',')).join('\n')
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.setAttribute('href', url)
      link.setAttribute('download', `SalesPro_${activeNav}_Report_${new Date().toISOString().slice(0, 10)}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      setIsExporting(false)
    }, 600)
  }

  const [dashboardData, setDashboardData] = useState<Awaited<ReturnType<typeof getDashboardData>> | null>(null)
  const [dashboardLoading, setDashboardLoading] = useState(false)
  const [dashboardError, setDashboardError] = useState<string | null>(null)
  const uploadedFilename = dashboardData?.dashboard.filename

  useEffect(() => {
  const fileId = sessionStorage.getItem("dashboard_file_id")

  if (!fileId) return

  let isMounted = true

  const loadDashboard = async () => {
    setDashboardLoading(true)
    setDashboardError(null)

    try {
      const response = await getDashboardData(fileId)

      if (isMounted) {
  setDashboardData(response)
  setSalesOverviewData(response.dashboard.sales_overview ?? [])
  setTopProducts(
  (response.dashboard.top_products ?? []).map((item: {
    id: string
    name: string
    code: string
    product_line: string
    sales: number
    quantity: number
  }) => ({
    id: item.id,
    name: item.name,
    code: item.code,
    product_line: item.product_line,
    sales: item.sales,
    quantity: item.quantity,
  }))
)

setAllProducts(
  (response.dashboard.all_products ?? []).map((item: {
    id: string
    name: string
    code: string
    product_line: string
    sales: number
    quantity: number
  }) => ({
    id: item.id,
    name: item.name,
    code: item.code,
    product_line: item.product_line,
    sales: item.sales,
    quantity: item.quantity,
  }))
)


setRecentOrders(
  (response.dashboard.recent_orders ?? []).map((item: {
    id: string
    customer: string
    date: string
    amount: number
    status: string
  }) => ({
    id: item.id,
    customer: item.customer,
    date: item.date,
    amount: item.amount.toFixed(2),
    status: item.status,
  }))
)

setAllOrders(
  (response.dashboard.all_orders ?? []).map((item: {
    id: string
    customer: string
    date: string
    amount: number
    status: string
  }) => ({
    id: item.id,
    customer: item.customer,
    date: item.date,
    amount: item.amount.toFixed(2),
    status: item.status,
  }))
)
  setSalesByRegion(
  (response.dashboard.sales_by_region ?? []).map((item: {
    region: string
    amount: number
  }) => ({
    region: item.region,
    amount: item.amount.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    }),
    growth: "",
    up: true,
  }))
)

  const backendKpis = response.dashboard.kpis as {
    totalSales?: { value: string; change: string; up: boolean } | null
    orders?: { value: string; change: string; up: boolean } | null
    customers?: { value: string; change: string; up: boolean } | null
    avgOrderValue?: { value: string; change: string; up: boolean } | null
    conversionRate?: { value: string; change: string; up: boolean } | null
  }

  setKpis({
    totalSales: backendKpis.totalSales ?? null,
    orders: backendKpis.orders ?? null,
    customers: backendKpis.customers ?? null,
    avgOrderValue: backendKpis.avgOrderValue ?? null,
    conversionRate: backendKpis.conversionRate ?? null,
  })
}
    } catch (error) {
      if (isMounted) {
        setDashboardError(
          error instanceof Error
            ? error.message
            : "Failed to load dashboard data."
        )
      }
    } finally {
      if (isMounted) {
        setDashboardLoading(false)
      }
    }
  }

  loadDashboard()

  return () => {
    isMounted = false
  }
}, [])

  // Backend Ready Empty Data States
  const [kpis, setKpis] = useState<{
    totalSales: { value: string; change: string; up: boolean } | null
    orders: { value: string; change: string; up: boolean } | null
    customers: { value: string; change: string; up: boolean } | null
    avgOrderValue: { value: string; change: string; up: boolean } | null
    conversionRate: { value: string; change: string; up: boolean } | null
  }>({
    totalSales: null,
    orders: null,
    customers: null,
    avgOrderValue: null,
    conversionRate: null,
  })

  const [salesOverviewData, setSalesOverviewData] = useState<
    Array<{ label: string; value: number }>
  >([])
  const [salesByChannel] = useState<Array<{ channel: string; amount: string; pct: string; color: string }>>([])
  const [salesByRegion, setSalesByRegion] = useState<
  Array<{ region: string; amount: string; growth: string; up: boolean }>
  >([])
  const [topProducts, setTopProducts] = useState<Array<{
  id: string
  name: string
  code: string
  product_line: string
  sales: number
  quantity: number
  }>>([])

  const [allProducts, setAllProducts] = useState<Array<{
  id: string
  name: string
  code: string
  product_line: string
  sales: number
  quantity: number
  }>>([])

  const [recentOrders, setRecentOrders] = useState<Array<{
  id: string;
  customer: string;
  date: string;
  amount: string;
  status: string;
  }>>([])

  const [allOrders, setAllOrders] = useState<Array<{
  id: string;
  customer: string;
  date: string;
  amount: string;
  status: string;
  }>>([]);

  const [orderSort, setOrderSort] = useState<'date' | 'amount'>('date');
  const [orderSearch, setOrderSearch] = useState('');
  const [productSort, setProductSort] = useState<'sales' | 'quantity'>('sales');
  const sortedProducts = [...allProducts].sort((a, b) => {
  if (productSort === 'quantity') {
    return b.quantity - a.quantity;
  }

  return b.sales - a.sales;
  });
  const sortedOrders = [...allOrders].sort((a, b) => {
  if (orderSort === 'amount') {
    return Number(b.amount) - Number(a.amount);
  }

  const dateA = new Date(a.date).getTime();
  const dateB = new Date(b.date).getTime();

  return dateB - dateA;
  });

  const filteredOrders = sortedOrders.filter((order) => {
  const search = orderSearch.trim().toLowerCase();

  const normalizeStatus = (value: string) =>
    value.toLowerCase().replace(/[\s_-]+/g, '');

  const normalizedSearch = normalizeStatus(search);
  const normalizedStatus = normalizeStatus(order.status);

  const statusMatches =
    normalizedStatus.includes(normalizedSearch) ||
    (normalizedSearch === 'cancelld' &&
      normalizedStatus.includes('cancelled'));

  return (
    order.id.toLowerCase().includes(search) ||
    order.customer.toLowerCase().includes(search) ||
    order.date.toLowerCase().includes(search) ||
    order.amount.toLowerCase().includes(search) ||
    statusMatches
  );
});
  const [salesTarget] = useState<{ percentage: number; current: string; target: string; timeframe: string; remaining: string; daysLeft: number } | null>(null)

  const sidebarNavItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Overview', icon: BarChart3 },
    { name: 'Sales', icon: TrendingUp },
    { name: 'Leads', icon: UserCheck },
    { name: 'Customers', icon: Users },
    { name: 'Products', icon: Package },
    { name: 'Reports', icon: FileText },
    { name: 'Orders', icon: ShoppingBag },
    { name: 'Settings', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-[#fdf7d3] text-[#071a3d] dark:bg-black dark:text-[#ddd3d2] font-sans flex flex-col md:flex-row overflow-x-hidden selection:bg-[#ffee8c] selection:text-[#071a3d] transition-colors duration-300">
      
      {/* ========================================== */}
      {/* DESKTOP COLLAPSIBLE SIDEBAR                */}
      {/* ========================================== */}
      <aside className={`hidden md:flex ${sidebarCollapsed ? 'w-20' : 'w-64'} border-r border-[#071a3d]/15 bg-white/95 dark:bg-[#121c2b] dark:border-[#c78c06]/30 flex-col justify-between shrink-0 p-3.5 sticky top-0 h-screen z-40 shadow-lg transition-all duration-300`}>
        <div className="space-y-5">
          {/* Logo & Toggle Hide Button */}
          <div className="flex items-center justify-between border-b border-[#071a3d]/10 dark:border-[#c78c06]/20 pb-3">
            {!sidebarCollapsed ? (
              <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
                <span className="relative grid size-9 place-items-center rounded-xl bg-[#071a3d] text-[#ffee8c] dark:bg-[#c78c06] dark:text-black font-bold shadow-md shrink-0">
                  <BarChart3 className="size-5" />
                </span>
                <div>
                  <span className="block font-bold text-base leading-none text-[#071a3d] dark:text-white">SalesPro</span>
                  <span className="text-[9px] font-mono text-[#071a3d]/60 dark:text-[#c78c06] uppercase tracking-wider font-semibold">AI Assistant</span>
                </div>
              </Link>
            ) : null}

            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className={`p-1.5 rounded-lg border border-[#071a3d]/15 text-[#071a3d] dark:border-[#c78c06]/30 dark:text-[#ddd3d2] hover:bg-[#ffee8c]/60 dark:hover:bg-[#22333b] transition ${
                sidebarCollapsed ? 'mx-auto' : ''
              }`}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {sidebarNavItems.map((item) => {
              const Icon = item.icon
              const isActive = activeNav === item.name
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setActiveNav(item.name)}
                  title={sidebarCollapsed ? item.name : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    sidebarCollapsed ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'bg-[#071a3d] text-white shadow-md dark:bg-[#c78c06] dark:text-black font-bold'
                      : 'text-[#071a3d]/70 hover:bg-[#ffee8c]/60 hover:text-[#071a3d] dark:text-[#ddd3d2]/70 dark:hover:bg-[#22333b] dark:hover:text-white'
                  }`}
                >
                  <Icon className={`size-4 shrink-0 ${isActive ? 'text-[#ffee8c] dark:text-black' : 'text-[#071a3d]/60 dark:text-[#ddd3d2]/60'}`} />
                  {!sidebarCollapsed && <span className="truncate">{item.name}</span>}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Dynamic User Authentication Profile Section */}
        <div className="border-t border-[#071a3d]/15 dark:border-[#c78c06]/20 pt-3 mt-auto">
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className={`w-full flex items-center justify-between p-2 rounded-xl bg-[#fdf7d3] dark:bg-[#1a2738] border border-[#071a3d]/10 dark:border-[#c78c06]/30 ${
                  sidebarCollapsed ? 'justify-center' : ''
                }`}
              >
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div className="size-8 rounded-full bg-[#071a3d] text-[#ffee8c] dark:bg-[#c78c06] dark:text-black font-bold flex items-center justify-center text-xs shrink-0">
                    {user.firstName ? user.firstName[0].toUpperCase() : 'U'}
                  </div>
                  {!sidebarCollapsed && (
                    <div className="truncate text-left">
                      <p className="text-xs font-bold text-[#071a3d] dark:text-white truncate">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-[10px] text-[#071a3d]/60 dark:text-[#ddd3d2]/60 truncate font-mono">
                        {user.email}
                      </p>
                    </div>
                  )}
                </div>
                {!sidebarCollapsed && <ChevronDown className="size-3.5 text-[#071a3d]/60 dark:text-[#ddd3d2]/60" />}
              </button>

              {/* Sign Out Menu Dropdown */}
              {userMenuOpen && (
                <div className="absolute bottom-full mb-2 left-0 w-full bg-white dark:bg-[#192434] border border-[#071a3d]/20 dark:border-[#c78c06]/40 rounded-xl p-2 shadow-xl z-50">
                  <button
                    type="button"
                    onClick={() => {
                      logout()
                      setUserMenuOpen(false)
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-500/10 dark:text-rose-400 transition"
                  >
                    <LogOut className="size-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className={`space-y-1.5 ${sidebarCollapsed ? 'flex flex-col items-center' : ''}`}>
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="w-full py-2 px-3 rounded-xl bg-[#071a3d] text-white dark:bg-[#c78c06] dark:text-black text-xs font-bold hover:bg-[#ffee8c] hover:text-[#071a3d] dark:hover:bg-[#ffee8c] transition shadow-xs"
              >
                Sign Up
              </button>
              {!sidebarCollapsed && (
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="w-full py-1.5 px-3 rounded-xl border border-[#071a3d]/20 text-[#071a3d] dark:border-[#c78c06]/30 dark:text-[#ddd3d2] text-xs font-semibold hover:bg-[#ffee8c] dark:hover:bg-[#22333b] transition"
                >
                  Sign In
                </button>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* ========================================== */}
      {/* MOBILE TOP HEADER & DRAWER                 */}
      {/* ========================================== */}
      <div className="md:hidden border-b border-[#071a3d]/15 bg-white/95 dark:bg-[#121c2b] dark:border-[#c78c06]/30 px-4 py-3 flex items-center justify-between sticky top-0 z-50 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="p-2 rounded-lg border border-[#071a3d]/20 dark:border-[#c78c06]/40 text-[#071a3d] dark:text-white"
          >
            {mobileSidebarOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          <span className="font-bold text-base text-[#071a3d] dark:text-white">SalesPro</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/"
            className="p-2 rounded-lg border border-[#071a3d]/20 bg-[#ffee8c] text-[#071a3d] dark:border-[#c78c06]/40 dark:bg-[#c78c06] dark:text-black font-semibold text-xs flex items-center gap-1"
          >
            <ArrowLeft className="size-3.5" />
            Home
          </Link>
        </div>
      </div>

      {mobileSidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex">
          <div className="w-64 bg-white dark:bg-[#121c2b] h-full p-4 flex flex-col justify-between shadow-2xl border-r border-[#071a3d]/20 dark:border-[#c78c06]/30">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#071a3d]/10 pb-3 dark:border-[#c78c06]/20">
                <span className="font-bold text-lg text-[#071a3d] dark:text-white">SalesPro</span>
                <button type="button" onClick={() => setMobileSidebarOpen(false)} className="text-[#071a3d] dark:text-white">
                  <X className="size-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {sidebarNavItems.map((item) => {
                  const Icon = item.icon
                  const isActive = activeNav === item.name
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => {
                        setActiveNav(item.name)
                        setMobileSidebarOpen(false)
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                        isActive
                          ? 'bg-[#071a3d] text-white dark:bg-[#c78c06] dark:text-black font-bold'
                          : 'text-[#071a3d]/70 dark:text-[#ddd3d2]/70'
                      }`}
                    >
                      <Icon className="size-4" />
                      <span>{item.name}</span>
                    </button>
                  )
                })}
              </nav>
            </div>

            <div className="border-t border-[#071a3d]/15 dark:border-[#c78c06]/20 pt-3">
              {user ? (
                <div className="space-y-2">
                  <div className="p-2.5 rounded-xl bg-[#fdf7d3] dark:bg-[#1a2738] border border-[#071a3d]/10 dark:border-[#c78c06]/30">
                    <p className="text-xs font-bold text-[#071a3d] dark:text-white">{user.firstName} {user.lastName}</p>
                    <p className="text-[10px] text-[#071a3d]/60 dark:text-[#ddd3d2]/60 truncate font-mono">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logout()
                      setMobileSidebarOpen(false)
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs font-bold text-rose-600 dark:text-rose-400"
                  >
                    <LogOut className="size-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileSidebarOpen(false)
                      openAuthModal('signup')
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#071a3d] text-white dark:bg-[#c78c06] dark:text-black text-xs font-bold"
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileSidebarOpen(false)} />
        </div>
      )}

      {/* ========================================== */}
      {/* MAIN DASHBOARD CONTENT AREA & SUB VIEWS    */}
      {/* ========================================== */}
      <main className="flex-1 p-4 sm:p-6 md:p-8 space-y-6 max-w-[1600px] mx-auto overflow-y-auto">
        
        {/* Top Header Controls Bar */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-[#071a3d]/10 dark:border-[#c78c06]/20">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071a3d] dark:text-white tracking-tight">
              {activeNav === 'Dashboard' ? 'Sales Dashboard' : activeNav}
            </h1>
            <p className="text-xs sm:text-sm text-[#071a3d]/70 dark:text-[#ddd3d2]/70 mt-1 font-medium">
              {user ? `Welcome back, ${user.firstName}! Here's your ${activeNav.toLowerCase()} overview.` : `Welcome! Sign in to connect your analytics data.`}
            </p>
            {uploadedFilename && (
              <p className="text-xs text-green-600 dark:text-green-400 mt-2">
                Uploaded file: {uploadedFilename}
              </p>
          )}

          {dashboardLoading && (
            <p className="text-xs text-blue-600 mt-2">
              Loading dashboard data...
            </p>
          )}

          {dashboardError && (
            <p className="text-xs text-red-600 mt-2">
              {dashboardError}
            </p>
      )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>

            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-[#071a3d]/20 bg-[#fdf7d3] px-3.5 py-2 text-xs font-bold text-[#071a3d] hover:bg-[#ffee8c] dark:border-[#c78c06]/40 dark:bg-[#22333b] dark:text-[#ddd3d2] dark:hover:bg-[#c78c06] dark:hover:text-black transition-all shadow-xs"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back to Home</span>
            </Link>

            <button
              type="button"
              onClick={() => alert('Filter options opening...')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#071a3d]/20 bg-white px-3.5 py-2 text-xs text-[#071a3d] font-semibold hover:bg-[#ffee8c] dark:border-[#c78c06]/30 dark:bg-[#1a2738] dark:text-[#ddd3d2] dark:hover:bg-[#22333b] transition shadow-xs"
            >
              <Filter className="size-3.5 text-[#071a3d] dark:text-[#c78c06]" />
              <span>Filter</span>
            </button>

            <button
              type="button"
              onClick={handleExportReport}
              disabled={isExporting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#071a3d] text-white border border-[#071a3d] px-4 py-2 text-xs font-bold hover:bg-[#ffee8c] hover:text-[#071a3d] dark:bg-[#c78c06] dark:border-[#c78c06] dark:text-black dark:hover:bg-[#ffee8c] transition-all shadow-md disabled:opacity-75"
            >
              {isExporting ? (
                <RefreshCw className="size-3.5 animate-spin" />
              ) : (
                <Download className="size-3.5" />
              )}
              <span>{isExporting ? 'Generating Report...' : 'Export Report'}</span>
            </button>
          </div>
        </header>

        {/* Standalone Full-Width AI Search Bar */}
        <div className="space-y-1.5">
          <div className="relative w-full flex items-center">
            {/* Hidden File Input for Search Bar */}
            <input
              ref={searchFileInputRef}
              type="file"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setAttachedFile(e.target.files[0])
                }
              }}
              className="hidden"
              accept=".xlsx,.xls,.csv,.tsv,.json,.pdf,.docx"
            />

            {/* Left Action Buttons (+ File Attachment & Search Icon) */}
            <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-2 z-10">
              <button
                type="button"
                onClick={() => searchFileInputRef.current?.click()}
                title="Browse file to analyze"
                className="grid size-7 place-items-center rounded-xl bg-[#071a3d]/10 hover:bg-[#071a3d] hover:text-white dark:bg-[#c78c06]/20 text-[#071a3d] dark:text-[#c78c06] dark:hover:bg-[#c78c06] dark:hover:text-black transition-all shadow-xs"
              >
                <Plus className="size-4" />
              </button>
              <Search className="size-4 text-[#071a3d]/60 dark:text-[#c78c06]" />
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleAiSearch()
                }
              }}
              placeholder={attachedFile ? `File: ${attachedFile.name} — Ask anything...` : "Ask AI assistant or search metrics..."}
              className="w-full rounded-2xl border border-[#ffee8c] bg-white/95 dark:bg-[#121c2b] dark:border-[#c78c06]/40 pl-20 pr-36 py-3 text-sm font-semibold text-[#071a3d] dark:text-white placeholder:text-[#071a3d]/40 dark:placeholder:text-[#ddd3d2]/40 focus:border-[#071a3d] dark:focus:border-[#c78c06] focus:outline-none focus:ring-2 focus:ring-[#ffee8c] dark:focus:ring-[#c78c06]/30 transition-all shadow-md"
            />

            {/* Attached File Indicator Chip */}
            {attachedFile && (
              <div className="absolute right-32 top-1/2 -translate-y-1/2 hidden md:flex items-center gap-1.5 rounded-lg bg-[#ffee8c] dark:bg-[#22333b] border border-[#071a3d]/20 dark:border-[#c78c06]/40 px-2.5 py-1 text-[11px] font-bold text-[#071a3d] dark:text-[#ddd3d2]">
                <FileCheck className="size-3.5 text-[#071a3d] dark:text-[#c78c06]" />
                <span className="max-w-[100px] truncate">{attachedFile.name}</span>
                <button
                  type="button"
                  onClick={() => {
                    setAttachedFile(null)
                    if (searchFileInputRef.current) searchFileInputRef.current.value = ''
                  }}
                  className="hover:text-red-500 ml-1"
                >
                  <X className="size-3" />
                </button>
              </div>
            )}

            {/* Right Action AI Search Button */}
            <button
              type="button"
              disabled={isSearching || (!searchQuery.trim() && !attachedFile)}
              onClick={() => handleAiSearch()}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-xl bg-[#071a3d] text-white dark:bg-[#c78c06] dark:text-black px-4 py-2 text-xs font-bold hover:bg-[#ffee8c] hover:text-[#071a3d] dark:hover:bg-[#ffee8c] disabled:opacity-60 transition-all shadow-sm"
            >
              {isSearching ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Thinking...</span>
                </>
              ) : (
                <>
                  <Sparkles className="size-3.5" />
                  <span>AI Search</span>
                </>
              )}
            </button>
          </div>

          {/* One-Line "Try:" Card Rounded like Search Bar */}
          <div className="flex items-center gap-2 overflow-x-auto text-[11px] font-semibold text-[#071a3d]/80 dark:text-[#ddd3d2]/80 px-4 py-2.5 rounded-2xl border border-[#ffee8c] bg-white/95 dark:bg-[#121c2b] dark:border-[#c78c06]/40 shadow-sm whitespace-nowrap">
            <span className="font-bold text-[#071a3d] dark:text-[#c78c06]">Try:</span>
            <button
              type="button"
              onClick={() => handleAiSearch('Show monthly sales performance')}
              className="px-2.5 py-1 rounded-xl bg-[#fdf7d3] dark:bg-[#1a2738] text-[#071a3d] dark:text-[#ddd3d2] hover:bg-[#ffee8c] dark:hover:bg-[#c78c06] dark:hover:text-black transition"
            >
              "Show monthly sales performance"
            </button>
            <button
              type="button"
              onClick={() => handleAiSearch('Compare revenue by region')}
              className="px-2.5 py-1 rounded-xl bg-[#fdf7d3] dark:bg-[#1a2738] text-[#071a3d] dark:text-[#ddd3d2] hover:bg-[#ffee8c] dark:hover:bg-[#c78c06] dark:hover:text-black transition"
            >
              "Compare revenue by region"
            </button>
            <button
              type="button"
              onClick={() => handleAiSearch('Analyze churn rate trends')}
              className="px-2.5 py-1 rounded-xl bg-[#fdf7d3] dark:bg-[#1a2738] text-[#071a3d] dark:text-[#ddd3d2] hover:bg-[#ffee8c] dark:hover:bg-[#c78c06] dark:hover:text-black transition"
            >
              "Analyze churn rate trends"
            </button>
          </div>
        </div>

        {/* ========================================== */}
        {/* CONDITIONAL SUB-PAGE CONTENT RENDER        */}
        {/* ========================================== */}
        {activeNav === 'Dashboard' ? (
          <>
            {/* ROW 1: 5 TOP KPI CARDS */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="rounded-2xl bg-white/90 dark:bg-[#192434] border border-[#ffee8c] dark:border-[#c78c06]/30 p-4 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#071a3d]/70 dark:text-[#ddd3d2]/70">Total Sales</span>
                  <div className="p-2 rounded-xl bg-[#071a3d]/10 text-[#071a3d] dark:bg-[#c78c06]/20 dark:text-[#c78c06]">
                    <BarChart3 className="size-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-2xl font-extrabold text-[#071a3d] dark:text-white font-mono tracking-tight">
                    {kpis.totalSales ? kpis.totalSales.value : '—'}
                  </div>
                  <div className="flex items-center gap-1 mt-1 text-[11px] font-medium text-[#071a3d]/50 dark:text-[#ddd3d2]/50 font-mono">
                    No backend data
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/90 dark:bg-[#192434] border border-[#ffee8c] dark:border-[#c78c06]/30 p-4 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#071a3d]/70 dark:text-[#ddd3d2]/70">Orders</span>
                  <div className="p-2 rounded-xl bg-[#071a3d]/10 text-[#071a3d] dark:bg-[#c78c06]/20 dark:text-[#c78c06]">
                    <ShoppingBag className="size-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-2xl font-extrabold text-[#071a3d] dark:text-white font-mono tracking-tight">
                    {kpis.orders ? kpis.orders.value : '—'}
                  </div>
                  <div className="flex items-center gap-1 mt-1 text-[11px] font-medium text-[#071a3d]/50 dark:text-[#ddd3d2]/50 font-mono">
                    No backend data
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/90 dark:bg-[#192434] border border-[#ffee8c] dark:border-[#c78c06]/30 p-4 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#071a3d]/70 dark:text-[#ddd3d2]/70">New Customers</span>
                  <div className="p-2 rounded-xl bg-[#071a3d]/10 text-[#071a3d] dark:bg-[#c78c06]/20 dark:text-[#c78c06]">
                    <Users className="size-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-2xl font-extrabold text-[#071a3d] dark:text-white font-mono tracking-tight">
                    {kpis.customers ? kpis.customers.value : '—'}
                  </div>
                  <div className="flex items-center gap-1 mt-1 text-[11px] font-medium text-[#071a3d]/50 dark:text-[#ddd3d2]/50 font-mono">
                    No backend data
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/90 dark:bg-[#192434] border border-[#ffee8c] dark:border-[#c78c06]/30 p-4 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#071a3d]/70 dark:text-[#ddd3d2]/70">Avg. Order Value</span>
                  <div className="p-2 rounded-xl bg-[#071a3d]/10 text-[#071a3d] dark:bg-[#c78c06]/20 dark:text-[#c78c06]">
                    <DollarSign className="size-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-2xl font-extrabold text-[#071a3d] dark:text-white font-mono tracking-tight">
                    {kpis.avgOrderValue ? kpis.avgOrderValue.value : '—'}
                  </div>
                  <div className="flex items-center gap-1 mt-1 text-[11px] font-medium text-[#071a3d]/50 dark:text-[#ddd3d2]/50 font-mono">
                    No backend data
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/90 dark:bg-[#192434] border border-[#ffee8c] dark:border-[#c78c06]/30 p-4 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#071a3d]/70 dark:text-[#ddd3d2]/70">Conversion Rate</span>
                  <div className="p-2 rounded-xl bg-[#071a3d]/10 text-[#071a3d] dark:bg-[#c78c06]/20 dark:text-[#c78c06]">
                    <Target className="size-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-2xl font-extrabold text-[#071a3d] dark:text-[#c78c06] font-mono tracking-tight">
                    {kpis.conversionRate ? kpis.conversionRate.value : '—'}
                  </div>
                  <div className="flex items-center gap-1 mt-1 text-[11px] font-medium text-[#071a3d]/50 dark:text-[#ddd3d2]/50 font-mono">
                    No backend data
                  </div>
                </div>
              </div>
            </section>

            {/* ROW 2: 3 DATA VISUALIZATIONS */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 bg-white/90 dark:bg-[#192434] rounded-2xl p-5 border border-[#ffee8c] dark:border-[#c78c06]/30 shadow-md flex flex-col justify-between min-h-[250px]">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#071a3d] dark:text-white">Sales Overview</h3>
                    <p className="text-[11px] text-[#071a3d]/60 dark:text-[#ddd3d2]/60 font-medium">Revenue trend over time</p>
                  </div>
                  <select
                    value={salesTimeframe}
                    onChange={(e) => setSalesTimeframe(e.target.value)}
                    className="bg-[#fdf7d3] dark:bg-[#121c2b] border border-[#071a3d]/20 dark:border-[#c78c06]/30 text-[#071a3d] dark:text-[#ddd3d2] text-xs font-semibold rounded-lg px-2.5 py-1 outline-none"
                  >
                    <option value="This Week">This Week</option>
                    <option value="This Month">This Month</option>
                    <option value="This Year">This Year</option>
                  </select>
                </div>
                <div className="relative flex-1 border border-[#071a3d]/10 dark:border-[#c78c06]/30 rounded-xl p-3 bg-[#fdf7d3]/40 dark:bg-[#121c2b]/50 min-h-[140px] flex flex-col justify-center">

                  {salesOverviewData.length > 0 ? (
                    (() => {
                      const now = new Date(
  Math.max(...salesOverviewData.map(item => new Date(item.label).getTime()))
)

                      const chartData = salesOverviewData.filter((item) => {
                      const itemDate = new Date(item.label)

                      if (Number.isNaN(itemDate.getTime())) return false

                      if (salesTimeframe === 'This Week') {
                        const startOfWeek = new Date(now)
                        startOfWeek.setDate(now.getDate() - now.getDay())
                        startOfWeek.setHours(0, 0, 0, 0)

                        return itemDate >= startOfWeek && itemDate <= now
                  }

                  if (salesTimeframe === 'This Month') {
                    return (
                      itemDate.getMonth() === now.getMonth() &&
                      itemDate.getFullYear() === now.getFullYear()
                    ) 
                  } 

                  if (salesTimeframe === 'This Year') {
                    return itemDate.getFullYear() === now.getFullYear()
                  }   

                  return true
                })
                    if (chartData.length === 0) {
  return (
    <div className="text-center py-8">
      <p className="text-xs font-bold text-[#071a3d] dark:text-white">
        No Sales Data Available
      </p>
      <p className="text-[11px] text-gray-500 mt-1">
        No records found for {salesTimeframe.toLowerCase()}.
      </p>
    </div>
  )
}
                      const values = chartData.map(item => item.value)
                      const minValue = Math.min(...values)
                      const maxValue = Math.max(...values)
                      const range = maxValue - minValue || 1

                      const points = chartData.map((item, index) => {
                      const x = chartData.length === 1
                      ? 300
                      : (index / (chartData.length - 1)) * 560 + 20

                      const y = 145 - ((item.value - minValue) / range) * 120

                      return `${x},${y}`
                    }).join(' ')

                  return (
                  <>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] text-[#071a3d]/60 dark:text-[#ddd3d2]/60">
                    Last 30 records
                  </span>
                  <span className="text-xs font-bold text-[#071a3d] dark:text-white">
                    ₹{maxValue.toLocaleString('en-IN')}
                  </span>
                </div>

                <svg
                  viewBox="0 0 600 170"
                  className="w-full h-32 overflow-visible"
                  preserveAspectRatio="none"
                >
                <polyline
                  points={points}
                  fill="none"
                  stroke="#c78c06"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {chartData.map((item, index) => {
                  const x = chartData.length === 1
                  ? 300
                  : (index / (chartData.length - 1)) * 560 + 20

                  const y = 145 - ((item.value - minValue) / range) * 120

                return (
                  <circle
                    key={`${item.label}-${index}`}
                    cx={x}
                    cy={y}
                    r="3"
                    fill="#c78c06"
                  />
                )
              })}
            </svg>

              <div className="flex justify-between text-[9px] text-[#071a3d]/60 dark:text-[#ddd3d2]/60 mt-1">
                <span>{chartData[0].label}</span>
                <span>{chartData[chartData.length - 1].label}</span>
              </div>
            </>
          )
        })()
      ) : (
        <div className="text-center">
          <p className="text-xs font-bold text-[#071a3d] dark:text-[#ddd3d2]">
            No Sales Data Available
          </p>
          <p className="text-[11px] text-[#071a3d]/60 dark:text-[#ddd3d2]/60 mt-1">
            Upload a sales file to view your revenue trend.
          </p>
        </div>
      )}

    
                  
                </div>
              </div>

              <div className="lg:col-span-3 bg-white/90 dark:bg-[#192434] rounded-2xl p-5 border border-[#ffee8c] dark:border-[#c78c06]/30 shadow-md flex flex-col justify-between min-h-[250px]">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold text-[#071a3d] dark:text-white">Sales by Channel</h3>
                  <HelpCircle className="size-3.5 text-[#071a3d]/40 dark:text-[#ddd3d2]/40 cursor-pointer" />
                </div>
                <div className="relative py-1 flex items-center justify-center">
                  <svg className="size-28 transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(7,26,61,0.08)" strokeWidth="11" />
                    <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" className="text-[#071a3d]/20 dark:text-[#c78c06]/30" strokeWidth="11" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] text-[#071a3d]/50 dark:text-[#ddd3d2]/50 font-mono uppercase">Total</span>
                    <span className="text-sm font-bold text-[#071a3d] dark:text-white">—</span>
                  </div>
                </div>
                <p className="text-[11px] text-center text-[#071a3d]/50 dark:text-[#ddd3d2]/50 font-mono border-t border-[#071a3d]/10 dark:border-[#c78c06]/20 pt-2">
                  No channel records found
                </p>
              </div>

              <div className="lg:col-span-4 bg-white/90 dark:bg-[#192434] rounded-2xl p-5 border border-[#ffee8c] dark:border-[#c78c06]/30 shadow-md flex flex-col justify-between min-h-[250px]">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold text-[#071a3d] dark:text-white">Sales by Region</h3>
                  <Globe className="size-4 text-[#071a3d]/60 dark:text-[#c78c06]" />
                </div>
                <div className="relative flex-1 flex flex-col justify-center gap-3 my-1 bg-[#fdf7d3]/40 dark:bg-[#121c2b]/40 rounded-xl p-3 border border-[#071a3d]/10 dark:border-[#c78c06]/20">
  {salesByRegion.length > 0 ? (
    salesByRegion.map((item) => (
      <div key={item.region} className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#071a3d] dark:text-white">
            {item.region}
          </span>
          <span className="font-mono text-[#071a3d]/70 dark:text-[#ddd3d2]/70">
            ₹{item.amount}
          </span>
        </div>

        <div className="h-2 w-full rounded-full bg-[#071a3d]/10 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#c78c06] transition-all duration-500"
            style={{
              width: `${
                (Number(item.amount.replace(/,/g, "")) /
                  Math.max(
                    ...salesByRegion.map((region) =>
                      Number(region.amount.replace(/,/g, ""))
                    )
                  )) *
                100
              }%`,
            }}
          />
        </div>
      </div>
    ))
  ) : (
    <span className="text-xs font-semibold text-[#071a3d]/50 dark:text-[#ddd3d2]/50 font-mono text-center">
      No Regional Data Stream
    </span>
  )}
</div>
                <p className="text-[11px] text-center text-[#071a3d]/50 dark:text-[#ddd3d2]/50 font-mono border-t border-[#071a3d]/10 dark:border-[#c78c06]/20 pt-2">
                  Waiting for regional metrics...
                </p>
              </div>
            </section>

            {/* ROW 3: 3 CONTENT PANELS */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-4 bg-white/90 dark:bg-[#192434] rounded-2xl p-5 border border-[#ffee8c] dark:border-[#c78c06]/30 shadow-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-[#071a3d] dark:text-white">Top Products</h3>
                    <Package className="size-4 text-[#071a3d]/60 dark:text-[#c78c06]" />
                  </div>
                  <div className="grid grid-cols-12 text-[11px] font-bold text-[#071a3d]/60 dark:text-[#ddd3d2]/60 border-b border-[#071a3d]/10 dark:border-[#c78c06]/20 pb-2 mb-2">
                    <span className="col-span-6">Product</span>
                    <span className="col-span-3 text-right">Sales</span>
                    <span className="col-span-3 text-right">Qty</span>
                  </div>
                  {topProducts.length > 0 ? (
  <div className="space-y-3">
    {topProducts.map((product) => (
      <div
        key={product.id}
        className="grid grid-cols-12 items-center gap-1"
      >
        <div className="col-span-6 min-w-0">
          <p className="text-xs font-bold text-[#071a3d] dark:text-white truncate">
            {product.code}
          </p>
          <p className="text-[10px] text-[#071a3d]/50 dark:text-[#ddd3d2]/50 truncate">
            {product.product_line}
          </p>
        </div>

        <span className="col-span-3 text-right text-[11px] font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
          ₹{product.sales.toLocaleString("en-IN", {
            maximumFractionDigits: 2,
          })}
        </span>

        <span className="col-span-3 text-right text-[11px] font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
          {product.quantity.toLocaleString("en-IN")}
        </span>
      </div>
    ))}
  </div>
) : (
  <div className="py-6 text-center">
    <p className="text-xs font-semibold text-[#071a3d]/50 dark:text-[#ddd3d2]/50 font-mono">
      No products available
    </p>
    <p className="text-[10px] text-[#071a3d]/40 dark:text-[#ddd3d2]/40 mt-1">
      Upload a file to view top products
    </p>
  </div>
)}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNav('Products')}
                  className="mt-4 w-full py-2.5 rounded-xl border border-[#071a3d]/20 bg-[#fdf7d3] dark:bg-[#121c2b] dark:border-[#c78c06]/30 text-xs font-bold text-[#071a3d] dark:text-[#ddd3d2] hover:bg-[#ffee8c] dark:hover:bg-[#c78c06] dark:hover:text-black transition"
                >
                  View All Products
                </button>
              </div>

              <div className="lg:col-span-5 bg-white/90 dark:bg-[#192434] rounded-2xl p-5 border border-[#ffee8c] dark:border-[#c78c06]/30 shadow-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-[#071a3d] dark:text-white">Recent Orders</h3>
                    <ShoppingBag className="size-4 text-[#071a3d]/60 dark:text-[#c78c06]" />
                  </div>
                  <div className="grid grid-cols-12 text-[11px] font-bold text-[#071a3d]/60 dark:text-[#ddd3d2]/60 border-b border-[#071a3d]/10 dark:border-[#c78c06]/20 pb-2 mb-2">
                    <span className="col-span-3">Order ID</span>
                    <span className="col-span-3">Customer</span>
                    <span className="col-span-2">Date</span>
                    <span className="col-span-2 text-right">Amount</span>
                    <span className="col-span-2 text-right">Status</span>
                  </div>
                  
<div className="space-y-3">
  {recentOrders.length > 0 ? (
    recentOrders.map((order) => (
      <div
        key={order.id}
        className="grid grid-cols-12 items-center text-[11px] text-[#071a3d] dark:text-white border-b border-[#071a3d]/10 dark:border-[#c78c06]/10 pb-3"
      >
        <span className="col-span-3 font-semibold truncate">
          {order.id}
        </span>

        <span className="col-span-3 truncate">
          {order.customer}
        </span>

        <span className="col-span-2 truncate">
          {order.date ? order.date.slice(0, 10) : "—"}
        </span>

        <span className="col-span-2 text-right font-semibold">
          ₹{order.amount}
        </span>

        <span className="col-span-2 text-right truncate">
          {order.status}
        </span>
      </div>
    ))
  ) : (
    <div className="py-6 text-center">
      <p className="text-xs font-semibold text-[#071a3d]/50 dark:text-[#ddd3d2]/50 font-mono">
        No recent orders recorded
      </p>
      <p className="text-[10px] text-[#071a3d]/40 dark:text-[#ddd3d2]/40 mt-1">
        No order data available
      </p>
    </div>
  )}
</div>

                </div>
                <button
                  type="button"
                  onClick={() => setActiveNav('Orders')}
                  className="mt-4 w-full py-2.5 rounded-xl border border-[#071a3d]/20 bg-[#fdf7d3] dark:bg-[#121c2b] dark:border-[#c78c06]/30 text-xs font-bold text-[#071a3d] dark:text-[#ddd3d2] hover:bg-[#ffee8c] dark:hover:bg-[#c78c06] dark:hover:text-black transition"
                >
                  View All Orders
                </button>
              </div>

              <div className="lg:col-span-3 bg-white/90 dark:bg-[#192434] rounded-2xl p-5 border border-[#ffee8c] dark:border-[#c78c06]/30 shadow-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-[#071a3d] dark:text-white">Sales Target</h3>
                    <Target className="size-4 text-[#071a3d]/60 dark:text-[#c78c06]" />
                  </div>
                  <div className="relative py-4 flex flex-col items-center justify-center">
                    <svg className="w-48 h-24" viewBox="0 0 100 50">
                      <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="rgba(7,26,61,0.1)" strokeWidth="10" strokeLinecap="round" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-end pb-1 text-center">
                      <span className="text-2xl font-extrabold text-[#071a3d] dark:text-white font-mono">0%</span>
                      <span className="text-[10px] text-[#071a3d]/60 dark:text-[#ddd3d2]/60 font-medium">Target Not Set</span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => alert('Target Details clicked...')}
                  className="mt-4 w-full py-2.5 rounded-xl border border-[#071a3d]/20 bg-[#fdf7d3] dark:bg-[#121c2b] dark:border-[#c78c06]/30 text-xs font-bold text-[#071a3d] dark:text-[#ddd3d2] hover:bg-[#ffee8c] dark:hover:bg-[#c78c06] dark:hover:text-black transition"
                >
                  View Target Details
                </button>
              </div>
            </section>
          </>
        ) : (
          <>

          {/* Sub-pages for Overview, Sales, Leads, Customers, Products, Reports, Calendar, Settings */}
        
          {activeNav === 'Products' ? (
  <div className="bg-white/90 dark:bg-[#192434] rounded-2xl p-8 border border-[#ffee8c] dark:border-[#c78c06]/30 shadow-md min-h-[500px]">
    <h2 className="text-xl font-bold text-[#071a3d] dark:text-white">
      Products Workspace
    </h2>

    <p className="text-sm text-[#071a3d]/60 dark:text-[#ddd3d2]/60 mt-2 mb-6">
      Explore all products from your uploaded sales data.
    </p>


<div className="bg-[#fdf7d3]/40 dark:bg-[#121c2b]/50 rounded-xl p-5 border border-[#071a3d]/10 dark:border-[#c78c06]/30 mb-6">
  <div className="mb-5">
    <h3 className="text-sm font-bold text-[#071a3d] dark:text-white">
      Product Sales Performance
    </h3>
    <p className="text-[11px] text-[#071a3d]/60 dark:text-[#ddd3d2]/60">
      Top 5 products by sales
    </p>
  </div>

  {sortedProducts.length > 0 ? (() => {
    const chartProducts = [...sortedProducts]
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 10);

    const maxSales = Math.max(
      ...chartProducts.map((product) => product.sales),
      1
    );

    return (
      <div className="h-56 flex items-end justify-around gap-4">
        {chartProducts.map((product) => {
          const barHeight = Math.max(
            (product.sales / maxSales) * 100,
            3
          );

          return (
            <div
              key={product.id}
              className="flex-1 h-full flex flex-col justify-end items-center gap-2 min-w-0"
            >
              <span className="text-[10px] font-bold text-[#071a3d] dark:text-white truncate max-w-full">
                ₹{product.sales.toLocaleString("en-IN", {
                  maximumFractionDigits: 0,
                })}
              </span>

              <div className="w-full max-w-16 h-40 flex items-end">
                <div
                  className="w-full rounded-t-xl shadow-md transition-all duration-500"
                  style={{
                    height: `${barHeight}%`,
                    background: "linear-gradient(to top, #2563eb, #a78bfa)",
                  }}
                />
              </div>

              <div className="flex flex-col items-center w-full min-w-0">
                <span className="text-[10px] font-bold text-[#071a3d] dark:text-white text-center truncate w-full">
                  {product.name}
                </span>
                <span className="text-[9px] text-[#071a3d]/60 dark:text-white/60 text-center truncate w-full">
                  ID: {product.id}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  })() : (
    <p className="text-xs text-center py-8 text-[#071a3d]/60 dark:text-white/60">
      No product data available.
    </p>
  )}
</div>


    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
  <label className="text-sm font-semibold text-[#071a3d] dark:text-white">
    Sort Orders:
  </label>

  <select
    value={orderSort}
    onChange={(e) =>
      setOrderSort(e.target.value as 'date' | 'amount')
    }
    className="px-4 py-2 rounded-xl border border-[#071a3d]/20 dark:border-[#c78c06]/30 bg-white dark:bg-[#192434] text-sm text-[#071a3d] dark:text-white outline-none"
  >
    <option value="date">Newest to Oldest</option>
    <option value="amount">Highest Amount to Lowest</option>
  </select>
</div>

    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-[#071a3d]/10 dark:border-white/10">
            <th className="py-3 px-3 text-xs font-bold">Product Code</th>
            <th className="py-3 px-3 text-xs font-bold">Product Line</th>
            <th className="py-3 px-3 text-xs font-bold">Total Sales</th>
            <th className="py-3 px-3 text-xs font-bold">Quantity</th>
          </tr>
        </thead>

        <tbody>
          {sortedProducts.map((product) => (
            <tr
              key={product.id}
              className="border-b border-[#071a3d]/5 dark:border-white/5"
            >
              <td className="py-3 px-3 text-sm font-semibold">
                {product.code}
              </td>
              <td className="py-3 px-3 text-sm">
                {product.product_line}
              </td>
              <td className="py-3 px-3 text-sm">
                ₹{product.sales.toLocaleString('en-IN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </td>
              <td className="py-3 px-3 text-sm">
                {product.quantity.toLocaleString('en-IN')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {allProducts.length === 0 && (
        <p className="text-sm text-center py-8 text-[#071a3d]/60 dark:text-[#ddd3d2]/60">
          No product data available. Please upload a sales file.
        </p>
      )}
    </div>
  </div>
                    ) : activeNav === 'Orders' ? (
  <div className="bg-white/90 dark:bg-[#192434] rounded-2xl p-8 border border-[#ffee8c] dark:border-[#c78c06]/30 shadow-md min-h-[500px]">
    <h2 className="text-xl font-bold text-[#071a3d] dark:text-white">
      Orders Workspace
    </h2>

    <p className="text-sm text-[#071a3d]/60 dark:text-[#ddd3d2]/60 mt-2 mb-6">
      Explore all orders from your uploaded sales data.
    </p>

    <div className="relative mb-5">
  <Search
    size={18}
    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#071a3d]/40 dark:text-white/40"
  />

  <input
    type="text"
    value={orderSearch}
    onChange={(e) => setOrderSearch(e.target.value)}
    placeholder="Search by customer name, order ID, date , amount or status ..."
    className="w-full pl-11 pr-4 py-3 rounded-xl border border-[#071a3d]/20 dark:border-[#c78c06]/30 bg-white dark:bg-[#192434] text-sm text-[#071a3d] dark:text-white outline-none focus:ring-2 focus:ring-[#c78c06]/40"
  />
</div>

    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
  <label className="text-sm font-semibold text-[#071a3d] dark:text-white">
    Sort Orders:
  </label>

  <select
    value={orderSort}
    onChange={(e) =>
      setOrderSort(e.target.value as 'date' | 'amount')
    }
    className="px-4 py-2 rounded-xl border border-[#071a3d]/20 dark:border-[#c78c06]/30 bg-white dark:bg-[#192434] text-sm text-[#071a3d] dark:text-white outline-none"
  >
    <option value="date">Newest to Oldest</option>
    <option value="amount">Highest Amount to Lowest</option>
  </select>
</div>

    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-[#071a3d]/10 dark:border-white/10">
            <th className="py-3 px-3 text-xs font-bold">Order ID</th>
            <th className="py-3 px-3 text-xs font-bold">Customer</th>
            <th className="py-3 px-3 text-xs font-bold">Date</th>
            <th className="py-3 px-3 text-xs font-bold">Amount</th>
            <th className="py-3 px-3 text-xs font-bold">Status</th>
          </tr>
        </thead>

        <tbody>
          {filteredOrders.map((order) => (
            <tr
              key={order.id}
              className="border-b border-[#071a3d]/5 dark:border-white/5"
            >
              <td className="py-3 px-3 text-sm font-semibold">{order.id}</td>
              <td className="py-3 px-3 text-sm">{order.customer}</td>
              <td className="py-3 px-3 text-sm">{order.date}</td>
              <td className="py-3 px-3 text-sm">
                ₹{Number(order.amount).toLocaleString('en-IN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </td>
              <td className="py-3 px-3 text-sm">{order.status}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {filteredOrders.length === 0 && (
        <p className="text-sm text-center py-8 text-[#071a3d]/60 dark:text-[#ddd3d2]/60">
          {orderSearch.trim()
            ? 'No orders match your search.'
            : 'No orders available.'}
        </p>
      )}
    </div>
  </div>
) : (
  <div className="bg-white/90 dark:bg-[#192434] rounded-2xl p-8 border border-[#ffee8c] dark:border-[#c78c06]/30 shadow-md min-h-[500px] flex flex-col items-center justify-center text-center">
            <div className="size-16 rounded-2xl bg-[#071a3d]/10 text-[#071a3d] dark:bg-[#c78c06]/20 dark:text-[#c78c06] flex items-center justify-center mb-4">
              <BarChart3 className="size-8" />
            </div>
            <h2 className="text-xl font-bold text-[#071a3d] dark:text-white">{activeNav} Workspace</h2>
            <p className="text-sm text-[#071a3d]/60 dark:text-[#ddd3d2]/60 max-w-[380px] mt-2 font-medium">
              This {activeNav.toLowerCase()} view is aligned with your theme color palette and ready to render backend analytics data.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => alert(`Refreshing ${activeNav} data...`)}
                className="px-4 py-2 rounded-xl bg-[#071a3d] text-white dark:bg-[#c78c06] dark:text-black text-xs font-bold shadow-xs hover:bg-[#ffee8c] hover:text-[#071a3d] dark:hover:bg-[#ffee8c] transition"
              >
                Sync {activeNav} Data
              </button>
              <button
                type="button"
                onClick={() => setActiveNav('Dashboard')}
                className="px-4 py-2 rounded-xl border border-[#071a3d]/20 text-[#071a3d] dark:border-[#c78c06]/30 dark:text-[#ddd3d2] text-xs font-semibold hover:bg-[#ffee8c] dark:hover:bg-[#22333b] transition"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        )}
          </>

        )}


      </main>
    </div>
  )
}
