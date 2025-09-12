import MarketCard from '../components/MarketCard'

export default function BorrowB() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="text-2xl font-semibold text-zenText mb-2">Borrow • Market B</div>
      <MarketCard side="B" mode="borrow" />
    </div>
  )
}