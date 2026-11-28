import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  MessageSquare, CheckCircle, Clock, AlertTriangle,
  TrendingUp, Plus, ArrowRight, Activity
} from 'lucide-react'
import { complaintsAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { formatDistanceToNow } from 'date-fns'
import './DashboardPage.css'

function StatCard({ icon: Icon, value, label, color, gradient }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: gradient }}>
        <Icon size={22} color="white" />
      </div>
      <div>
        <div className="stat-value" style={{ color }}>{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  )
}

function StatusBadge({ status }) {
  const map = {
    OPEN: 'badge-open',
    IN_PROGRESS: 'badge-in-progress',
    RESOLVED: 'badge-resolved',
    CLOSED: 'badge-closed',
    ESCALATED: 'badge-escalated',
  }
  return <span className={`badge ${map[status] || 'badge-open'}`}>{status?.replace('_', ' ')}</span>
}

function PriorityBadge({ priority }) {
  const map = {
    LOW: 'badge-low',
    MEDIUM: 'badge-medium',
    HIGH: 'badge-high',
    CRITICAL: 'badge-critical',
  }
  return <span className={`badge ${map[priority] || 'badge-medium'}`}>{priority}</span>
}

function DashboardPage() {
  const { user, isAdmin } = useAuth()
  const [stats, setStats] = useState(null)
  const [recentComplaints, setRecentComplaints] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, complaintsRes] = await Promise.all([
          complaintsAPI.getStats(),
          isAdmin ? complaintsAPI.getAll({ size: 5, sort: 'createdAt,desc' }) : complaintsAPI.getMyComplaints(),
        ])
        setStats(statsRes.data)
        const complaints = isAdmin
          ? (complaintsRes.data.content || complaintsRes.data || []).slice(0, 5)
          : (complaintsRes.data || []).slice(0, 5)
        setRecentComplaints(complaints)
      } catch (err) {
        console.error('Dashboard load error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [isAdmin])

  if (loading) {
    return (
      <div className="loading-overlay">
        <div className="spinner" />
      </div>
    )
  }

  return (
    <div className="dashboard">
      {/* Welcome banner */}
      <div className="dashboard-welcome">
        <div className="dashboard-welcome-text">
          <h1>Welcome back, {user?.name?.split(' ')[0] || 'there'} 👋</h1>
          <p>Here's what's happening with your complaints today.</p>
        </div>
        <Link to="/complaints/new" className="btn btn-primary">
          <Plus size={18} />
          New Complaint
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-4 gap-4 mb-8">
        <StatCard
          icon={MessageSquare}
          value={stats?.total || 0}
          label="Total Complaints"
          color="var(--primary-light)"
          gradient="linear-gradient(135deg, #6366f1, #8b5cf6)"
        />
        <StatCard
          icon={Clock}
          value={stats?.open || 0}
          label="Open"
          color="#38bdf8"
          gradient="linear-gradient(135deg, #0ea5e9, #0284c7)"
        />
        <StatCard
          icon={TrendingUp}
          value={stats?.inProgress || 0}
          label="In Progress"
          color="#fbbf24"
          gradient="linear-gradient(135deg, #f59e0b, #d97706)"
        />
        <StatCard
          icon={CheckCircle}
          value={stats?.resolved || 0}
          label="Resolved"
          color="#34d399"
          gradient="linear-gradient(135deg, #10b981, #059669)"
        />
      </div>

      <div className="dashboard-grid">
        {/* Recent complaints */}
        <div className="card dashboard-complaints-card">
          <div className="card-header">
            <h3 className="flex items-center gap-2">
              <Activity size={18} style={{ color: 'var(--primary-light)' }} />
              Recent Complaints
            </h3>
            <Link to="/complaints" className="btn btn-ghost btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>

          {recentComplaints.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <MessageSquare size={32} />
              </div>
              <p className="empty-title">No complaints yet</p>
              <p className="empty-description">Submit your first complaint to get started</p>
              <Link to="/complaints/new" className="btn btn-primary btn-sm mt-4">
                <Plus size={16} /> New Complaint
              </Link>
            </div>
          ) : (
            <div className="complaints-list">
              {recentComplaints.map(complaint => (
                <Link key={complaint.id} to={`/complaints/${complaint.id}`} className="complaint-row">
                  <div className="complaint-row-main">
                    <div className="complaint-row-title">{complaint.title}</div>
                    <div className="complaint-row-meta">
                      <span className="text-xs text-muted">#{complaint.id}</span>
                      <span className="text-xs text-muted">•</span>
                      <span className="text-xs text-muted">
                        {complaint.createdAt
                          ? formatDistanceToNow(new Date(complaint.createdAt), { addSuffix: true })
                          : 'recently'}
                      </span>
                    </div>
                  </div>
                  <div className="complaint-row-badges">
                    <PriorityBadge priority={complaint.priority} />
                    <StatusBadge status={complaint.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="dashboard-right-col">
          <div className="card">
            <div className="card-header">
              <h3>Quick Actions</h3>
            </div>
            <div className="quick-actions">
              <Link to="/complaints/new" className="quick-action-item">
                <div className="quick-action-icon" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                  <Plus size={20} />
                </div>
                <div>
                  <div className="quick-action-title">Submit Complaint</div>
                  <div className="quick-action-desc">Report a new issue</div>
                </div>
              </Link>
              <Link to="/complaints" className="quick-action-item">
                <div className="quick-action-icon" style={{ background: 'linear-gradient(135deg, #0ea5e9, #0284c7)' }}>
                  <MessageSquare size={20} />
                </div>
                <div>
                  <div className="quick-action-title">View Complaints</div>
                  <div className="quick-action-desc">Track your submissions</div>
                </div>
              </Link>
              {isAdmin && (
                <Link to="/assignments" className="quick-action-item">
                  <div className="quick-action-icon" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <div className="quick-action-title">Manage Assignments</div>
                    <div className="quick-action-desc">Route & assign tickets</div>
                  </div>
                </Link>
              )}
            </div>
          </div>

          {/* Status breakdown */}
          {stats && (
            <div className="card">
              <div className="card-header">
                <h3>Status Overview</h3>
              </div>
              <div className="status-breakdown">
                {[
                  { label: 'Open', value: stats.open, total: stats.total, color: '#6366f1' },
                  { label: 'In Progress', value: stats.inProgress, total: stats.total, color: '#f59e0b' },
                  { label: 'Resolved', value: stats.resolved, total: stats.total, color: '#10b981' },
                  { label: 'Closed', value: stats.closed, total: stats.total, color: '#64748b' },
                ].map(({ label, value, total, color }) => (
                  <div key={label} className="status-row">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-secondary">{label}</span>
                      <span className="text-sm font-semibold text-primary">{value || 0}</span>
                    </div>
                    <div className="status-bar-bg">
                      <div
                        className="status-bar-fill"
                        style={{
                          width: `${total ? Math.round(((value || 0) / total) * 100) : 0}%`,
                          background: color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DashboardPage
