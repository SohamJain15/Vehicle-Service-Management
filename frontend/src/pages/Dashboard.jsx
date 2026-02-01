import { useEffect, useState } from 'react'
import { Bar, Line, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { getDashboardStats, getDashboardCharts } from '../api/api'
import { Car, Wrench, Clock, IndianRupee, TrendingUp, TrendingDown } from 'lucide-react'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalVehicles: 0,
    totalServices: 0,
    pendingServices: 0,
    totalRevenue: 0,
  })
  const [chartData, setChartData] = useState({
    servicesByStatus: [],
    revenueData: [], // Renamed from monthlyRevenue to be generic
    serviceTypes: [],
  });
  const [timeRange, setTimeRange] = useState('1w')
const [loading, setLoading] = useState(true)
const [error, setError] = useState(null)

useEffect(() => {
  fetchData()
}, [timeRange])

const fetchData = async () => {
  try {
    setLoading(true)
    setError(null)
    const [statsRes, chartsRes] = await Promise.all([
      getDashboardStats(),
      getDashboardCharts({ range: timeRange }),
    ])

    // Check for error responses
    if (statsRes.data?.error) {
      throw new Error(statsRes.data.error)
    }
    if (chartsRes.data?.error) {
      throw new Error(chartsRes.data.error)
    }

    // Validate and set stats
    if (statsRes && statsRes.data) {
      setStats({
        totalVehicles: Number(statsRes.data.totalVehicles) || 0,
        totalServices: Number(statsRes.data.totalServices) || 0,
        pendingServices: Number(statsRes.data.pendingServices) || 0,
        totalRevenue: Number(statsRes.data.totalRevenue) || 0,
      })
    }

    // Validate and set chart data
    if (chartsRes && chartsRes.data) {
      setChartData({
        servicesByStatus: Array.isArray(chartsRes.data.servicesByStatus) ? chartsRes.data.servicesByStatus : [],
        revenueData: Array.isArray(chartsRes.data.monthlyRevenue) ? chartsRes.data.monthlyRevenue : [],
        serviceTypes: Array.isArray(chartsRes.data.serviceTypes) ? chartsRes.data.serviceTypes : [],
      })
    }
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    setError(error.message || 'Failed to load dashboard data. Please check your connection and try again.')
    // Set default values on error
    setStats({
      totalVehicles: 0,
      totalServices: 0,
      pendingServices: 0,
      totalRevenue: 0,
    })
    setChartData({
      servicesByStatus: [],
      revenueData: [],
      serviceTypes: [],
    })
  } finally {
    setLoading(false)
  }
}

// Chart Options for a clean stock-like look
// Chart Options for a clean stock-like look
const commonOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'index',
    intersect: false,
  },
  // Add padding so the point doesn't touch the very edge
  layout: {
    padding: {
      left: 10,
      right: 10,
      top: 10,
      bottom: 10
    }
  },
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#1f2937',
      titleColor: '#f3f4f6',
      bodyColor: '#e5e7eb',
      borderColor: '#374151',
      borderWidth: 1,
      padding: 12,
      titleFont: { family: "'Inter', sans-serif", size: 14, weight: '600' },
      bodyFont: { family: "'Inter', sans-serif", size: 14 },
      displayColors: false,
      callbacks: {
        label: (context) => `Revenue: ₹${context.raw.toLocaleString()}`
      }
    }
  },
  scales: {
    x: {
      // Remove 'offset: true' to stop centering single points
      grid: { display: false, drawBorder: false },
      ticks: {
        font: { family: "'Inter', sans-serif", size: 11 },
        color: '#94a3b8',
        maxRotation: 0,
        autoSkip: true,
        maxTicksLimit: 6
      },
      border: { display: false }
    },
    y: {
      display: true, 
      position: 'right',
      grid: { 
        color: '#f1f5f9', 
        drawBorder: false 
      },
      ticks: {
        font: { family: "'Inter', sans-serif", size: 11 },
        color: '#94a3b8',
        callback: (value) => `₹${value}`
      },
      border: { display: false }
    }
  }
}
const statusChartData = {
  labels: chartData.servicesByStatus?.map((item) => item?.status || '') || [],
  datasets: [
    {
      label: 'Services',
      data: chartData.servicesByStatus?.map((item) => Number(item?.count) || 0) || [],
      backgroundColor: ['#3b82f6', '#f59e0b', '#10b981'], // Blue, Amber, Emerald
      borderRadius: 8,
      barThickness: 48,
    },
  ],
}

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Labels now come pre-formatted from backend as 'label'

