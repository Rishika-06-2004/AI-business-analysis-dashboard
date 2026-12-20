'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ApiError, getAccessToken, getDashboardData, updateProfile } from '@/lib/api'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ThemeToggle } from '@/components/theme-toggle'
import { useAuth } from '@/components/auth-provider'
import { DynamicDashboard } from '@/components/dashboard/dynamic-dashboard'
import {
  ArrowLeft,
  BarChart3,
  Calendar as CalendarIcon,
  Check,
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
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  X,
} from 'lucide-react'

const CHANNEL_COLORS = [
  '#c78c06',
  '#071a3d',
  '#e0a51a',
  '#22446f',
  '#8a6d3b',
  '#4b6a8f',
  '#d9b44a',
  '#5c7fa3',
]

function WorkspaceHeader({
  icon,
  title,
  subtitle,
  action,
}: {
  icon: ReactNode
  title: string
  subtitle: string
  action?: ReactNode
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-gradient-to-br from-white via-[#fffdf3] to-[#fff6ce] p-6 shadow-[0_18px_50px_-24px_rgba(7,26,61,0.45)] dark:border-[#c78c06]/25 dark:from-[#22333b] dark:via-[#121c2b] dark:to-[#0c1421]">
      <div className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-[#c78c06]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 size-56 rounded-full bg-[#071a3d]/10 blur-3xl dark:bg-[#c78c06]/10" />
      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#071a3d] to-[#22446f] text-[#ffee8c] shadow-lg dark:from-[#c78c06] dark:to-[#e7b019] dark:text-black">
            {icon}
          </div>
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-[#071a3d] dark:text-white">{title}</h2>
            <p className="mt-1 max-w-2xl text-sm text-[#071a3d]/60 dark:text-[#ddd3d2]/60">{subtitle}</p>
          </div>
        </div>
        {action}
      </div>
    </div>
  )
}

export default function FullDashboardPage() {
  const router = useRouter()
  const { user, openAuthModal, logout, setAuthenticatedUser } = useAuth()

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

      const kpiRows =
        showDynamicDashboard && analysis
          ? analysis.kpis.map((item) => [item.label, `"${item.value}"`])
          : [
              ['Total Sales', `"${kpis.totalSales ? kpis.totalSales.value : 'No backend data'}"`],
              ['Orders Count', `"${kpis.orders ? kpis.orders.value : 'No backend data'}"`],
              ['New Customers', `"${kpis.customers ? kpis.customers.value : 'No backend data'}"`],
              ['Avg Order Value', `"${kpis.avgOrderValue ? kpis.avgOrderValue.value : 'No backend data'}"`],
              ['Conversion Rate', `"${kpis.conversionRate ? kpis.conversionRate.value : 'No backend data'}"`],
            ]

      const reportRows = [
        [`${analysis?.title ?? 'SalesPro AI Analytics'} — Exported Report`],
        ['Generated At', `"${timestamp}"`],
        ['User Name', `"${userName}"`],
        ['User Email', `"${userEmail}"`],
        ['Active View', `"${activeNav}"`],
        [''],
        ['Metric Category', 'Value / Status'],
        ...kpiRows,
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

  // The backend profiles every uploaded file. When the detected dataset is
  // not sales-like, the Dashboard tab renders the generic, data-driven view.
  const analysis = dashboardData?.dashboard.analysis ?? null
  const showDynamicDashboard = Boolean(
    analysis && analysis.dataset_type !== 'sales'
  )

  // Non-sales datasets only expose generic sections. If the active tab is a
  // sales-only workspace (for example after a click before the file loaded),
  // fall back to the Dashboard instead of rendering sales content.
  const genericNavItems = ['Dashboard', 'Overview', 'Reports', 'Settings']
  const currentNav =
    showDynamicDashboard && !genericNavItems.includes(activeNav)
      ? 'Dashboard'
      : activeNav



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
  const [salesByChannel, setSalesByChannel] = useState<Array<{ channel: string; amount: string; pct: number; color: string }>>([])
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
  const [customerSearch, setCustomerSearch] = useState('');
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    gender: '',
    country: '',
  })
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [profileNotice, setProfileNotice] = useState('')

  useEffect(() => {
    if (!user) return

    // Keep the edit form in sync when the signed-in user changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProfileForm({
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      gender: user.gender ?? '',
      country: user.country ?? '',
    })
  }, [user])

  useEffect(() => {
  const fileId = sessionStorage.getItem("dashboard_file_id")
  const fileToken = sessionStorage.getItem("dashboard_file_token")

  if (!fileId) return

  let isMounted = true

  const loadDashboard = async () => {
    setDashboardLoading(true)
    setDashboardError(null)

    try {
      const response = await getDashboardData(fileId, fileToken)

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

  setSalesByChannel(
    (response.dashboard.sales_by_channel ?? []).map((item, index) => ({
      channel: item.channel,
      amount: item.amount.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      }),
      pct: item.pct,
      color: CHANNEL_COLORS[index % CHANNEL_COLORS.length],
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

  const sidebarNavItems = showDynamicDashboard
    ? [
        { name: 'Dashboard', icon: LayoutDashboard },
        { name: 'Overview', icon: BarChart3 },
        { name: 'Reports', icon: FileText },
        { name: 'Settings', icon: Settings },
      ]
    : [
        { name: 'Dashboard', icon: LayoutDashboard },
        { name: 'Overview', icon: BarChart3 },
        { name: 'Sales', icon: TrendingUp },
        { name: 'Customers', icon: Users },
        { name: 'Products', icon: Package },
        { name: 'Orders', icon: ShoppingBag },
        { name: 'Reports', icon: FileText },
        { name: 'Settings', icon: Settings },
      ]

  const formatAmount = (value: number) =>
    `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`

  const overviewInsights = dashboardData?.dashboard.insights ?? []

  const suggestionPrompts = showDynamicDashboard && analysis
    ? [
        `Summarize this ${analysis.dataset_type} dataset`,
        'What are the key insights?',
        `Explain the ${analysis.table.columns[0] ?? 'first'} column`,
      ]
    : [
        'Show monthly sales performance',
        'Compare revenue by region',
        'Analyze churn rate trends',
      ]

  const overviewKpis = [
    { label: 'Total Sales', value: kpis.totalSales?.value },
    { label: 'Orders', value: kpis.orders?.value },
    { label: 'Customers', value: kpis.customers?.value },
    { label: 'Avg. Order Value', value: kpis.avgOrderValue?.value },
    { label: 'Conversion Rate', value: kpis.conversionRate?.value },
  ]

  // Reports adapt to the uploaded dataset: non-sales files use the KPIs and
  // insights generated by the backend profile instead of the sales ones.
  const reportKpis =
    showDynamicDashboard && analysis
      ? analysis.kpis.map((item) => ({ label: item.label, value: item.value }))
      : overviewKpis
  const reportInsights =
    showDynamicDashboard && analysis ? analysis.insights : overviewInsights

  const overviewWorkspace = (
    <div className="space-y-5">
      <WorkspaceHeader
        icon={<BarChart3 className="size-6" />}
        title="Business Overview"
        subtitle="Executive summary of your uploaded dataset."
        action={
          <span className="rounded-xl border border-[#071a3d]/15 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-[#071a3d] dark:border-[#c78c06]/30 dark:bg-[#121c2b] dark:text-[#ddd3d2]">
            {uploadedFilename ?? 'No file loaded'}
          </span>
        }
      />

      <div className="rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] dark:border-[#c78c06]/20 dark:bg-[#22333b]">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Records', value: dashboardData?.dashboard.summary.total_rows },
            { label: 'Columns', value: dashboardData?.dashboard.summary.total_columns },
            { label: 'Sheets', value: dashboardData?.dashboard.summary.total_sheets },
            { label: 'Regions', value: salesByRegion.length },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl bg-[#fdf7d3]/70 dark:bg-[#121c2b] border border-[#071a3d]/10 dark:border-[#c78c06]/30 px-3 py-2.5"
            >
              <p className="text-[11px] uppercase tracking-wide font-semibold text-[#071a3d]/60 dark:text-[#ddd3d2]/70">
                {item.label}
              </p>
              <p className="text-lg font-extrabold font-mono text-[#071a3d] dark:text-white">
                {item.value ?? '—'}
              </p>
            </div>
          ))}
        </div>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {overviewKpis.map((item) => (
          <div
            key={item.label}
            className="group relative overflow-hidden rounded-2xl border border-[#071a3d]/10 bg-white/80 p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-[#c78c06]/20 dark:bg-[#22333b]"
          >
            <p className="text-xs font-semibold text-[#071a3d]/70 dark:text-[#ddd3d2]/70">{item.label}</p>
            <p className="mt-3 text-2xl font-extrabold font-mono tracking-tight text-[#071a3d] dark:text-white">
              {item.value ?? '—'}
            </p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_18px_50px_-24px_rgba(7,26,61,0.5)] dark:border-[#c78c06]/20 dark:bg-[#22333b]">
          <h3 className="text-sm font-bold text-[#071a3d] dark:text-white flex items-center gap-2">
            <Sparkles className="size-4 text-[#c78c06]" />
            Key Insights
          </h3>
          <ul className="mt-3 space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {overviewInsights.length > 0 ? (
              overviewInsights.map((insight, index) => (
                <li key={index} className="flex gap-2 text-xs text-[#071a3d]/80 dark:text-[#ddd3d2]/80">
                  <span className="mt-1 size-1.5 rounded-full bg-[#c78c06] shrink-0" />
                  <span>{insight}</span>
                </li>
              ))
            ) : (
              <li className="text-xs text-[#071a3d]/50 dark:text-[#ddd3d2]/50">
                Upload a file in the Assistant to generate insights.
              </li>
            )}
          </ul>
        </div>

        <div className="lg:col-span-4 relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_18px_50px_-24px_rgba(7,26,61,0.5)] dark:border-[#c78c06]/20 dark:bg-[#22333b]">
          <h3 className="text-sm font-bold text-[#071a3d] dark:text-white flex items-center gap-2">
            <Globe className="size-4 text-[#c78c06]" />
            Regional Performance
          </h3>
          <div className="mt-3 space-y-3 max-h-64 overflow-y-auto pr-1">
            {salesByRegion.length > 0 ? (
              salesByRegion.slice(0, 8).map((item) => {
                const amount = Number(item.amount.replace(/,/g, ''))
                const maxAmount = Math.max(
                  ...salesByRegion.map((region) => Number(region.amount.replace(/,/g, ''))),
                  1
                )

                return (
                  <div key={item.region} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#071a3d] dark:text-white">{item.region}</span>
                      <span className="font-mono text-[#071a3d]/70 dark:text-[#ddd3d2]/70">
                        {formatAmount(amount)}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#071a3d]/10 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#c78c06]"
                        style={{ width: `${(amount / maxAmount) * 100}%` }}
                      />
                    </div>
                  </div>
                )
              })
            ) : (
              <p className="text-xs text-[#071a3d]/50 dark:text-[#ddd3d2]/50">No regional data available.</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-3 relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_18px_50px_-24px_rgba(7,26,61,0.5)] dark:border-[#c78c06]/20 dark:bg-[#22333b]">
          <h3 className="text-sm font-bold text-[#071a3d] dark:text-white flex items-center gap-2">
            <Package className="size-4 text-[#c78c06]" />
            Top Products
          </h3>
          <div className="mt-3 space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {topProducts.length > 0 ? (
              topProducts.map((product) => (
                <div key={product.id} className="rounded-xl border border-[#071a3d]/10 dark:border-[#c78c06]/20 px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#071a3d] dark:text-white truncate">{product.code}</span>
                    <span className="text-[11px] font-mono text-[#071a3d]/70 dark:text-[#ddd3d2]/70">
                      {formatAmount(product.sales)}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#071a3d]/50 dark:text-[#ddd3d2]/50 truncate">
                    {product.product_line} · Qty {product.quantity.toLocaleString('en-IN')}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#071a3d]/50 dark:text-[#ddd3d2]/50">No product data available.</p>
            )}
          </div>
        </div>
      </section>

      <div className="relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_18px_50px_-24px_rgba(7,26,61,0.5)] dark:border-[#c78c06]/20 dark:bg-[#22333b]">
        <h3 className="text-sm font-bold text-[#071a3d] dark:text-white flex items-center gap-2">
          <ShoppingBag className="size-4 text-[#c78c06]" />
          Latest Orders
        </h3>
        <div className="mt-3 space-y-2">
          {recentOrders.length > 0 ? (
            recentOrders.map((order) => (
              <div
                key={order.id}
                className="grid grid-cols-12 items-center gap-2 text-[11px] text-[#071a3d] dark:text-white border-b border-[#071a3d]/10 dark:border-[#c78c06]/10 pb-2"
              >
                <span className="col-span-3 font-semibold truncate">{order.id}</span>
                <span className="col-span-4 truncate">{order.customer}</span>
                <span className="col-span-2 truncate">{order.date ? order.date.slice(0, 10) : '—'}</span>
                <span className="col-span-2 text-right font-semibold">₹{order.amount}</span>
                <span className="col-span-1 text-right truncate">{order.status}</span>
              </div>
            ))
          ) : (
            <p className="text-xs text-[#071a3d]/50 dark:text-[#ddd3d2]/50">No orders available.</p>
          )}
        </div>
      </div>
    </div>
  )

  const salesWorkspace = (
    <div className="space-y-5">
      <WorkspaceHeader
        icon={<TrendingUp className="size-6" />}
        title="Sales"
        subtitle="Revenue performance, regional split and best-selling products."
      />

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Sales', value: kpis.totalSales?.value },
          { label: 'Orders', value: kpis.orders?.value },
          { label: 'Avg. Order Value', value: kpis.avgOrderValue?.value },
        ].map((item) => (
          <div
            key={item.label}
            className="group relative overflow-hidden rounded-2xl border border-[#071a3d]/10 bg-white/80 p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-[#c78c06]/20 dark:bg-[#22333b]"
          >
            <p className="text-xs font-semibold text-[#071a3d]/70 dark:text-[#ddd3d2]/70">{item.label}</p>
            <p className="mt-3 text-2xl font-extrabold font-mono tracking-tight text-[#071a3d] dark:text-white">
              {item.value ?? '—'}
            </p>
          </div>
        ))}
      </section>

      <div className="relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_18px_50px_-24px_rgba(7,26,61,0.5)] dark:border-[#c78c06]/20 dark:bg-[#22333b]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#071a3d] dark:text-white">Sales Trend</h3>
            <p className="text-[11px] text-[#071a3d]/60 dark:text-[#ddd3d2]/60 font-medium">
              Revenue by order date (last 30 points)
            </p>
          </div>
          <span className="text-xs font-bold font-mono text-[#071a3d] dark:text-white">
            {salesOverviewData.length > 0
              ? formatAmount(salesOverviewData.reduce((sum, point) => sum + point.value, 0))
              : '—'}
          </span>
        </div>

        {salesOverviewData.length > 0 ? (
          (() => {
            const points = salesOverviewData.slice(-30)
            const maxValue = Math.max(...points.map((point) => point.value), 1)

            return (
              <>
                <div className="flex items-end gap-1 h-60 mt-4">
                  {points.map((point) => (
                    <div key={point.label} className="group relative flex-1 h-full flex flex-col justify-end">
                      <div
                        className="w-full rounded-t bg-gradient-to-t from-[#071a3d] to-[#c78c06] dark:from-[#c78c06] dark:to-[#ffee8c] min-h-[2px] transition-all duration-300"
                        style={{ height: `${Math.max((point.value / maxValue) * 100, 1)}%` }}
                      />
                      <span className="pointer-events-none absolute bottom-full mb-1 left-1/2 -translate-x-1/2 hidden group-hover:block whitespace-nowrap rounded bg-[#071a3d] px-2 py-1 text-[9px] font-bold text-white z-10">
                        {point.label}: {formatAmount(point.value)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-[9px] text-[#071a3d]/60 dark:text-[#ddd3d2]/60 mt-2">
                  <span>{points[0]?.label}</span>
                  <span>{points[points.length - 1]?.label}</span>
                </div>
              </>
            )
          })()
        ) : (
          <p className="mt-4 text-xs text-[#071a3d]/50 dark:text-[#ddd3d2]/50">
            No sales trend available for this file.
          </p>
        )}
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_18px_50px_-24px_rgba(7,26,61,0.5)] dark:border-[#c78c06]/20 dark:bg-[#22333b]">
          <h3 className="text-sm font-bold text-[#071a3d] dark:text-white flex items-center gap-2">
            <Globe className="size-4 text-[#c78c06]" />
            Sales by Region
          </h3>
          <div className="mt-3 space-y-3 max-h-80 overflow-y-auto pr-1">
            {salesByRegion.length > 0 ? (
              (() => {
                const total = salesByRegion.reduce(
                  (sum, item) => sum + Number(item.amount.replace(/,/g, '')),
                  0
                )

                return salesByRegion.slice(0, 10).map((item) => {
                  const amount = Number(item.amount.replace(/,/g, ''))
                  const pct = total > 0 ? (amount / total) * 100 : 0

                  return (
                    <div key={item.region} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#071a3d] dark:text-white">{item.region}</span>
                        <span className="font-mono text-[#071a3d]/70 dark:text-[#ddd3d2]/70">
                          {formatAmount(amount)} · {pct.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#071a3d]/10 dark:bg-white/10 overflow-hidden">
                        <div className="h-full rounded-full bg-[#c78c06]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })
              })()
            ) : (
              <p className="text-xs text-[#071a3d]/50 dark:text-[#ddd3d2]/50">No regional sales data.</p>
            )}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_18px_50px_-24px_rgba(7,26,61,0.5)] dark:border-[#c78c06]/20 dark:bg-[#22333b]">
          <h3 className="text-sm font-bold text-[#071a3d] dark:text-white flex items-center gap-2">
            <Package className="size-4 text-[#c78c06]" />
            Top Products by Sales
          </h3>
          <div className="mt-3 space-y-3 max-h-80 overflow-y-auto pr-1">
            {topProducts.length > 0 ? (
              (() => {
                const maxSales = Math.max(...topProducts.map((product) => product.sales), 1)

                return topProducts.slice(0, 10).map((product) => (
                  <div key={product.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-semibold text-[#071a3d] dark:text-white truncate">
                        {product.code}
                      </span>
                      <span className="font-mono text-[#071a3d]/70 dark:text-[#ddd3d2]/70 shrink-0">
                        {formatAmount(product.sales)}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#071a3d]/10 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#071a3d] to-[#c78c06] dark:from-[#c78c06] dark:to-[#ffee8c]"
                        style={{ width: `${(product.sales / maxSales) * 100}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-[#071a3d]/50 dark:text-[#ddd3d2]/50">
                      {product.product_line} · Qty {product.quantity.toLocaleString('en-IN')}
                    </p>
                  </div>
                ))
              })()
            ) : (
              <p className="text-xs text-[#071a3d]/50 dark:text-[#ddd3d2]/50">No product sales data.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  )

  const customerStats = (() => {
    const customers = new Map<
      string,
      { name: string; orders: number; revenue: number; lastOrder: string }
    >()

    for (const order of allOrders) {
      const name = order.customer || 'Unknown'
      const existing = customers.get(name) ?? {
        name,
        orders: 0,
        revenue: 0,
        lastOrder: '',
      }

      existing.orders += 1
      existing.revenue += Number(order.amount) || 0

      if (!existing.lastOrder) {
        existing.lastOrder = order.date
      }

      customers.set(name, existing)
    }

    return [...customers.values()].sort((a, b) => b.revenue - a.revenue)
  })()

  const filteredCustomers = customerStats.filter((customer) =>
    customer.name.toLowerCase().includes(customerSearch.trim().toLowerCase())
  )

  const totalCustomerRevenue = customerStats.reduce(
    (sum, customer) => sum + customer.revenue,
    0
  )

  const columnProfile = dashboardData?.dashboard.columns ?? []

  const channelTotal = salesByChannel.reduce(
    (sum, item) => sum + Number(item.amount.replace(/,/g, '')),
    0
  )
  let channelCursor = 0
  const channelGradient = salesByChannel.length
    ? `conic-gradient(${salesByChannel
        .map((item) => {
          const start = channelCursor
          channelCursor += item.pct
          return `${item.color} ${start}% ${channelCursor}%`
        })
        .join(', ')})`
    : undefined

  const handleExportColumns = () => {
    if (columnProfile.length === 0) {
      alert('Upload a file first to export a column profile.')
      return
    }

    const csvCell = (value: unknown) =>
      `"${String(value ?? '').replace(/"/g, '""')}"`

    const rows = [
      ['Column', 'Data Type', 'Non-empty', 'Unique', 'Numeric']
        .map(csvCell)
        .join(','),
      ...columnProfile.map((column) =>
        [
          column.name,
          column.data_type,
          column.non_empty_count,
          column.unique_count,
          column.numeric_count,
        ]
          .map(csvCell)
          .join(',')
      ),
    ]

    const blob = new Blob([rows.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute(
      'download',
      `Column_Profile_${new Date().toISOString().slice(0, 10)}.csv`
    )
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const customersWorkspace = (
    <div className="space-y-5">
      <WorkspaceHeader
        icon={<Users className="size-6" />}
        title="Customers"
        subtitle="Customer directory aggregated from your uploaded orders."
        action={
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#071a3d]/40 dark:text-[#ddd3d2]/40" />
            <input
              type="text"
              value={customerSearch}
              onChange={(event) => setCustomerSearch(event.target.value)}
              placeholder="Search customers..."
              className="w-64 rounded-xl border border-[#071a3d]/15 bg-white/80 pl-9 pr-3 py-2 text-xs text-[#071a3d] outline-none transition focus:border-[#c78c06] focus:ring-4 focus:ring-[#c78c06]/15 dark:border-[#c78c06]/25 dark:bg-[#121c2b] dark:text-white"
            />
          </div>
        }
      />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Customers', value: customerStats.length.toLocaleString('en-IN') },
          { label: 'Total Revenue', value: formatAmount(totalCustomerRevenue) },
          {
            label: 'Avg. Revenue / Customer',
            value:
              customerStats.length > 0
                ? formatAmount(totalCustomerRevenue / customerStats.length)
                : '—',
          },
          { label: 'Top Customer', value: customerStats[0]?.name ?? '—' },
        ].map((item) => (
          <div
            key={item.label}
            className="group relative overflow-hidden rounded-2xl border border-[#071a3d]/10 bg-white/80 p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-[#c78c06]/20 dark:bg-[#22333b]"
          >
            <p className="text-xs font-semibold text-[#071a3d]/70 dark:text-[#ddd3d2]/70">{item.label}</p>
            <p className="mt-3 text-lg font-extrabold font-mono tracking-tight text-[#071a3d] dark:text-white truncate">
              {item.value}
            </p>
          </div>
        ))}
      </section>

      <div className="relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_18px_50px_-24px_rgba(7,26,61,0.5)] dark:border-[#c78c06]/20 dark:bg-[#22333b] overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-[#071a3d]/10 dark:border-white/10">
              <th className="py-3 px-3 text-xs font-bold">Customer</th>
              <th className="py-3 px-3 text-xs font-bold text-right">Orders</th>
              <th className="py-3 px-3 text-xs font-bold text-right">Revenue</th>
              <th className="py-3 px-3 text-xs font-bold">Last Order</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map((customer) => (
              <tr key={customer.name} className="border-b border-[#071a3d]/5 dark:border-white/5">
                <td className="py-3 px-3 text-sm font-semibold">{customer.name}</td>
                <td className="py-3 px-3 text-sm text-right">{customer.orders.toLocaleString('en-IN')}</td>
                <td className="py-3 px-3 text-sm text-right font-mono">{formatAmount(customer.revenue)}</td>
                <td className="py-3 px-3 text-sm">{customer.lastOrder ? customer.lastOrder.slice(0, 10) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredCustomers.length === 0 && (
          <p className="text-sm text-center py-8 text-[#071a3d]/60 dark:text-[#ddd3d2]/60">
            {customerStats.length === 0
              ? 'No customer data available. Upload an orders file in the Assistant.'
              : 'No customers match your search.'}
          </p>
        )}
      </div>
    </div>
  )

  const reportsWorkspace = (
    <div className="space-y-5">
      <WorkspaceHeader
        icon={<FileText className="size-6" />}
        title="Reports"
        subtitle="Generate and download summaries of the currently loaded dataset."
      />

      <div className="rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] dark:border-[#c78c06]/20 dark:bg-[#22333b]">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportReport}
            disabled={isExporting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#071a3d] text-white dark:bg-[#c78c06] dark:text-black px-4 py-2 text-xs font-bold hover:bg-[#ffee8c] hover:text-[#071a3d] dark:hover:bg-[#ffee8c] transition disabled:opacity-60"
          >
            <Download className="size-3.5" />
            {isExporting ? 'Generating...' : 'Export KPI Report'}
          </button>
          <button
            type="button"
            onClick={handleExportColumns}
            className="inline-flex items-center gap-2 rounded-xl border border-[#071a3d]/20 dark:border-[#c78c06]/30 px-4 py-2 text-xs font-bold text-[#071a3d] dark:text-[#ddd3d2] hover:bg-[#ffee8c] dark:hover:bg-[#c78c06] dark:hover:text-black transition"
          >
            <FileText className="size-3.5" />
            Export Column Profile
          </button>
        </div>

        {!dashboardData && (
          <p className="text-xs text-[#071a3d]/50 dark:text-[#ddd3d2]/50 mt-3">
            Upload a file in the Assistant to populate these reports.
          </p>
        )}
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_18px_50px_-24px_rgba(7,26,61,0.5)] dark:border-[#c78c06]/20 dark:bg-[#22333b]">
          <h3 className="text-sm font-bold text-[#071a3d] dark:text-white">KPI Snapshot</h3>
          <div className="mt-3 divide-y divide-[#071a3d]/10 dark:divide-white/10">
            {reportKpis.map((item) => (
              <div key={item.label} className="flex items-center justify-between py-2.5 text-xs">
                <span className="font-semibold text-[#071a3d]/70 dark:text-[#ddd3d2]/70">{item.label}</span>
                <span className="font-mono font-bold text-[#071a3d] dark:text-white">{item.value ?? '—'}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_18px_50px_-24px_rgba(7,26,61,0.5)] dark:border-[#c78c06]/20 dark:bg-[#22333b]">
          <h3 className="text-sm font-bold text-[#071a3d] dark:text-white">Generated Insights</h3>
          <ul className="mt-3 space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {reportInsights.length > 0 ? (
              reportInsights.map((insight, index) => (
                <li key={index} className="flex gap-2 text-xs text-[#071a3d]/80 dark:text-[#ddd3d2]/80">
                  <span className="mt-1 size-1.5 rounded-full bg-[#c78c06] shrink-0" />
                  <span>{insight}</span>
                </li>
              ))
            ) : (
              <li className="text-xs text-[#071a3d]/50 dark:text-[#ddd3d2]/50">No insights generated yet.</li>
            )}
          </ul>
        </div>
      </section>

      <div className="relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_18px_50px_-24px_rgba(7,26,61,0.5)] dark:border-[#c78c06]/20 dark:bg-[#22333b] overflow-x-auto">
        <h3 className="text-sm font-bold text-[#071a3d] dark:text-white">Column Profile</h3>
        <table className="w-full text-left mt-3">
          <thead>
            <tr className="border-b border-[#071a3d]/10 dark:border-white/10">
              <th className="py-2.5 px-3 text-xs font-bold">Column</th>
              <th className="py-2.5 px-3 text-xs font-bold">Type</th>
              <th className="py-2.5 px-3 text-xs font-bold text-right">Non-empty</th>
              <th className="py-2.5 px-3 text-xs font-bold text-right">Unique</th>
              <th className="py-2.5 px-3 text-xs font-bold text-right">Numeric</th>
            </tr>
          </thead>
          <tbody>
            {columnProfile.map((column, index) => (
              <tr key={index} className="border-b border-[#071a3d]/5 dark:border-white/5">
                <td className="py-2.5 px-3 text-sm font-semibold">{String(column.name ?? '')}</td>
                <td className="py-2.5 px-3 text-sm">{String(column.data_type ?? '')}</td>
                <td className="py-2.5 px-3 text-sm text-right">{String(column.non_empty_count ?? '')}</td>
                <td className="py-2.5 px-3 text-sm text-right">{String(column.unique_count ?? '')}</td>
                <td className="py-2.5 px-3 text-sm text-right">{String(column.numeric_count ?? '')}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {columnProfile.length === 0 && (
          <p className="text-sm text-center py-8 text-[#071a3d]/60 dark:text-[#ddd3d2]/60">
            No column profile available. Upload a file in the Assistant.
          </p>
        )}
      </div>
    </div>
  )

  const handleSaveProfile = async () => {
    if (!user) return

    const nextProfile = {
      firstName: profileForm.firstName.trim() || user.firstName,
      lastName: profileForm.lastName.trim() || user.lastName,
      gender: profileForm.gender.trim() || user.gender,
      country: profileForm.country.trim() || user.country,
    }

    // Persist to the backend when the user has a session.
    if (getAccessToken()) {
      try {
        const saved = await updateProfile({
          first_name: nextProfile.firstName,
          last_name: nextProfile.lastName,
          gender: nextProfile.gender,
          country: nextProfile.country,
        })

        setAuthenticatedUser({
          ...user,
          firstName: saved.first_name || nextProfile.firstName,
          lastName: saved.last_name || nextProfile.lastName,
          gender: saved.gender || nextProfile.gender,
          country: saved.country || nextProfile.country,
        })
        setIsEditingProfile(false)
        setProfileNotice('Profile saved successfully.')
      } catch (error) {
        setProfileNotice(
          error instanceof ApiError && error.status === 401
            ? 'Your session expired. Please sign in again.'
            : 'Could not save your profile to the server. Please try again.'
        )
      }
      return
    }

    setAuthenticatedUser({ ...user, ...nextProfile })
    setIsEditingProfile(false)
    setProfileNotice('Profile saved successfully.')
  }

  const settingsWorkspace = (
    <div className="space-y-5">
      {profileNotice && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          {profileNotice}
        </div>
      )}
      <div className="relative overflow-hidden rounded-3xl border border-[#071a3d]/10 bg-gradient-to-br from-white via-[#fffdf3] to-[#fff6ce] p-6 sm:p-8 shadow-[0_18px_50px_-24px_rgba(7,26,61,0.45)] dark:border-[#c78c06]/25 dark:from-[#22333b] dark:via-[#121c2b] dark:to-[#0c1421]">
        <div className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-[#c78c06]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 size-56 rounded-full bg-[#071a3d]/10 blur-3xl dark:bg-[#c78c06]/10" />

        <div className="relative flex flex-col-reverse items-center gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 text-center sm:text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#071a3d] dark:text-white">
              {user
                ? `${profileForm.firstName || user.firstName} ${profileForm.lastName || user.lastName}`.trim()
                : 'Guest'}
            </h2>
            <p className="mt-1 font-mono text-sm text-[#071a3d]/70 dark:text-[#ddd3d2]/70 truncate">
              {user?.email ?? 'Sign in to manage your profile'}
            </p>

            {user && (
              <button
                type="button"
                onClick={() => {
                  setIsEditingProfile((value) => !value)
                  setProfileNotice('')
                }}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#071a3d]/20 px-4 py-2 text-xs font-bold text-[#071a3d] transition hover:bg-[#ffee8c] dark:border-[#c78c06]/30 dark:text-[#ddd3d2] dark:hover:bg-[#c78c06] dark:hover:text-black"
              >
                {isEditingProfile ? <X className="size-3.5" /> : <Pencil className="size-3.5" />}
                {isEditingProfile ? 'Cancel editing' : 'Edit profile'}
              </button>
            )}
          </div>

          <div className="relative shrink-0">
            <div className="grid size-32 sm:size-40 lg:size-48 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-[#071a3d] via-[#1e3a66] to-[#c78c06] text-5xl sm:text-6xl font-extrabold text-[#ffee8c] shadow-2xl ring-4 ring-white/80 dark:from-[#c78c06] dark:via-[#e0a51a] dark:to-[#071a3d] dark:text-black dark:ring-[#c78c06]/20">
              {(profileForm.firstName || user?.firstName || 'U').charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
      </div>

        {user ? (
          isEditingProfile && (
          <div className="rounded-3xl border border-[#071a3d]/10 bg-white/80 p-5 sm:p-6 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm dark:border-[#c78c06]/20 dark:bg-[#22333b]">
            <div>
              <h3 className="text-sm font-bold text-[#071a3d] dark:text-white">Edit profile</h3>
              <p className="mt-0.5 text-xs text-[#071a3d]/60 dark:text-[#ddd3d2]/70">
                Update your details and save.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="text-xs font-semibold text-[#071a3d]/70 dark:text-[#ddd3d2]/70">
                First Name
                <input
                  type="text"
                  value={profileForm.firstName}
                  onChange={(event) =>
                    setProfileForm((prev) => ({ ...prev, firstName: event.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#071a3d]/15 bg-white/90 px-3.5 py-2.5 text-xs font-medium text-[#071a3d] outline-none transition focus:border-[#c78c06] focus:ring-4 focus:ring-[#c78c06]/15 dark:border-[#c78c06]/25 dark:bg-[#121c2b] dark:text-white"
                />
              </label>

              <label className="text-xs font-semibold text-[#071a3d]/70 dark:text-[#ddd3d2]/70">
                Last Name
                <input
                  type="text"
                  value={profileForm.lastName}
                  onChange={(event) =>
                    setProfileForm((prev) => ({ ...prev, lastName: event.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#071a3d]/15 bg-white/90 px-3.5 py-2.5 text-xs font-medium text-[#071a3d] outline-none transition focus:border-[#c78c06] focus:ring-4 focus:ring-[#c78c06]/15 dark:border-[#c78c06]/25 dark:bg-[#121c2b] dark:text-white"
                />
              </label>

              <label className="text-xs font-semibold text-[#071a3d]/70 dark:text-[#ddd3d2]/70">
                Gender
                <input
                  type="text"
                  value={profileForm.gender}
                  onChange={(event) =>
                    setProfileForm((prev) => ({ ...prev, gender: event.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#071a3d]/15 bg-white/90 px-3.5 py-2.5 text-xs font-medium text-[#071a3d] outline-none transition focus:border-[#c78c06] focus:ring-4 focus:ring-[#c78c06]/15 dark:border-[#c78c06]/25 dark:bg-[#121c2b] dark:text-white"
                />
              </label>

              <label className="text-xs font-semibold text-[#071a3d]/70 dark:text-[#ddd3d2]/70">
                Country
                <input
                  type="text"
                  value={profileForm.country}
                  onChange={(event) =>
                    setProfileForm((prev) => ({ ...prev, country: event.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#071a3d]/15 bg-white/90 px-3.5 py-2.5 text-xs font-medium text-[#071a3d] outline-none transition focus:border-[#c78c06] focus:ring-4 focus:ring-[#c78c06]/15 dark:border-[#c78c06]/25 dark:bg-[#121c2b] dark:text-white"
                />
              </label>
            </div>

            {isEditingProfile && (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#071a3d] to-[#1e3a66] px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#071a3d]/20 transition hover:-translate-y-0.5 hover:shadow-xl dark:from-[#c78c06] dark:to-[#e0a51a] dark:text-black dark:shadow-[#c78c06]/20"
                >
                  <Check className="size-4" />
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="rounded-xl border border-[#071a3d]/20 px-5 py-2.5 text-xs font-bold text-[#071a3d] transition hover:bg-[#ffee8c] dark:border-[#c78c06]/30 dark:text-[#ddd3d2] dark:hover:bg-[#22333b]"
                >
                  Cancel
                </button>
              </div>
            )}

          </div>
          )
        ) : (
          <div className="rounded-3xl border border-[#071a3d]/10 bg-white/80 p-6 text-center shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] backdrop-blur-sm dark:border-[#c78c06]/20 dark:bg-[#22333b]">
            <p className="text-sm font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
              You are not signed in.
            </p>
            <p className="mt-1 text-xs text-[#071a3d]/60 dark:text-[#ddd3d2]/70">
              Sign in to view and edit your profile details.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="mt-4 rounded-xl bg-[#071a3d] text-white dark:bg-[#c78c06] dark:text-black px-5 py-2.5 text-xs font-bold shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              Sign In
            </button>
          </div>
        )}
      </div>
  )

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-[#fdf7d3] text-[#071a3d] dark:bg-black dark:text-[#ddd3d2] font-sans flex flex-col md:flex-row overflow-x-hidden selection:bg-[#ffee8c] selection:text-[#071a3d] transition-colors duration-300">
      
      {/* ========================================== */}
      {/* DESKTOP COLLAPSIBLE SIDEBAR                */}
      {/* ========================================== */}
      <aside className={`hidden md:flex ${sidebarCollapsed ? 'w-20' : 'w-64'} border-r border-[#071a3d]/10 bg-gradient-to-b from-white via-[#fffdf5] to-[#fff7d9] dark:from-[#121c2b] dark:via-[#0c1421] dark:to-[#000000] dark:border-[#c78c06]/20 flex-col justify-between shrink-0 self-stretch min-h-screen p-3.5 z-40 shadow-[0_0_40px_-20px_rgba(7,26,61,0.4)] transition-all duration-300`}>
        <div className="space-y-5 flex flex-col flex-1 min-h-0">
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
          <nav className="space-y-1 overflow-y-auto min-h-0 pr-1">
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
                      ? 'bg-[#071a3d] text-white shadow-lg shadow-[#071a3d]/25 dark:bg-[#c78c06] dark:text-black font-bold'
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
              <div
                className={`w-full flex items-center justify-between gap-1 p-2 rounded-xl bg-[#fdf7d3] dark:bg-[#1a2738] border border-[#071a3d]/10 dark:border-[#c78c06]/30 ${
                  sidebarCollapsed ? 'justify-center' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  title={sidebarCollapsed ? `${user.firstName} ${user.lastName}` : undefined}
                  className="flex flex-1 items-center gap-2.5 overflow-hidden text-left"
                >
                  <div className="size-12 rounded-full bg-[#071a3d] text-[#ffee8c] dark:bg-[#c78c06] dark:text-black font-bold flex items-center justify-center text-lg shrink-0">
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
                </button>
                {!sidebarCollapsed && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveNav('Settings')
                        setIsEditingProfile(true)
                        setProfileNotice('')
                        setUserMenuOpen(false)
                      }}
                      title="Edit profile"
                      className="p-1.5 rounded-lg text-[#071a3d]/70 transition hover:bg-[#ffee8c] hover:text-[#071a3d] dark:text-[#ddd3d2]/70 dark:hover:bg-[#22333b] dark:hover:text-[#c78c06] shrink-0"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <ChevronDown
                      className={`size-3.5 shrink-0 text-[#071a3d]/60 transition dark:text-[#ddd3d2]/60 ${
                        userMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </>
                )}
              </div>

              {/* Sign Out Menu Dropdown */}
              {userMenuOpen && (
                <div className="absolute bottom-full mb-2 left-0 w-full bg-white dark:bg-[#192434] border border-[#071a3d]/20 dark:border-[#c78c06]/40 rounded-xl p-2 shadow-xl z-50">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveNav('Settings')
                      setIsEditingProfile(true)
                      setProfileNotice('')
                      setUserMenuOpen(false)
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-[#071a3d] hover:bg-[#ffee8c] dark:text-[#ddd3d2] dark:hover:bg-[#22333b] transition"
                  >
                    <Pencil className="size-3.5" />
                    <span>Edit Profile</span>
                  </button>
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
            <div className={`space-y-2 ${sidebarCollapsed ? 'flex flex-col items-center' : 'flex flex-col items-center'}`}>
              <div className="grid size-12 place-items-center rounded-full bg-[#071a3d] text-[#ffee8c] shadow-md dark:bg-[#c78c06] dark:text-black">
                <Users className="size-5" />
              </div>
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
      <div className="md:hidden fixed inset-x-0 top-0 z-50 border-b border-[#071a3d]/15 bg-white/95 dark:bg-[#121c2b] dark:border-[#c78c06]/30 px-4 py-3 flex items-center justify-between backdrop-blur-xl">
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
              <nav className="space-y-1 overflow-y-auto min-h-0 pr-1">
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
                          ? 'bg-[#071a3d] text-white shadow-lg shadow-[#071a3d]/25 dark:bg-[#c78c06] dark:text-black font-bold'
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
                  <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#fdf7d3] dark:bg-[#1a2738] border border-[#071a3d]/10 dark:border-[#c78c06]/30">
                    <div className="size-12 rounded-full bg-[#071a3d] text-[#ffee8c] dark:bg-[#c78c06] dark:text-black font-bold flex items-center justify-center text-lg shrink-0">
                      {user.firstName ? user.firstName[0].toUpperCase() : 'U'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#071a3d] dark:text-white truncate">{user.firstName} {user.lastName}</p>
                      <p className="text-[10px] text-[#071a3d]/60 dark:text-[#ddd3d2]/60 truncate font-mono">{user.email}</p>
                    </div>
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
                <div className="flex flex-col items-center space-y-2">
                  <div className="grid size-12 place-items-center rounded-full bg-[#071a3d] text-[#ffee8c] shadow-md dark:bg-[#c78c06] dark:text-black">
                    <Users className="size-5" />
                  </div>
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
      <main className="flex-1 w-full min-w-0 p-4 pt-20 sm:p-6 sm:pt-20 md:p-8 md:pt-0 space-y-6 max-w-[1600px] mx-auto md:overflow-y-auto">
        
        {/* Top Header Controls Bar */}
        <header className="sticky top-16 md:top-0 z-30 -mx-4 sm:-mx-6 md:-mx-8 px-4 sm:px-6 md:px-8 py-3 md:pt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#071a3d]/10 dark:border-[#c78c06]/20 bg-[#fdf7d3]/95 dark:bg-black/95 backdrop-blur-md">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071a3d] dark:text-white tracking-tight">
              {currentNav === 'Dashboard' ? analysis?.title ?? 'Dashboard' : currentNav}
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
              className={`inline-flex items-center gap-1.5 rounded-xl border border-[#071a3d]/20 bg-white px-3.5 py-2 text-xs text-[#071a3d] font-semibold hover:bg-[#ffee8c] dark:border-[#c78c06]/30 dark:bg-[#1a2738] dark:text-[#ddd3d2] dark:hover:bg-[#22333b] transition shadow-xs ${activeNav === 'Settings' ? 'hidden' : ''}`}
            >
              <Filter className="size-3.5 text-[#071a3d] dark:text-[#c78c06]" />
              <span>Filter</span>
            </button>

            <button
              type="button"
              onClick={handleExportReport}
              disabled={isExporting}
              className={`inline-flex items-center gap-1.5 rounded-xl bg-[#071a3d] text-white border border-[#071a3d] px-4 py-2 text-xs font-bold hover:bg-[#ffee8c] hover:text-[#071a3d] dark:bg-[#c78c06] dark:border-[#c78c06] dark:text-black dark:hover:bg-[#ffee8c] transition-all shadow-md disabled:opacity-75 ${activeNav === 'Settings' ? 'hidden' : ''}`}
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
        <div className={activeNav === 'Settings' ? 'hidden' : 'space-y-1.5'}>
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
              accept=".xlsx,.xls,.csv,.pdf,.txt,.md"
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
            {suggestionPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleAiSearch(prompt)}
                className="px-2.5 py-1 rounded-xl bg-[#fdf7d3] dark:bg-[#1a2738] text-[#071a3d] dark:text-[#ddd3d2] hover:bg-[#ffee8c] dark:hover:bg-[#c78c06] dark:hover:text-black transition"
              >
                &quot;{prompt}&quot;
              </button>
            ))}
          </div>
        </div>

        {/* ========================================== */}
        {/* CONDITIONAL SUB-PAGE CONTENT RENDER        */}
        {/* ========================================== */}
        {currentNav === 'Dashboard' ? (
          showDynamicDashboard ? (
            <DynamicDashboard
              analysis={analysis}
              filename={uploadedFilename}
              summary={dashboardData?.dashboard.summary}
            />
          ) : (
          <>
            {/* ROW 1: 5 TOP KPI CARDS */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="group relative overflow-hidden rounded-2xl border border-[#071a3d]/10 bg-white/80 p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-[#c78c06]/20 dark:bg-[#22333b] flex flex-col justify-between">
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
                    {kpis.totalSales ? 'From uploaded file' : 'No backend data'}
                  </div>
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-2xl border border-[#071a3d]/10 bg-white/80 p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-[#c78c06]/20 dark:bg-[#22333b] flex flex-col justify-between">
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
                    {kpis.orders ? 'From uploaded file' : 'No backend data'}
                  </div>
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-2xl border border-[#071a3d]/10 bg-white/80 p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-[#c78c06]/20 dark:bg-[#22333b] flex flex-col justify-between">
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
                    {kpis.customers ? 'From uploaded file' : 'No backend data'}
                  </div>
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-2xl border border-[#071a3d]/10 bg-white/80 p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-[#c78c06]/20 dark:bg-[#22333b] flex flex-col justify-between">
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
                    {kpis.avgOrderValue ? 'From uploaded file' : 'No backend data'}
                  </div>
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-2xl border border-[#071a3d]/10 bg-white/80 p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-[#c78c06]/20 dark:bg-[#22333b] flex flex-col justify-between">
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
                    {kpis.conversionRate ? 'From uploaded file' : 'No backend data'}
                  </div>
                </div>
              </div>
            </section>

            {/* ROW 2: 3 DATA VISUALIZATIONS */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 bg-white/80 dark:bg-[#22333b] rounded-3xl p-5 border border-[#071a3d]/10 dark:border-[#c78c06]/20 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] flex flex-col justify-between min-h-[250px]">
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

              <div className="lg:col-span-3 bg-white/80 dark:bg-[#22333b] rounded-3xl p-5 border border-[#071a3d]/10 dark:border-[#c78c06]/20 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] flex flex-col justify-between min-h-[250px]">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold text-[#071a3d] dark:text-white">Sales by Channel</h3>
                  <HelpCircle className="size-3.5 text-[#071a3d]/40 dark:text-[#ddd3d2]/40 cursor-pointer" />
                </div>
                <div className="relative py-1 flex items-center justify-center">
                  <div
                    className="relative size-28 rounded-full"
                    style={{
                      background:
                        channelGradient ??
                        'conic-gradient(rgba(7,26,61,0.12) 0% 100%)',
                    }}
                  >
                    <div className="absolute inset-[22%] flex flex-col items-center justify-center rounded-full bg-white text-center dark:bg-[#22333b]">
                      <span className="font-mono text-[10px] uppercase text-[#071a3d]/50 dark:text-[#ddd3d2]/50">Total</span>
                      <span className="text-sm font-bold text-[#071a3d] dark:text-white">
                        {channelTotal > 0
                          ? `₹${channelTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
                          : '—'}
                      </span>
                    </div>
                  </div>
                </div>
                {salesByChannel.length > 0 ? (
                  <ul className="mt-1 space-y-1.5">
                    {salesByChannel.map((item) => (
                      <li key={item.channel} className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span className="size-2 shrink-0 rounded-full" style={{ background: item.color }} />
                          <span className="truncate font-semibold text-[#071a3d] dark:text-[#ddd3d2]">{item.channel}</span>
                        </span>
                        <span className="shrink-0 font-mono text-[#071a3d]/70 dark:text-[#ddd3d2]/70">
                          {item.pct.toFixed(1)}%
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11px] text-center text-[#071a3d]/50 dark:text-[#ddd3d2]/50 font-mono border-t border-[#071a3d]/10 dark:border-[#c78c06]/20 pt-2">
                    No channel records found
                  </p>
                )}
              </div>

              <div className="lg:col-span-4 bg-white/80 dark:bg-[#22333b] rounded-3xl p-5 border border-[#071a3d]/10 dark:border-[#c78c06]/20 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] flex flex-col justify-between min-h-[250px]">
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
                  (Math.max(
                    ...salesByRegion.map((region) =>
                      Number(region.amount.replace(/,/g, ""))
                    )
                  ) || 1)) *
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
              <div className="lg:col-span-4 bg-white/80 dark:bg-[#22333b] rounded-3xl p-5 border border-[#071a3d]/10 dark:border-[#c78c06]/20 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] flex flex-col justify-between">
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

              <div className="lg:col-span-5 bg-white/80 dark:bg-[#22333b] rounded-3xl p-5 border border-[#071a3d]/10 dark:border-[#c78c06]/20 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] flex flex-col justify-between">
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

              <div className="lg:col-span-3 bg-white/80 dark:bg-[#22333b] rounded-3xl p-5 border border-[#071a3d]/10 dark:border-[#c78c06]/20 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] flex flex-col justify-between">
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
          )
        ) : (
          <>

          {/* Sub-pages for Overview, Sales, Leads, Customers, Products, Reports, Calendar, Settings */}
        
          {activeNav === 'Products' ? (
  <div className="bg-white/80 dark:bg-[#22333b] rounded-3xl p-8 border border-[#071a3d]/10 dark:border-[#c78c06]/20 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] min-h-[500px]">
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
  <div className="bg-white/80 dark:bg-[#22333b] rounded-3xl p-8 border border-[#071a3d]/10 dark:border-[#c78c06]/20 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] min-h-[500px]">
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
) : activeNav === 'Overview' ? (
  showDynamicDashboard ? (
    <DynamicDashboard
      analysis={analysis}
      filename={uploadedFilename}
      summary={dashboardData?.dashboard.summary}
      variant="overview"
    />
  ) : (
    overviewWorkspace
  )
) : activeNav === 'Sales' ? (
  salesWorkspace
) : activeNav === 'Customers' ? (
  customersWorkspace
) : activeNav === 'Reports' ? (
  reportsWorkspace
) : activeNav === 'Settings' ? (
  settingsWorkspace
) : (
  <div className="bg-white/80 dark:bg-[#22333b] rounded-3xl p-8 border border-[#071a3d]/10 dark:border-[#c78c06]/20 shadow-[0_12px_40px_-24px_rgba(7,26,61,0.4)] min-h-[500px] flex flex-col items-center justify-center text-center">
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
