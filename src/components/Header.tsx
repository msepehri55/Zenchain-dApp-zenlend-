export default function Header() {
  return (
    <header className="sticky top-0 z-30 backdrop-blur bg-zenBg/70 border-b border-zenBorder">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <img src="/zenlend.logo.png" alt="ZenLend" className="w-8 h-8 rounded" />
          <div className="text-zenText font-semibold text-lg">
            <span className="mr-2">ZenLend</span>
            <span className="text-xs px-2 py-1 rounded bg-zenPanel border border-zenBorder text-zenMuted">ZenChain Testnet</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <w3m-network-button></w3m-network-button>
          <w3m-button balance="show" size="md"></w3m-button>
        </div>
      </div>
    </header>
  )
}