import { useEffect, useMemo, useRef, useState } from 'react'
import { getPosts, getUsers } from '../api/users.js'
import LikeButton from '../components/LikeButton.jsx'
import '../styles/Reels.css'

function isVideo(url=''){ return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url) }

export default function Reels(){
  const [posts, setPosts] = useState([])
  const [users, setUsers] = useState([])
  const [idx, setIdx] = useState(0)
  const startY = useRef(null)

  useEffect(()=>{ (async ()=>{ const [p,u] = await Promise.all([getPosts(), getUsers()]); setPosts((p||[]).sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0))); setUsers(u||[]) })() },[])

  const author = useMemo(()=>{ const p=posts[idx]; return p ? users.find(u=>String(u.id)===String(p.authorId)) : null },[posts, users, idx])
  const onWheel = (e)=>{ if(e.deltaY>0) setIdx(i=>Math.min(i+1, Math.max(0, posts.length-1))); else setIdx(i=>Math.max(i-1,0)) }
  const onTouchStart = (e)=>{ startY.current = e.touches[0].clientY }
  const onTouchEnd = (e)=>{ if(startY.current==null) return; const dy = e.changedTouches[0].clientY - startY.current; if(Math.abs(dy) > 40){ if(dy<0) setIdx(i=>Math.min(i+1, posts.length-1)); else setIdx(i=>Math.max(i-1,0)) } startY.current=null }

  return (
    <div className="reels-page" onWheel={onWheel} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="reels-viewer">
        {posts[idx] ? (
          <div className="reel-item">
            {isVideo(posts[idx].mediaUrl) ? (
              <video className="reel-video" src={posts[idx].mediaUrl} muted autoPlay loop playsInline />
            ) : (
              <img className="reel-image" src={posts[idx].mediaUrl} alt={posts[idx].title || 'Post'} />
            )}
            <div className="reel-overlay">
              <div className="reel-meta">
                <div className="reel-author">{author?.nickname || posts[idx].authorNickname || 'Unknown'}</div>
                <div className="reel-caption">{posts[idx].description || posts[idx].title || ''}</div>
              </div>
              <div className="reel-actions">
                <LikeButton post={posts[idx]} currentUser={users.find(u=>String(u.id)===String(JSON.parse(localStorage.getItem('svapp_user')||'{}').id))} onChange={(p2)=>setPosts(prev=>prev.map(x=>x.id===p2.id?p2:x))} />
                <button className="circle-btn" aria-label="Comment"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a4 4 0 01-4 4H7l-4 4V5a4 4 0 014-4h10a4 4 0 014 4z"/></svg></button>
                <button className="circle-btn" aria-label="Share"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v7a2 2 0 002 2h12a2 2 0 002-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v14"/></svg></button>
              </div>
            </div>
          </div>
        ): <div className="reel-empty">No videos</div>}
      </div>
      <div className="reels-grid">
        {posts.map((p,i)=>(
          <button key={p.id} className={`reels-thumb ${i===idx?'active':''}`} onClick={()=>setIdx(i)}>
            <video src={p.mediaUrl} muted playsInline />
          </button>
        ))}
      </div>
    </div>
  )
}
