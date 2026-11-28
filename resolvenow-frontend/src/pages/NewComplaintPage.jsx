import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Send, AlertCircle } from 'lucide-react'
import { complaintsAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import './NewComplaintPage.css'

const CATEGORIES = ['TECHNICAL', 'BILLING', 'GENERAL', 'PRODUCT', 'SERVICE', 'OTHER']
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']

function NewComplaintPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'GENERAL',
    priority: 'MEDIUM',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.description.trim()) {
      setError('Please fill in all required fields.')
      return
    }
    setLoading(true)
    try {
      const res = await complaintsAPI.create({
        ...form,
        userId: user?.id,
      })
      toast.success('Complaint submitted successfully!')
      navigate(`/complaints/${res.data.id}`)
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit complaint'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="new-complaint-page">
      <div className="new-complaint-header">
        <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>
        <div>
          <h1>Submit New Complaint</h1>
          <p className="text-secondary text-sm mt-1">
            Fill in the details below and we'll get back to you shortly.
          </p>
        </div>
      </div>

      <div className="new-complaint-grid">
        <div className="card new-complaint-card">
          {error && (
            <div className="alert alert-error mb-4">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Title <span style={{ color: 'var(--danger)' }}>*</span></label>
              <input
                id="complaint-title"
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                className="form-input"
                placeholder="Brief summary of your issue..."
                maxLength={200}
                required
              />
              <span className="text-xs text-muted">{form.title.length}/200</span>
            </div>

            <div className="form-group">
              <label className="form-label">Description <span style={{ color: 'var(--danger)' }}>*</span></label>
              <textarea
                id="complaint-description"
                name="description"
                value={form.description}
                onChange={handleChange}
                className="form-textarea"
                placeholder="Describe your issue in detail..."
                rows={6}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  id="complaint-category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="form-select"
                >
                  {CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Priority</label>
                <select
                  id="complaint-priority"
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  className="form-select"
                >
                  {PRIORITIES.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="new-complaint-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/complaints')}
              >
                Cancel
              </button>
              <button
                id="submit-complaint-btn"
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Submitting...</>
                ) : (
                  <><Send size={16} /> Submit Complaint</>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Info panel */}
        <div className="new-complaint-info">
          <div className="card">
            <h3 className="mb-4">Priority Guide</h3>
            <div className="priority-guide">
              {[
                { level: 'LOW', desc: 'Minor issue, no immediate impact', color: '#10b981' },
                { level: 'MEDIUM', desc: 'Moderate impact on operations', color: '#f59e0b' },
                { level: 'HIGH', desc: 'Significant impact, needs prompt attention', color: '#ef4444' },
                { level: 'CRITICAL', desc: 'Severe impact, immediate response needed', color: '#dc2626' },
              ].map(({ level, desc, color }) => (
                <div key={level} className="priority-guide-item">
                  <div className="priority-guide-dot" style={{ background: color }} />
                  <div>
                    <div className="font-semibold text-sm">{level}</div>
                    <div className="text-xs text-muted">{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="mb-4">What Happens Next?</h3>
            <div className="what-next-list">
              {[
                { step: '1', text: 'Your complaint is reviewed and categorized' },
                { step: '2', text: 'An agent is automatically assigned based on category' },
                { step: '3', text: 'You receive real-time status notifications' },
                { step: '4', text: 'Complaint is resolved and closed' },
              ].map(({ step, text }) => (
                <div key={step} className="what-next-item">
                  <div className="what-next-step">{step}</div>
                  <p className="text-sm text-secondary">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NewComplaintPage
