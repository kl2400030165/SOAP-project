import { useState, useEffect, useRef } from 'react'
import { Bell, CheckCheck, Trash2, Wifi, WifiOff } from 'lucide-react'
import { notificationsAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import './NotificationsPage.css'

const TYPE_ICONS = {
  COMPLAINT_SUBMITTED: '📝',
  COMPLAINT_ASSIGNED: '👤',
  COMPLAINT_STATUS_UPDATED: '🔄',
  COMPLAINT_RESOLVED: '✅',
  COMPLAINT_ESCALATED: '⚠️',
  GENERAL: '💬',
  SYSTEM: '⚙️',
}

function NotificationsPage() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [sseConnected, setSseConnected] = useState(false)
  const eventSourceRef = useRef(null)

  useEffect(() => {
    if (!user?.id) return

    const fetch = async () => {
      try {
        const res = await notificationsAPI.getUserNotifications(user.id)
        setNotifications(res.data || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetch()

    // SSE real-time
    const es = notificationsAPI.subscribeSSE(user.id)
    es.addEventListener('connected', () => setSseConnected(true))
    es.addEventListener('notification', (e) => {
      try {
        const notif = JSON.parse(e.data)
        setNotifications(prev => [notif, ...prev])
        toast(`🔔 ${notif.title}`, { duration: 5000 })
      } catch {}
    })
    es.onerror = () => setSseConnected(false)
    eventSourceRef.current = es

    return () => es.close()
  }, [user])

  const markAsRead = async (id) => {
    try {
      const res = await notificationsAPI.markAsRead(id)
      setNotifications(prev => prev.map(n => n.id === id ? res.data : n))
    } catch {
      toast.error('Failed to mark as read')
    }
  }

  const markAllRead = async () => {
    try {
      await notificationsAPI.markAllAsRead(user.id)
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
      toast.success('All notifications marked as read')
    } catch {
      toast.error('Failed to mark all as read')
    }
  }

  const deleteNotif = async (id) => {
    try {
      await notificationsAPI.delete(id)
      setNotifications(prev => prev.filter(n => n.id !== id))
    } catch {
      toast.error('Failed to delete notification')
    }
  }

  const unreadCount = notifications.filter(n => !n.read).length

  if (loading) return <div className="loading-overlay"><div className="spinner" /></div>

  return (
    <div className="notifications-page">
      <div className="page-header">
        <div>
          <h1 className="flex items-center gap-2">
            Notifications
            {unreadCount > 0 && (
              <span className="notif-unread-badge">{unreadCount}</span>
            )}
          </h1>
          <p className="text-secondary text-sm mt-1">
            {unreadCount} unread of {notifications.length} total
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`sse-indicator ${sseConnected ? 'sse-connected' : 'sse-disconnected'}`}>
            {sseConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
            {sseConnected ? 'Live' : 'Disconnected'}
          </div>
          {unreadCount > 0 && (
            <button className="btn btn-secondary btn-sm" onClick={markAllRead}>
              <CheckCheck size={16} /> Mark all read
            </button>
          )}
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><Bell size={32} /></div>
            <p className="empty-title">No notifications</p>
            <p className="empty-description">You're all caught up! Notifications will appear here.</p>
          </div>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map(n => (
            <div
              key={n.id}
              className={`notification-item ${!n.read ? 'notification-item--unread' : ''}`}
              onClick={() => !n.read && markAsRead(n.id)}
            >
              <div className="notification-icon">
                {TYPE_ICONS[n.type] || '🔔'}
              </div>
              <div className="notification-body">
                <div className="notification-title">
                  {n.title}
                  {!n.read && <span className="notification-dot" />}
                </div>
                <p className="notification-message">{n.message}</p>
                <div className="notification-meta">
                  <span className="text-xs text-muted">
                    {n.createdAt
                      ? formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })
                      : 'recently'}
                  </span>
                  <span className="badge" style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem' }}>
                    {n.type?.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>
              <div className="notification-actions">
                {!n.read && (
                  <button
                    className="btn btn-ghost btn-sm"
                    title="Mark as read"
                    onClick={(e) => { e.stopPropagation(); markAsRead(n.id) }}
                  >
                    <CheckCheck size={15} />
                  </button>
                )}
                <button
                  className="btn btn-ghost btn-sm"
                  title="Delete"
                  onClick={(e) => { e.stopPropagation(); deleteNotif(n.id) }}
                  style={{ color: 'var(--danger)' }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default NotificationsPage
