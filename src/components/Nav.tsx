import { Link, useLocation } from 'react-router-dom'

export default function Nav() {
  const loc = useLocation()
  const tab = (path: string, label: string) => {
    const active = loc.pathname === path
    return (
      <Link
        to={path}
        className={`px-4 py-2 rounded-lg border ${active ? 'border-zenAccent text-zenAccent' : 'border-zenBorder text-zenMuted hover:text-zenText'}`}
      >
        {label}
      </Link>
    )
  }

  return (
    <nav className="flex items-center gap-3">
      {tab('/', 'Dashboard')}
      {tab('/borrow', 'Borrow')}
      {tab('/supply', 'Supply')}
      {tab('/liquidate', 'Liquidate')}
      <a href="https://faucet.zenchain.io/" target="_blank" className="px-4 py-2 rounded-lg border border-zenBorder text-zenMuted hover:text-zenText">
        Faucet
      </a>
    </nav>
  )
}