import { useEffect, useMemo, useState } from 'react'
import VideoCard from '../components/VideoCard.jsx'
import CommentBox from '../components/CommentBox.jsx'
import LikeButton from '../components/LikeButton.jsx'
import { getPosts, getUsers } from '../api/users.js'
import '../styles/Home.css'

export default function Home() {
  const [posts, setPosts] = useState([])
  const [users, setUsers] = useState([])
  const [visible, setVisible] = useState(6)

  useEffect(() => {
    let mounted = true
    Promise.all([getPosts(), getUsers()]).then(([p, u]) => {
      if (!mounted) return
      setPosts((p || []).sort((a,b) => new Date(b.createdAt||0) - new Date(a.createdAt||0)))
      setUsers(u || [])
    })
    return () => { mounted = false }
  }, [])

  const userMap = useMemo(() => Object.fromEntries(users.map(u => [u.id, u])), [users])
  const feed = posts.slice(0, visible)

  useEffect(() => {
    const onScroll = () => {
      if ((window.innerHeight + window.scrollY) >= (document.body.offsetHeight - 200)) {
        setVisible((v) => v + 6)
      }
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="feed-container">
      {feed.map((post) => (
        <div key={post.id} className="feed-item">
          <VideoCard post={post} channel={userMap[post.authorId]} />
          <div className="feed-actions"><LikeButton post={post} currentUser={userMap[JSON.parse(localStorage.getItem('svapp_user')||'{}').id]} onChange={(p2)=>setPosts(prev=>prev.map(x=>x.id===p2.id?p2:x))} /></div>
          <CommentBox postId={post.id} notifyUserId={post.authorId} />
        </div>
      ))}
    </div>
  )
}
