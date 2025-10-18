import { useState } from 'react'
import { createPost } from '../api/users.js'
import '../styles/UploadForm.css'

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function UploadForm() {
  const [file, setFile] = useState(null)
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [progress, setProgress] = useState(0)
  const [preview, setPreview] = useState('')

  const onFileChange = (e) => { const f=e.target.files?.[0]||null; setFile(f); if (f) { const reader=new FileReader(); reader.onload=()=>setPreview(reader.result); reader.readAsDataURL(f) } }

  const onPaste = (e) => {
    const pasted = e.clipboardData?.getData('text')
    if (pasted) setUrl(pasted)
  }

  const submit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setProgress(0)
    try {
      const user = JSON.parse(localStorage.getItem('svapp_user') || 'null')
      let mediaUrl = url.trim()
      if (file) {
        mediaUrl = await readFileAsDataURL(file)
        let p=0; await new Promise((resolve)=>{ const id=setInterval(()=>{ p=Math.min(100,p+10); setProgress(p); if(p>=100){ clearInterval(id); resolve() } },150) })
      } else {
        let p=0; await new Promise((resolve)=>{ const id=setInterval(()=>{ p=Math.min(100,p+20); setProgress(p); if(p>=100){ clearInterval(id); resolve() } },120) })
      }
      const payload = {
        recordType: 'post',
        mediaUrl,
        title: title.trim() || 'Untitled',
        description: description.trim(),
        verified: false,
        subscribers: 0,
        authorId: user?.id || null,
        authorNickname: user?.nickname || 'Guest',
        createdAt: new Date().toISOString(),
      }
      const saved = await createPost(payload)
      setMessage('Posted successfully')
      setFile(null); setUrl(''); setTitle(''); setDescription(''); setPreview(''); setProgress(0)
      return saved
    } catch (err) {
      setMessage('Upload failed')
    } finally {
      setSubmitting(false)
      setTimeout(() => setMessage(''), 2000)
    }
  }

  return (
    <form className="upload-form" onSubmit={submit} onPaste={onPaste}>
      <div className="field-row">
        <label className="field-label">File</label>
        <input className="field-input" type="file" accept="video/*,image/*" onChange={onFileChange} />
        {preview && (<div className="preview-box"><img src={preview} alt="preview" /></div>)}
      </div>
      <div className="field-row">
        <label className="field-label">Paste URL</label>
        <input className="field-input" placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} />
      </div>
      <div className="field-row">
        <label className="field-label">Title</label>
        <input className="field-input" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="field-row">
        <label className="field-label">Description</label>
        <textarea className="field-textarea" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      {submitting && <div className="progress-track"><div className="progress-fill" style={{width: `${progress}%`}} /></div>}
      <button className="primary-btn wide" type="submit" disabled={submitting}>{submitting ? 'Uploading...' : 'Submit'}</button>
      {message && <div className="upload-message">{message}</div>}
    </form>
  )
}
