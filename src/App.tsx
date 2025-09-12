import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Nav from './components/Nav'
import Dashboard from './pages/Dashboard'
import Borrow from './pages/Borrow'
import BorrowA from './pages/BorrowA'
import BorrowB from './pages/BorrowB'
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
            <Route path="/borrow/a" element={<BorrowA />} />
            <Route path="/borrow/b" element={<BorrowB />} />
            <Route path="/supply" element={<Supply />} />
          </Routes>
        </ChainGate>
      </ErrorBoundary>

      <footer className="mt-10 py-8 border-t border-zenBorder">
        <div className="max-w-6xl mx-auto px-4 text-xs text-zenMuted flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>© {new Date().getFullYear()} ZenLend. Testnet only. Not audited.</div>
          <div className="flex items-center gap-4">
            <span className="text-zenText">made by m.sepehri</span>
            <a href="https://discord.com/users/547427240690974730" target="_blank" rel="noopener noreferrer" className="hover:opacity-80" aria-label="Discord">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#5865F2" xmlns="http://www.w3.org/2000/svg">
                <path d="M20.317 4.369A19.791 19.791 0 0 0 16.558 3c-.2.355-.435.83-.597 1.205a17.447 17.447 0 0 0-7.922 0C7.877 3.83 7.64 3.355 7.44 3a19.736 19.736 0 0 0-3.758 1.369C1.755 9.023.64 13.54 1.093 18.007a19.87 19.87 0 0 0 5.993 3.02c.485-.664.917-1.376 1.286-2.125a12.63 12.63 0 0 1-2.02-.992c.169-.124.334-.254.495-.389 3.88 1.813 8.079 1.813 11.959 0 .161.135.326.265.495.389-.65.386-1.33.715-2.02.992.369.749.801 1.461 1.286 2.125a19.87 19.87 0 0 0 5.993-3.02c.49-4.896-.835-9.368-3.233-13.638ZM8.88 15.348c-1.147 0-2.083-1.05-2.083-2.342 0-1.292.92-2.348 2.083-2.348 1.171 0 2.104 1.064 2.084 2.348 0 1.292-.913 2.342-2.084 2.342Zm6.263 0c-1.147 0-2.084-1.05-2.084-2.342 0-1.292.92-2.348 2.084-2.348 1.17 0 2.103 1.064 2.083 2.348 0 1.292-.913 2.342-2.083 2.342Z"/>
              </svg>
            </a>
            <a href="https://github.com/msepehri55" target="_blank" rel="noopener noreferrer" className="hover:opacity-80" aria-label="GitHub">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#c9d1d9" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 .5a12 12 0 0 0-3.79 23.4c.6.11.82-.26.82-.58 0-.29-.01-1.06-.02-2.08-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.35-1.76-1.35-1.76-1.1-.76.08-.74.08-.74 1.22.09 1.86 1.26 1.86 1.26 1.08 1.9 2.84 1.35 3.53 1.04.11-.79.42-1.35.76-1.66-2.67-.31-5.47-1.34-5.47-5.95 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.56.12-3.24 0 0 1.01-.32 3.3 1.23a11.47 11.47 0 0 1 6 0c2.3-1.55 3.3-1.23 3.3-1.23.66 1.68.24 2.94.12 3.24.77.84 1.24 1.9 1.24 3.22 0 4.62-2.8 5.63-5.47 5.94.43.38.81 1.11.81 2.24 0 1.62-.01 2.92-.01 3.32 0 .32.22.7.83.58A12 12 0 0 0 12 .5Z"/>
              </svg>
            </a>
          </div>
        </div>
      </footer>
    </BrowserRouter>
  )
}