const revenueChartData = {
  labels: chartData.revenueData?.map(item => item.label) || [],
  datasets: [
    {
      label: 'Revenue',
      data: chartData.revenueData?.map((item) => Number(item?.revenue) || 0) || [],
      borderColor: '#f43f5e',
      borderWidth: 2,
      backgroundColor: (context) => {
        const ctx = context.chart.ctx;
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, 'rgba(244, 63, 94, 0.2)');
        gradient.addColorStop(1, 'rgba(244, 63, 94, 0)');
        return gradient;
      },
      fill: true,
      tension: 0.4, // Increased slightly for smoother curves
      
      // --- THE FIX STARTS HERE ---
      // Dynamically set radius: Show a dot if it's a single point, hide if it's a line
      pointRadius: (ctx) => {
        const points = ctx.chart.data.datasets[0].data;
        return points.length === 1 ? 6 : 0;
      },
      pointBackgroundColor: '#f43f5e', // Make the dot red
      pointBorderColor: '#fff',        // White border for the dot
      pointBorderWidth: 2,
      pointHoverRadius: 8,             // Larger on hover
      // --- THE FIX ENDS HERE ---
    },
  ],
}

const serviceTypesChartData = {
  labels: chartData.serviceTypes?.map((item) => item?.service_type || '') || [],
  datasets: [
    {
      label: 'Count',
      data: chartData.serviceTypes?.map((item) => Number(item?.total) || 0) || [],
      backgroundColor: [
        '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#EF4444', '#06B6D4', '#84CC16'
      ],
      borderWidth: 0,
    },
  ],
}

if (loading) {
  return (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
    </div>
  )
}

const StatCard = ({ title, value, icon: Icon, colorClass, trend }) => (
  <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-slate-500 text-base font-medium mb-2">{title}</p>
        <h3 className="text-4xl font-bold text-slate-900">{value}</h3>
        {trend && (
          <div className="flex items-center mt-3 text-sm font-medium text-emerald-600">
            <TrendingUp size={16} className="mr-1.5" />
            <span>+12.5% from last month</span>
          </div>
        )}
      </div>
      <div className={`p-4 rounded-xl ${colorClass} bg-opacity-10`}>
        <Icon size={32} className={colorClass.replace('bg-', 'text-')} />
      </div>
    </div>
  </div>
)

return (
  <div>
    <div className="mb-10">
      <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
      <p className="text-slate-500 text-base mt-2">Welcome back, here's what's happening today.</p>
    </div>

    {/* Error Message */}
    {error && (
      <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-6 py-4 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <strong className="font-semibold">Error loading dashboard data:</strong>
            <p className="mt-1">{error}</p>
          </div>
          <button
            onClick={() => {
              setError(null)
              fetchData()
            }}
            className="ml-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )}

    {/* Stats Cards */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
      <StatCard
        title="Total Vehicles"
        value={stats.totalVehicles}
        icon={Car}
        colorClass="bg-blue-500 text-blue-600"
      />
      <StatCard
        title="Total Services"
        value={stats.totalServices}
        icon={Wrench}
        colorClass="bg-purple-500 text-purple-600"
      />
      <StatCard
        title="Pending Services"
        value={stats.pendingServices}
        icon={Clock}
        colorClass="bg-amber-500 text-amber-600"
      />
      <StatCard
        title="Total Revenue"
        value={`₹${stats.totalRevenue.toLocaleString()}`}
        icon={IndianRupee}
        colorClass="bg-emerald-500 text-emerald-600"
        
      />
    </div>

    {/* Charts Grid - Expanded to fill page */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      {/* Services by Status */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 mb-8">Service Status Distribution</h2>
        <div className="h-80">
          {chartData.servicesByStatus.length > 0 ? (
            <Bar data={statusChartData} options={commonOptions} />
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400">No data available</div>
          )}
        </div>
      </div>

      {/* Service Types */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 mb-8">Service Types</h2>
        <div className="h-80 flex justify-center">
          {chartData.serviceTypes.length > 0 ? (
            <Doughnut
              data={serviceTypesChartData}
              options={{
                ...commonOptions,
                cutout: '70%',
                plugins: { ...commonOptions.plugins, legend: { position: 'right', labels: { padding: 24, font: { size: 14 } } } }
              }}
            />
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400">No data available</div>
          )}
        </div>
      </div>
    </div>

    {/* Revenue Chart - Full Width */}
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Revenue Trends</h2>
          {chartData.revenueData?.length > 0 && (
            <p className="text-sm text-slate-500 mt-1">
              Latest: ₹{parseFloat(chartData.revenueData[chartData.revenueData.length - 1].revenue).toLocaleString()}
            </p>
          )}
        </div>
        <div className="flex bg-slate-100/80 p-1 rounded-lg">
          {[
            { label: '1W', value: '1w' },
            { label: '1M', value: '1m' },
            { label: '1Y', value: '1y' }
          ].map((range) => (
            <button
              key={range.value}
              onClick={() => setTimeRange(range.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                timeRange === range.value
                  ? 'bg-white text-slate-900 shadow-sm ring-1 ring-black/5'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>
      <div className="h-[400px]">
        {chartData.revenueData && chartData.revenueData.length > 0 ? (
          <Line data={revenueChartData} options={commonOptions} />
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400">No data available for this range</div>
        )}
      </div>
    </div>
  </div>
)
}

export default Dashboard

