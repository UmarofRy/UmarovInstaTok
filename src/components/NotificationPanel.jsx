import { useEffect, useMemo, useState } from 'react'
import { getUsers } from '../api/users.js'
import { useNotifications } from '../contexts/NotificationContext.jsx'
import { Link } from 'react-router-dom'
import '../styles/NotificationPanel.css'

export default function NotificationPanel({ user, open }) {
  const { items, markAllRead } = useNotifications()
  const [users, setUsers] = useState([])

  useEffect(() => { if (open) markAllRead() }, [open])
  useEffect(() => { (async ()=>{ const u = await getUsers(); setUsers(u||[]) })() }, [])

  const byId = useMemo(() => Object.fromEntries(users.map(u => [String(u.id), u])), [users])

  const readable = (n) => {
    const actor = byId[String(n.actorId)]?.nickname || 'Someone'
    if (n.type === 'like') return `${actor} liked your post`
    if (n.type === 'follow') return `${actor} followed you`
    if (n.type === 'comment') return `${actor} commented on your post`
    if (n.type === 'message') return `${actor} sent you a message`
    if (n.type === 'admin') return `Admin updated your account`
    return 'New notification'
  }

  return (
    <div className={`notif-panel ${open ? 'open' : ''}`}>
      <div className="notif-header">
        <div className="notif-title">Notifications</div>
        <Link to="/notifications" className="outline-btn">View all</Link>
      </div>
      <div className="notif-list">
        {items.slice(0,10).map((n) => {
          const to = n.type === 'message' ? '/messages' : n.type === 'follow' ? '/profile' : n.type === 'comment' ? '/' : '/'
          return (
            <Link key={n.id} to={to} className={`notification-card ${n.read ? 'read' : ''}`}>{readable(n)}</Link>
          )
        })}
      </div>
    </div>
  )
}
