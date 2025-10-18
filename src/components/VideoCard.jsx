import { useMemo, useRef } from 'react'
import '../styles/VideoCard.css'

function isVideo(url = '') {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url)
}

export default function VideoCard({ post, channel }) {
  const mediaRef = useRef(null)
  const verified = useMemo(() => (channel?.subscribers || 0) > 10 || post?.verified, [channel, post])

  const onMouseEnter = () => {
    const el = mediaRef.current
    if (el && el.tagName === 'VIDEO') el.play().catch(() => {})
  }
  const onMouseLeave = () => {
    const el = mediaRef.current
    if (el && el.tagName === 'VIDEO') el.pause()
  }

  return (
    <article className="card video-item" onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
      <div className="media-box">
        {isVideo(post.mediaUrl) ? (
          <video ref={mediaRef} src={post.mediaUrl} muted loop playsInline />
        ) : (
          <img ref={mediaRef} src={post.mediaUrl} alt={post.title || 'post'} />
        )}
      </div>
      <div className="meta">
        <div className="title-row">
          <h3 className="media-title">{post.title || 'Untitled'}</h3>
        </div>
        <div className="channel-row">
          <span className="channel-name">{post.authorNickname || 'Unknown'}</span>
          {verified && (
            <span className="verified-mark" title="Verified" aria-label="Verified">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1l3 4 5 .5-3.5 3 1 5L12 12l-5.5 1.5 1-5L4 5.5 9 5l3-4z"/><path d="M9 12l2 2 4-4"/></svg>
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
