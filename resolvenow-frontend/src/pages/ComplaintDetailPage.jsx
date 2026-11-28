import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft, Clock, User, Tag, AlertTriangle,
  CheckCircle, MessageSquare, Edit2, Trash2, Zap
} from 'lucide-react'
import { complaintsAPI, assignmentsAPI, notificationsAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { formatDistanceToNow, format } from 'date-fns'
import toast from 'react-hot-toast'
import './ComplaintDetailPage.css'

function StatusBadge({ status }) {
  const map = {
    OPEN: 'badge-open', IN_PROGRESS: 'badge-in-progress',
    RESOLVED: 'badge-resolved', CLOSED: 'badge-closed', ESCALATED: 'badge-escalated',
  }
  return <span className={`badge ${map[status] || 'badge-open'}`}>{status?.replace('_', ' ')}</span>
}

function PriorityBadge({ priority }) {
  const map = { LOW: 'badge-low', MEDIUM: 'badge-medium', HIGH: 'badge-high', CRITICAL: 'badge-critical' }
  return <span className={`badge ${map[priority] || 'badge-medium'}`}>{priority}</span>
}

const STATUS_OPTIONS = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'ESCALATED']

function ComplaintDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const [complaint, setComplaint] = useState(null)
  const [assignment, setAssignment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const eventSourceRef = useRef(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await complaintsAPI.getById(id)
        setComplaint(res.data)
        setNewStatus(res.data.status)
        // Try to fetch assignment
        try {
          const aRes = await assignmentsAPI.getByComplaint(id)
          setAssignment(aRes.data)
        } catch {}
      } catch {
        toast.error('Complaint not found')
        navigate('/complaints')
      } finally {
        setLoading(false)
      }
    }
    fetchData()

    // Subscribe to SSE real-time updates
    if (user?.id) {
      const es = complaintsAPI.getStream(user.id)
      es.addEventListener('complaint-update', (e) => {
        try {
          const updated = JSON.parse(e.data)
          if (updated.id === parseInt(id)) {
            setComplaint(updated)
            setNewStatus(updated.status)
            toast.success('Complaint updated in real-time!')
          }
        } catch {}
      })
      eventSourceRef.current = es
    }

    return () => {
      if (eventSourceRef.current) eventSourceRef.current.close()
    }
  }, [id, user, navigate])

  const handleStatusUpdate = async () => {
    if (newStatus === complaint.status) return
    setUpdating(true)
    try {
      const res = await complaintsAPI.updateStatus(id, { status: newStatus })
      setComplaint(res.data)
      toast.success(`Status updated to ${newStatus.replace('_', ' ')}`)

      // Send notification
      if (complaint.userId) {
        await notificationsAPI.getUserNotifications(complaint.userId).catch(() => {})
      }
    } catch (err) {
      toast.error('Failed to update status')
    } finally {
      setUpdating(false)
    }
  }

  const handleAutoAssign = async () => {
    setUpdating(true)
    try {
      const res = await assignmentsAPI.autoAssign({
        complaintId: complaint.id,
        category: complaint.category,
      })
      setAssignment(res.data)
      toast.success(`Assigned to ${res.data.agentName} (${res.data.department})`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Auto-assign failed')
    } finally {
      setUpdating(false)
    }
  }

  const handleDelete = async () => {
    try {
      await complaintsAPI.delete(id)
      toast.success('Complaint deleted')
      navigate('/complaints')
    } catch {
      toast.error('Failed to delete complaint')
    }
  }

  if (loading) return <div className="loading-overlay"><div className="spinner" /></div>
  if (!complaint) return null

  const canEdit = isAdmin || complaint.userId === user?.id
  const isOwner = complaint.userId === user?.id

  return (
    <div className="detail-page">
      {/* Back button + title */}
      <div className="detail-header">
        <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>
        <div className="detail-title-row">
          <h1 className="detail-title">{complaint.title}</h1>
          <div className="detail-badges">
            <PriorityBadge priority={complaint.priority} />
            <StatusBadge status={complaint.status} />
          </div>
        </div>
        <p className="detail-id text-muted text-sm">Complaint #{complaint.id}</p>
      </div>

      <div className="detail-grid">
        {/* Main content */}
        <div className="detail-main">
          <div className="card">
            <div className="card-header">
              <h3><MessageSquare size={18} style={{ color: 'var(--primary-light)' }} /> Description</h3>
            </div>
            <p className="detail-description">{complaint.description}</p>
          </div>

          {/* Assignment info */}
          {assignment && (
            <div className="card assignment-info-card">
              <div className="card-header">
                <h3><User size={18} style={{ color: 'var(--success)' }} /> Assignment Info</h3>
                <span className="badge badge-resolved">Assigned</span>
              </div>
              <div className="assignment-details">
                <div className="assignment-detail-row">
                  <span className="text-muted text-sm">Agent</span>
                  <span className="font-semibold">{assignment.agentName}</span>
                </div>
                <div className="assignment-detail-row">
                  <span className="text-muted text-sm">Email</span>
                  <span>{assignment.agentEmail}</span>
                </div>
                <div className="assignment-detail-row">
                  <span className="text-muted text-sm">Department</span>
                  <span className="badge badge-in-progress">{assignment.department?.replace('_', ' ')}</span>
                </div>
                <div className="assignment-detail-row">
                  <span className="text-muted text-sm">Assignment Status</span>
                  <span className="font-semibold">{assignment.status}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="detail-sidebar">
          {/* Metadata */}
          <div className="card">
            <div className="card-header">
              <h3>Details</h3>
            </div>
            <div className="detail-meta-list">
              <div className="detail-meta-row">
                <Tag size={15} className="text-muted" />
                <div>
                  <div className="text-xs text-muted">Category</div>
                  <div className="font-medium text-sm">{complaint.category}</div>
                </div>
              </div>
              <div className="detail-meta-row">
                <AlertTriangle size={15} className="text-muted" />
                <div>
                  <div className="text-xs text-muted">Priority</div>
                  <PriorityBadge priority={complaint.priority} />
                </div>
              </div>
              <div className="detail-meta-row">
                <Clock size={15} className="text-muted" />
                <div>
                  <div className="text-xs text-muted">Submitted</div>
                  <div className="font-medium text-sm">
                    {complaint.createdAt
                      ? format(new Date(complaint.createdAt), 'MMM dd, yyyy HH:mm')
                      : 'N/A'}
                  </div>
                </div>
              </div>
              <div className="detail-meta-row">
                <CheckCircle size={15} className="text-muted" />
                <div>
                  <div className="text-xs text-muted">Last Updated</div>
                  <div className="font-medium text-sm">
                    {complaint.updatedAt
                      ? formatDistanceToNow(new Date(complaint.updatedAt), { addSuffix: true })
                      : 'N/A'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Admin actions */}
          {isAdmin && (
            <div className="card">
              <div className="card-header">
                <h3>Admin Actions</h3>
              </div>
              <div className="admin-actions">
                {/* Status update */}
                <div className="form-group">
                  <label className="form-label">Update Status</label>
                  <select
                    className="form-select"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                  >
                    {STATUS_OPTIONS.map(s => (
                      <option key={s} value={s}>{s.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
                <button
                  className="btn btn-primary btn-full"
                  onClick={handleStatusUpdate}
                  disabled={updating || newStatus === complaint.status}
                >
                  {updating ? <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : <Edit2 size={16} />}
                  Update Status
                </button>

                {/* Auto assign */}
                {!assignment && (
                  <button
                    className="btn btn-success btn-full"
                    onClick={handleAutoAssign}
                    disabled={updating}
                  >
                    <Zap size={16} />
                    Auto-Assign Agent
                  </button>
                )}

                {/* Delete */}
                {!deleteConfirm ? (
                  <button
                    className="btn btn-danger btn-full"
                    onClick={() => setDeleteConfirm(true)}
                  >
                    <Trash2 size={16} />
                    Delete Complaint
                  </button>
                ) : (
                  <div className="delete-confirm">
                    <p className="text-sm text-danger text-center mb-4">Are you sure? This cannot be undone.</p>
                    <div className="flex gap-2">
                      <button className="btn btn-danger flex-1" onClick={handleDelete}>Yes, Delete</button>
                      <button className="btn btn-secondary flex-1" onClick={() => setDeleteConfirm(false)}>Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Owner actions */}
          {isOwner && !isAdmin && complaint.status === 'OPEN' && (
            <div className="card">
              <div className="card-header"><h3>Actions</h3></div>
              <div className="admin-actions">
                <Link to={`/complaints/${id}/edit`} className="btn btn-secondary btn-full">
                  <Edit2 size={16} /> Edit Complaint
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ComplaintDetailPage
