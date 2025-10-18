import { useEffect, useMemo, useState } from 'react'
import VideoCard from '../components/VideoCard.jsx'
import { getPosts, getUsers } from '../api/users.js'
import '../styles/Explore.css'

function extractTags(text=''){ return (text.match(/#\w+/g)||[]).map(t=>t.toLowerCase()) }

export default function Explore() {
  const [posts, setPosts] = useState([])
  const [users, setUsers] = useState([])
  const [q, setQ] = useState('')

  useEffect(() => {
    let mounted = true
    Promise.all([getPosts(), getUsers()]).then(([p, u]) => {
      if (!mounted) return
      const withLikes = (p||[]).slice().sort((a,b)=> (b.likedBy?.length||0)-(a.likedBy?.length||0))
      setPosts(withLikes)
      setUsers(u || [])
    })
    return () => { mounted = false }
  }, [])

  const userMap = useMemo(() => Object.fromEntries(users.map(u => [u.id, u])), [users])

  const filtered = useMemo(()=>{
    const term = q.trim().toLowerCase()
    if (!term) return posts
    if (term.startsWith('#')) {
      return posts.filter(p => extractTags(`${p.title} ${p.description}`).includes(term))
    }
    return posts.filter(p => `${p.title} ${p.description}`.toLowerCase().includes(term))
  }, [q, posts])

  const tagCounts = useMemo(()=>{
    const map = new Map()
    posts.forEach(p => extractTags(`${p.title} ${p.description}`).forEach(t => map.set(t, (map.get(t)||0)+1)))
    return Array.from(map.entries()).sort((a,b)=>b[1]-a[1]).slice(0,8)
  }, [posts])

  return (
    <div className="explore-page">
      <div className="explore-controls">
        <input className="field-input" placeholder="Search posts or #hashtags" value={q} onChange={(e)=>setQ(e.target.value)} />
        <div className="tags-row">
          {tagCounts.map(([t,c]) => (
            <button key={t} className="tag-btn" onClick={()=>setQ(t)}>{t} ({c})</button>
          ))}
        </div>
      </div>
      <div className="explore-grid">
        {filtered.map((post) => (
          <VideoCard key={post.id} post={post} channel={userMap[post.authorId]} />
        ))}
      </div>
    </div>
  )
}
