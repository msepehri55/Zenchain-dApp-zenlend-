import MarketCard from '../components/MarketCard'

export default function Supply() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="text-2xl font-semibold text-zenText mb-2">Supply</div>
      {/* Same cards used; users can focus on the Supply section inside each card */}
      <MarketCard side="A" />
      <MarketCard side="B" />
    </div>
  )
}