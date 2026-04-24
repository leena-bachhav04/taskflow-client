import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'
import { useStats } from '../hooks/useStats'
import { useAuth } from '../context/AuthContext'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
)

export default function Dashboard() {
  const { user } = useAuth()
  const { stats, loading } = useStats()

  const weeklyChartData = {
    labels: stats?.weeklyData?.map(d => {
      const date = new Date(d.date)
      return date.toLocaleDateString('en-US', { weekday: 'short' })
    }) || [],
    datasets: [{
      label: 'Completed Tasks',
      data: stats?.weeklyData?.map(d => d.count) || [],
      backgroundColor: '#371D10',
      borderRadius: 6
    }]
  }

  const monthlyChartData = {
    labels: stats?.monthlyData?.slice(-14).map(d => {
      const date = new Date(d.date)
      return `${date.getMonth() + 1}/${date.getDate()}`
    }) || [],
    datasets: [{
      label: 'Completed Tasks',
      data: stats?.monthlyData?.slice(-14).map(d => d.count) || [],
      borderColor: '#371D10',
      backgroundColor: 'rgba(55, 29, 16, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 4
    }]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1 }
      }
    }
  }

  if (loading) {
    return <div className="loading-screen">Loading dashboard...</div>
  }

  return (
    <div>
      <div className="dashboard-header">
        <h1>Welcome back, {user?.name?.split(' ')[0]}!</h1>
        <p>Here's an overview of your task activity</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Total Tasks</span>
            <div className="stat-card-icon blue">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 11l3 3L22 4"/>
                <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
              </svg>
            </div>
          </div>
          <div className="stat-card-value">{stats?.totalTasks || 0}</div>
          <div className="stat-card-sub">tasks created</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Completed</span>
            <div className="stat-card-icon green">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
            </div>
          </div>
          <div className="stat-card-value">{stats?.completedTasks || 0}</div>
          <div className="stat-card-sub">{stats?.completedPercentage || 0}% completion rate</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Pending</span>
            <div className="stat-card-icon orange">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
            </div>
          </div>
          <div className="stat-card-value">{stats?.pendingTasks || 0}</div>
          <div className="stat-card-sub">tasks remaining</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Due Today</span>
            <div className="stat-card-icon blue">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
            </div>
          </div>
          <div className="stat-card-value">{stats?.dueTodayTasks || 0}</div>
          <div className="stat-card-sub">tasks due today</div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Weekly Completion</h3>
          <div style={{ height: '250px' }}>
            <Bar data={weeklyChartData} options={chartOptions} />
          </div>
        </div>

        <div className="chart-card">
          <h3>Monthly Trend</h3>
          <div style={{ height: '250px' }}>
            <Line data={monthlyChartData} options={chartOptions} />
          </div>
        </div>
      </div>

      <div style={{ marginTop: '24px', textAlign: 'center' }}>
        <Link to="/tasks" className="btn btn-primary">View All Tasks</Link>
      </div>
    </div>
  )
}