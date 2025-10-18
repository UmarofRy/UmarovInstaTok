import '../styles/MessageBubble.css'

export default function MessageBubble({ me, msg }) {
  const mine = String(msg.senderId) === String(me.id)
  return (
    <div className={`bubble-row ${mine ? 'mine' : ''}`}>
      <div className="bubble">
        <div className="bubble-text">{msg.content}</div>
        <div className="bubble-time">{new Date(msg.timestamp).toLocaleTimeString()}</div>
      </div>
    </div>
  )
}
