import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../contexts/AuthContext.jsx'
import ChannelCard from '../components/ChannelCard.jsx'
import VideoCard from '../components/VideoCard.jsx'
import FollowButton from '../components/FollowButton.jsx'
import { getPosts, getUsers, updateRecord } from '../api/users.js'
import { listFollows } from '../api/follows.js'
import '../styles/Profile.css'

export default function Profile() {
  const { user, setUser } = useAuth()
  const [posts, setPosts] = useState([])
  const [follows, setFollows] = useState([])
  const [users, setUsers] = useState([])

  useEffect(() => {
    if (!user) return
    Promise.all([getPosts(), listFollows(), getUsers()]).then(([all, rels, us]) => {
      setPosts((all || []).filter(p => String(p.authorId) === String(user.id)))
      setFollows(rels || [])
      setUsers(us || [])
    })
  }, [user])

  const incSubs = async () => {
    const next = { ...user, subscribers: (user.subscribers || 0) + 1, verified: ((user.subscribers || 0) + 1) > 10 }
    const saved = await updateRecord(next.id, next)
    setUser(saved)
  }

  const media = useMemo(() => posts.sort((a,b)=> new Date(b.createdAt||0)-new Date(a.createdAt||0)), [posts])

  if (!user) return <div className="profile-page"><p>Please login to view your profile.</p></div>

  const followers = follows.filter(f => String(f.followingId)===String(user.id))
  const following = follows.filter(f => String(f.followerId)===String(user.id))

  return (
    <div className="profile-page">
      <ChannelCard user={user} />
      <div className="follow-stats">
        <div className="stat">{followers.length} followers</div>
        <div className="stat">{following.length} following</div>
      </div>
      <div className="profile-actions">
        
        {users.filter(u=>String(u.id)!==String(user.id)).slice(0,1).map(other => (
          <FollowButton key={other.id} viewer={user} target={other} onCounts={()=>{}} />
        ))}
      </div>
      <div className="profile-grid">
        {media.map((post) => (
          <VideoCard key={post.id} post={post} channel={user} />
        ))}
      </div>
    </div>
  )
}
