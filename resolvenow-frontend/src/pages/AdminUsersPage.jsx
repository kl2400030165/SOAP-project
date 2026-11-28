import { useState, useEffect } from 'react'
import { Users, Shield, User, Search, Mail, Hash } from 'lucide-react'
import { authAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import './AdminUsersPage.css'

function AdminUsersPage() {
  const { isAdmin } = useAuth()
  const navigate = useNavigate()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!isAdmin) { navigate('/dashboard'); return }
    authAPI.getAllUsers()
      .then(res => setUsers(res.data || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false))
  }, [isAdmin, navigate])

  const filtered = users.filter(u =>
    !search ||
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  const adminCount = users.filter(u => u.role === 'ADMIN').length
  const userCount = users.filter(u => u.role === 'USER').length

  if (loading) return <div className="loading-overlay"><div className="spinner" /></div>

  return (
    <div className="admin-users-page">
      <div className="page-header">
        <div>
          <h1>User Management</h1>
          <p className="text-secondary text-sm mt-1">{users.length} total users</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-3 gap-4 mb-6">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            <Users size={22} color="white" />
          </div>
          <div>
            <div className="stat-value">{users.length}</div>
            <div className="stat-label">Total Users</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8b5cf6, #6366f1)' }}>
            <Shield size={22} color="white" />
          </div>
          <div>
            <div className="stat-value">{adminCount}</div>
            <div className="stat-label">Admins</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }}>
            <User size={22} color="white" />
          </div>
          <div>
            <div className="stat-value">{userCount}</div>
            <div className="stat-label">Regular Users</div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="admin-search mb-6">
        <Search size={16} className="admin-search-icon" />
        <input
          type="text"
          placeholder="Search users by name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="form-input"
          style={{ paddingLeft: '2.5rem' }}
        />
      </div>

      {/* Users table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th><Hash size={13} /> ID</th>
              <th><User size={13} /> Name</th>
              <th><Mail size={13} /> Email</th>
              <th><Shield size={13} /> Role</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  No users found
                </td>
              </tr>
            ) : (
              filtered.map(u => (
                <tr key={u.id}>
                  <td>
                    <span className="font-mono text-xs text-muted">#{u.id}</span>
                  </td>
                  <td>
                    <div className="user-row">
                      <div className="user-row-avatar">
                        {u.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <span className="font-semibold text-sm">{u.name}</span>
                    </div>
                  </td>
                  <td className="text-sm">{u.email}</td>
                  <td>
                    {u.role === 'ADMIN'
                      ? <span className="badge badge-admin"><Shield size={10} /> Admin</span>
                      : <span className="badge badge-user"><User size={10} /> User</span>
                    }
                  </td>
                  <td className="text-xs text-muted">
                    {u.createdAt
                      ? formatDistanceToNow(new Date(u.createdAt), { addSuffix: true })
                      : 'N/A'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminUsersPage
