import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Nav from './components/Nav'
import Dashboard from './pages/Dashboard'
import Borrow from './pages/Borrow'
import Supply from './pages/Supply'
import ChainGate from './components/ChainGate'
import ErrorBoundary from './components/ErrorBoundary'

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <div className="max-w-6xl mx-auto px-4 py-3">
        <div className="flex justify-between items-center mb-4">
          <Nav />
        </div>
      </div>
      <ErrorBoundary>
        <ChainGate>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/borrow" element={<Borrow />} />
            <Route path="/supply" element={<Supply />} />
          </Routes>
        </ChainGate>
      </ErrorBoundary>
      <footer className="mt-10 py-8 border-t border-zenBorder">
        <div className="max-w-6xl mx-auto px-4 text-xs text-zenMuted flex items-center justify-between">
          <div>© {new Date().getFullYear()} ZenLend. Testnet only. Not audited.</div>
          <div>Explorer: <a className="underline" href="https://zentrace.io/" target="_blank">zentrace.io</a></div>
        </div>
      </footer>
    </BrowserRouter>
  )
}