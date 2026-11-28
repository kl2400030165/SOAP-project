import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Filter, MessageSquare, ChevronRight } from 'lucide-react'
import { complaintsAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { formatDistanceToNow } from 'date-fns'
import './ComplaintsPage.css'

function StatusBadge({ status }) {
  const map = {
    OPEN: 'badge-open', IN_PROGRESS: 'badge-in-progress',
    RESOLVED: 'badge-resolved', CLOSED: 'badge-closed', ESCALATED: 'badge-escalated',
  }
  return <span className={`badge ${map[status] || 'badge-open'}`}>{status?.replace('_', ' ')}</span>
}

function PriorityBadge({ priority }) {
  const map = {
    LOW: 'badge-low', MEDIUM: 'badge-medium', HIGH: 'badge-high', CRITICAL: 'badge-critical',
  }
  return <span className={`badge ${map[priority] || 'badge-medium'}`}>{priority}</span>
}

function ComplaintsPage() {
  const { isAdmin } = useAuth()
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [priorityFilter, setPriorityFilter] = useState('ALL')

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const res = isAdmin
          ? await complaintsAPI.getAll()
          : await complaintsAPI.getMyComplaints()
        const data = res.data
        setComplaints(Array.isArray(data) ? data : data.content || [])
      } catch (err) {
        console.error('Error fetching complaints:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchComplaints()
  }, [isAdmin])

  const filtered = complaints.filter(c => {
    const matchSearch = !search ||
      c.title?.toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase()) ||
      String(c.id).includes(search)
    const matchStatus = statusFilter === 'ALL' || c.status === statusFilter
    const matchPriority = priorityFilter === 'ALL' || c.priority === priorityFilter
    return matchSearch && matchStatus && matchPriority
  })

  if (loading) return <div className="loading-overlay"><div className="spinner" /></div>

  return (
    <div className="complaints-page">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1>Complaints</h1>
          <p className="text-secondary text-sm mt-1">
            {isAdmin ? `Showing all ${complaints.length} complaints` : `Your ${complaints.length} complaints`}
          </p>
        </div>
        <Link to="/complaints/new" id="new-complaint-btn" className="btn btn-primary">
          <Plus size={18} />
          New Complaint
        </Link>
      </div>

      {/* Filters */}
      <div className="complaints-filters">
        <div className="filter-search">
          <Search size={16} className="filter-search-icon" />
          <input
            type="text"
            placeholder="Search complaints..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>
        <div className="filter-selects">
          <div className="filter-icon-wrap">
            <Filter size={16} />
          </div>
          <select
            className="form-select filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Status</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
            <option value="ESCALATED">Escalated</option>
          </select>
          <select
            className="form-select filter-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="ALL">All Priority</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
        </div>
      </div>

      {/* Complaints list */}
      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><MessageSquare size={32} /></div>
            <p className="empty-title">No complaints found</p>
            <p className="empty-description">
              {search || statusFilter !== 'ALL' || priorityFilter !== 'ALL'
                ? 'Try adjusting your filters'
                : 'Submit your first complaint to get started'}
            </p>
            {!search && statusFilter === 'ALL' && priorityFilter === 'ALL' && (
              <Link to="/complaints/new" className="btn btn-primary btn-sm mt-4">
                <Plus size={16} /> New Complaint
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="complaints-list-container">
          {filtered.map(complaint => (
            <Link key={complaint.id} to={`/complaints/${complaint.id}`} className="complaint-card">
              <div className="complaint-card-top">
                <div className="complaint-card-id">#{complaint.id}</div>
                <div className="complaint-card-badges">
                  <PriorityBadge priority={complaint.priority} />
                  <StatusBadge status={complaint.status} />
                </div>
              </div>
              <h3 className="complaint-card-title">{complaint.title}</h3>
              <p className="complaint-card-desc">{complaint.description}</p>
              <div className="complaint-card-footer">
                <span className="text-xs text-muted">
                  {complaint.category} • {complaint.createdAt
                    ? formatDistanceToNow(new Date(complaint.createdAt), { addSuffix: true })
                    : 'recently'}
                </span>
                <div className="complaint-card-arrow">
                  View <ChevronRight size={14} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default ComplaintsPage
