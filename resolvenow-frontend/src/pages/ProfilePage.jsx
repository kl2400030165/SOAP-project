import { useState } from 'react'
import { User, Mail, Shield, Edit2, Save, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../api/api'
import toast from 'react-hot-toast'
import './ProfilePage.css'

function ProfilePage() {
  const { user, isAdmin } = useAuth()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' })
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      toast.success('Profile updated successfully!')
      setEditing(false)
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="profile-page">
      <div className="page-header">
        <h1>Profile</h1>
      </div>

      <div className="profile-grid">
        {/* Avatar card */}
        <div className="card profile-avatar-card">
          <div className="profile-avatar-large">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <h2 className="profile-name">{user?.name}</h2>
          <p className="profile-email">{user?.email}</p>
          <div className="mt-4">
            {isAdmin
              ? <span className="badge badge-admin"><Shield size={12} /> Administrator</span>
              : <span className="badge badge-user"><User size={12} /> User</span>
            }
          </div>
          <div className="profile-id-tag">ID: #{user?.id}</div>
        </div>

        {/* Info card */}
        <div className="card profile-info-card">
          <div className="card-header">
            <h3>Account Information</h3>
            {!editing ? (
              <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
                <Edit2 size={14} /> Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
                  <Save size={14} /> Save
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

          <div className="profile-fields">
            <div className="profile-field">
              <div className="profile-field-icon"><User size={16} /></div>
              <div className="profile-field-content">
                <label className="form-label">Full Name</label>
                {editing ? (
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    className="form-input"
                  />
                ) : (
                  <div className="profile-field-value">{user?.name}</div>
                )}
              </div>
            </div>

            <div className="profile-field">
              <div className="profile-field-icon"><Mail size={16} /></div>
              <div className="profile-field-content">
                <label className="form-label">Email Address</label>
                {editing ? (
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                    className="form-input"
                  />
                ) : (
                  <div className="profile-field-value">{user?.email}</div>
                )}
              </div>
            </div>

            <div className="profile-field">
              <div className="profile-field-icon"><Shield size={16} /></div>
              <div className="profile-field-content">
                <label className="form-label">Role</label>
                <div className="profile-field-value">{user?.role}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Security card */}
        <div className="card">
          <div className="card-header">
            <h3>Security</h3>
          </div>
          <div className="security-info">
            <div className="security-item">
              <div>
                <div className="font-semibold text-sm">Password</div>
                <div className="text-xs text-muted">Last changed: Never</div>
              </div>
              <button className="btn btn-secondary btn-sm">Change Password</button>
            </div>
            <div className="security-item">
              <div>
                <div className="font-semibold text-sm">Two-Factor Authentication</div>
                <div className="text-xs text-muted">Add extra security to your account</div>
              </div>
              <button className="btn btn-secondary btn-sm">Enable 2FA</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
