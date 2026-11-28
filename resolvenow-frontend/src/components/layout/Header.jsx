import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Bell, Search, Menu } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { notificationsAPI } from '../../api/api'
import './Header.css'

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/complaints': 'Complaints',
  '/complaints/new': 'New Complaint',
  '/assignments': 'Assignments',
  '/notifications': 'Notifications',
  '/profile': 'Profile',
  '/admin/users': 'User Management',
}

function Header() {
  const { user } = useAuth()
  const location = useLocation()
  const [unreadCount, setUnreadCount] = useState(0)

  const pageTitle = pageTitles[location.pathname] ||
    (location.pathname.startsWith('/complaints/') ? 'Complaint Detail' : 'ResolveNow')

  useEffect(() => {
    if (user?.id) {
      notificationsAPI.getUnreadCount(user.id)
        .then(res => setUnreadCount(res.data.count || 0))
        .catch(() => {})
    }
  }, [user, location.pathname])

  return (
    <header className="header">
      <div className="header-left">
        <button className="header-menu-btn hide-desktop">
          <Menu size={20} />
        </button>
        <div>
          <h2 className="header-title">{pageTitle}</h2>
          <p className="header-breadcrumb">
            ResolveNow / {pageTitle}
          </p>
        </div>
      </div>

      <div className="header-right">
        <div className="header-search">
          <Search size={16} className="header-search-icon" />
          <input
            type="text"
            placeholder="Search complaints..."
            className="header-search-input"
          />
        </div>

        <a href="/notifications" className="header-notif-btn" title="Notifications">
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="header-notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
          )}
        </a>

        <div className="header-avatar" title={user?.email}>
          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
        </div>
      </div>
    </header>
  )
}

export default Header
