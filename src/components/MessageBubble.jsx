import '../styles/MessageBubble.css'

export default function MessageBubble({ me, msg }) {
  const mine = String(msg.senderId) === String(me.id)
  const time = new Date(msg.timestamp)
  const timeStr = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  return (
    <div className={`bubble-row ${mine ? 'mine' : ''}`}>
      <div className="bubble">
        <div className="bubble-text">{msg.content}</div>
        <div className="bubble-time">{timeStr}</div>
      </div>
    </div>
  )
}
