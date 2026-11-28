import { useState, useEffect } from 'react'
import { ClipboardList, User, Building2, Clock, CheckCircle, Zap } from 'lucide-react'
import { assignmentsAPI, complaintsAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import './AssignmentsPage.css'

const STATUS_COLORS = {
  ASSIGNED: 'badge-open',
  IN_PROGRESS: 'badge-in-progress',
  RESOLVED: 'badge-resolved',
  ESCALATED: 'badge-escalated',
  REASSIGNED: 'badge-closed',
}

function AssignmentsPage() {
  const { isAdmin, user } = useAuth()
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [autoAssigning, setAutoAssigning] = useState(null)
  const [unassignedComplaints, setUnassignedComplaints] = useState([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await assignmentsAPI.getAll()
        setAssignments(res.data || [])

        if (isAdmin) {
          // Fetch unassigned open complaints
          const cRes = await complaintsAPI.getAll({ status: 'OPEN' })
          const allComplaints = Array.isArray(cRes.data) ? cRes.data : cRes.data.content || []
          const assignedIds = new Set((res.data || []).map(a => a.complaintId))
          setUnassignedComplaints(allComplaints.filter(c => !assignedIds.has(c.id)))
        }
      } catch (err) {
        console.error('Error fetching assignments:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [isAdmin])

  const handleAutoAssign = async (complaint) => {
    setAutoAssigning(complaint.id)
    try {
      const res = await assignmentsAPI.autoAssign({
        complaintId: complaint.id,
        category: complaint.category,
      })
      setAssignments(prev => [...prev, res.data])
      setUnassignedComplaints(prev => prev.filter(c => c.id !== complaint.id))
      toast.success(`Complaint #${complaint.id} assigned to ${res.data.agentName}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Auto-assign failed')
    } finally {
      setAutoAssigning(null)
    }
  }

  const handleStatusUpdate = async (assignmentId, status) => {
    try {
      const res = await assignmentsAPI.updateStatus(assignmentId, { status })
      setAssignments(prev => prev.map(a => a.id === assignmentId ? res.data : a))
      toast.success('Assignment status updated')
    } catch {
      toast.error('Failed to update status')
    }
  }

  if (loading) return <div className="loading-overlay"><div className="spinner" /></div>

  return (
    <div className="assignments-page">
      <div className="page-header">
        <div>
          <h1>Assignments</h1>
          <p className="text-secondary text-sm mt-1">{assignments.length} total assignments</p>
        </div>
      </div>

      {/* Unassigned complaints (Admin only) */}
      {isAdmin && unassignedComplaints.length > 0 && (
        <div className="card unassigned-section">
          <div className="card-header">
            <h3 className="flex items-center gap-2">
              <Clock size={18} style={{ color: 'var(--warning)' }} />
              Unassigned Complaints ({unassignedComplaints.length})
            </h3>
          </div>
          <div className="unassigned-list">
            {unassignedComplaints.map(c => (
              <div key={c.id} className="unassigned-item">
                <div>
                  <span className="font-semibold text-sm">#{c.id} – {c.title}</span>
                  <span className="text-xs text-muted ml-2">({c.category})</span>
                </div>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => handleAutoAssign(c)}
                  disabled={autoAssigning === c.id}
                >
                  {autoAssigning === c.id
                    ? <div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />
                    : <Zap size={14} />
                  }
                  Auto-Assign
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Assignments list */}
      {assignments.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><ClipboardList size={32} /></div>
            <p className="empty-title">No assignments yet</p>
            <p className="empty-description">Assignments will appear here when complaints are routed to agents</p>
          </div>
        </div>
      ) : (
        <div className="assignments-grid">
          {assignments.map(a => (
            <div key={a.id} className="assignment-card card">
              <div className="assignment-card-header">
                <div>
                  <div className="text-xs text-muted">Complaint #{a.complaintId}</div>
                  <div className="font-semibold text-sm mt-1">{a.complaintCategory}</div>
                </div>
                <span className={`badge ${STATUS_COLORS[a.status] || 'badge-open'}`}>
                  {a.status}
                </span>
              </div>

              <div className="divider" style={{ margin: '0.75rem 0' }} />

              <div className="assignment-agent-info">
                <div className="assignment-agent-avatar">
                  {a.agentName?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold text-sm flex items-center gap-1">
                    <User size={13} /> {a.agentName}
                  </div>
                  <div className="text-xs text-muted flex items-center gap-1 mt-1">
                    <Building2 size={12} /> {a.department?.replace('_', ' ')}
                  </div>
                </div>
              </div>

              {a.notes && (
                <p className="assignment-notes text-xs text-muted">{a.notes}</p>
              )}

              <div className="assignment-footer">
                <span className="text-xs text-muted flex items-center gap-1">
                  <Clock size={11} />
                  {a.createdAt ? formatDistanceToNow(new Date(a.createdAt), { addSuffix: true }) : 'recently'}
                </span>
                {isAdmin && a.status !== 'RESOLVED' && (
                  <select
                    className="form-select assignment-status-select"
                    value={a.status}
                    onChange={(e) => handleStatusUpdate(a.id, e.target.value)}
                  >
                    {['ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'ESCALATED'].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                )}
                {a.status === 'RESOLVED' && (
                  <span className="text-xs flex items-center gap-1" style={{ color: 'var(--success)' }}>
                    <CheckCircle size={12} /> Resolved
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AssignmentsPage
