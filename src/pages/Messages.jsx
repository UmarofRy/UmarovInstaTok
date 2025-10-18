import { useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../contexts/AuthContext.jsx'
import { listFollows } from '../api/follows.js'
import { getUsers } from '../api/users.js'
import { listMessages, sendMessage } from '../api/messages.js'
import MessageBubble from '../components/MessageBubble.jsx'
import '../styles/Messages.css'

export default function Messages() {
  const { user } = useAuth()
  const [users, setUsers] = useState([])
  const [active, setActive] = useState(null)
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const [searchText, setSearchText] = useState('')
  const endRef = useRef(null)

  useEffect(() => {
    (async () => {
      const u = await getUsers()
      setUsers(u || [])
    })()
  }, [])

  const loadMsgs = async () => {
    const all = await listMessages()
    if (!user || !active) return
    const conv = (all || []).filter(m => (String(m.senderId)===String(user.id) && String(m.receiverId)===String(active.id)) || (String(m.senderId)===String(active.id) && String(m.receiverId)===String(user.id)))
    setMsgs(conv.sort((a,b)=>a.timestamp-b.timestamp))
  }

  useEffect(() => { if (user && active) { loadMsgs(); const id=setInterval(loadMsgs, 2000); return ()=>clearInterval(id) } }, [user, active])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs])

  const contacts = useMemo(() => {
    if (!user) return []
    const umarov = users.find(u => String(u.nickname).toLowerCase() === 'umarov')
    const others = users.filter(u => String(u.id) !== String(user.id) && String(u.id) !== String(umarov?.id))
    const filtered = searchText.trim() ? others.filter(u => u.nickname?.toLowerCase().includes(searchText.toLowerCase()) || u.email?.toLowerCase().includes(searchText.toLowerCase())) : others
    return umarov ? [umarov, ...filtered] : filtered
  }, [users, user, searchText])

  const send = async (e) => {
    e.preventDefault()
    if (!text.trim() || !active) return
    await sendMessage(String(user.id), String(active.id), text.trim())
    setText('')
    loadMsgs()
  }

  return (
    <div className="messages-page">
      <div className="chat-sidebar">
        <div className="chat-title">Messages</div>
        <div className="chat-search">
          <input type="text" placeholder="Search users..." value={searchText} onChange={(e)=>setSearchText(e.target.value)} />
        </div>
        <ul className="chat-list">
          {contacts.map((c, idx) => (
            <li key={c.id} className={`chat-item ${active && String(active.id)===String(c.id) ? 'active' : ''} ${idx === 0 && String(c.nickname).toLowerCase() === 'umarov' ? 'admin-contact' : ''}`} onClick={()=>setActive(c)}>
              <div className="chat-avatar" />
              <div className="chat-item-info">
                <div className="chat-item-name">{c.nickname}{idx === 0 && String(c.nickname).toLowerCase() === 'umarov' ? ' (Admin)' : ''}</div>
                <div className="chat-item-preview">{c.email}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="chat-window">
        {active ? (
          <div className="chat-content">
            <div className="chat-header">{active.nickname}</div>
            <div className="chat-scroll">
              {msgs.map(m => (<MessageBubble key={m.id} me={user} msg={m} />))}
              <div ref={endRef} />
            </div>
            <form className="chat-input" onSubmit={send}>
              <input className="field-input" placeholder="Type a message" value={text} onChange={(e)=>setText(e.target.value)} />
              <button className="primary-btn" type="submit">Send</button>
            </form>
          </div>
        ) : (
          <div className="chat-empty">Select a chat</div>
        )}
      </div>
    </div>
  )
}
