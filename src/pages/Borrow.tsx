import { Link } from 'react-router-dom'

export default function Borrow() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="text-2xl font-semibold text-zenText mb-2">Borrow</div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-5">
          <div className="text-zenText font-semibold text-lg mb-1">Market A</div>
          <div className="text-sm text-zenMuted mb-4">Deposit ZTC (auto-wrapped to WZTC), borrow ZUSDC.</div>
          <Link to="/borrow/a" className="btn-primary px-4 py-2 rounded-xl inline-block text-center">Open</Link>
        </div>

        <div className="card p-5">
          <div className="text-zenText font-semibold text-lg mb-1">Market B</div>
          <div className="text-sm text-zenMuted mb-4">Deposit ZUSDC, borrow ZTC (auto-unwrapped from WZTC).</div>
          <Link to="/borrow/b" className="btn-primary px-4 py-2 rounded-xl inline-block text-center">Open</Link>
        </div>
      </div>
    </div>
  )
}