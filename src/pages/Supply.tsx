import MarketCard from '../components/MarketCard'

export default function Supply() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="text-2xl font-semibold text-zenText mb-2">Supply</div>
      <MarketCard side="A" mode="supply" />
      <MarketCard side="B" mode="supply" />
    </div>
  )
}