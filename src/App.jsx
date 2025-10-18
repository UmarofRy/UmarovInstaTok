import Navbar from './components/Navbar.jsx'
import AppRouter from './routes/AppRouter.jsx'
import './styles/App.css'

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-container">
        <AppRouter />
      </main>
    </div>
  )
}
