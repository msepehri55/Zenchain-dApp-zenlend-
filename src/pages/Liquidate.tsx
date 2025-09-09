import { useState } from 'react'
import { useReadContracts, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { ADDRS, DECIMALS } from '../config'
import { MARKET_ABI, ORACLE_ABI } from '../abis'
import { fmt, fromUnits, toUnits } from '../utils'

export default function Liquidate() {
  const [market, setMarket] = useState<'A' | 'B'>('A')
  const [addr, setAddr] = useState('')
  const [repay, setRepay] = useState('')

  const mAddr = market === 'A' ? ADDRS.MARKET_A : ADDRS.MARKET_B
  const debtDec = market === 'A' ? DECIMALS.ZUSDC : DECIMALS.WZTC
  const debtToken = market === 'A' ? ADDRS.ZUSDC : ADDRS.WZTC
  const collToken = market === 'A' ? ADDRS.WZTC : ADDRS.ZUSDC

  const { data } = useReadContracts({
    allowFailure: true,
    query: { enabled: addr.length === 42 },
    contracts: [
      { abi: MARKET_ABI, address: mAddr, functionName: 'borrowBalanceOf', args: [addr as `0x${string}`] },
      { abi: MARKET_ABI, address: mAddr, functionName: 'healthFactorOf', args: [addr as `0x${string}`] },
      { abi: MARKET_ABI, address: mAddr, functionName: 'CLOSE' },
      { abi: MARKET_ABI, address: mAddr, functionName: 'BONUS' },
      { abi: ORACLE_ABI, address: ADDRS.ORACLE, functionName: 'getPriceE8', args: [debtToken] },
      { abi: ORACLE_ABI, address: ADDRS.ORACLE, functionName: 'getPriceE8', args: [collToken] }
    ]
  })

  const [owed, hf, CLOSE, BONUS, pDebt, pColl] = (data ?? []) as bigint[]
  const maxRepay = owed ? (owed * (CLOSE ?? 0n)) / 10n ** 18n : 0n

  function estimateSeize(repayAmt: bigint) {
    if (!pDebt || !pColl) return 0n
    const colDec = market === 'A' ? DECIMALS.WZTC : DECIMALS.ZUSDC
    const debtDec = market === 'A' ? DECIMALS.ZUSDC : DECIMALS.WZTC
    let seize = (repayAmt * pDebt * 10n ** BigInt(colDec)) / (pColl * 10n ** BigInt(debtDec))
    seize = (seize * (BONUS ?? 10n ** 18n)) / 10n ** 18n
    return seize
  }

  const repayAmt = toUnits(repay || '0', debtDec)
  const seizeAmt = estimateSeize(repayAmt)

  const { writeContractAsync, data: hash, isPending } = useWriteContract()
  const { isLoading, isSuccess } = useWaitForTransactionReceipt({ hash })

  async function liquidate() {
    if (!addr || repayAmt <= 0n) return
    await writeContractAsync({
      abi: MARKET_ABI,
      address: mAddr,
      functionName: 'liquidate',
      args: [addr as `0x${string}`, repayAmt]
    })
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      <div className="text-2xl font-semibold text-zenText">Liquidations</div>
      <div className="card p-5 space-y-4">
        <div className="flex flex-wrap gap-3 items-center">
          <label className="text-zenMuted">Market</label>
          <select value={market} onChange={e => setMarket(e.target.value as any)} className="input w-auto">
            <option value="A">A • Borrow ZUSDC, Collateral WZTC</option>
            <option value="B">B • Borrow WZTC, Collateral ZUSDC</option>
          </select>

          <label className="text-zenMuted ml-2">Borrower</label>
          <input className="input flex-1" placeholder="0x..." value={addr} onChange={e => setAddr(e.target.value)} />
        </div>

        {owed !== undefined && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="card p-3">
              <div className="text-sm text-zenMuted">Borrower debt</div>
              <div className="text-zenText font-semibold">{fmt(fromUnits(owed ?? 0n, debtDec))} {market === 'A' ? 'ZUSDC' : 'WZTC'}</div>
            </div>
            <div className="card p-3">
              <div className="text-sm text-zenMuted">Health factor</div>
              <div className="text-zenText font-semibold">{hf ? (Number(hf) / 1e18).toFixed(2) : '-'}</div>
            </div>
            <div className="card p-3">
              <div className="text-sm text-zenMuted">Max repay (close factor)</div>
              <div className="text-zenText font-semibold">{fmt(fromUnits(maxRepay ?? 0n, debtDec))}</div>
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <input className="input" placeholder={`Repay amount (${market === 'A' ? 'ZUSDC' : 'WZTC'})`} value={repay} onChange={e => setRepay(e.target.value)} />
          <button className="btn-primary px-4 rounded-xl" disabled={isPending || isLoading} onClick={liquidate}>Repay & Seize</button>
        </div>

        {repayAmt > 0n && (
          <div className="text-sm text-zenMuted">
            Estimated seize: {fmt(fromUnits(seizeAmt, market === 'A' ? DECIMALS.WZTC : DECIMALS.ZUSDC))} {market === 'A' ? 'WZTC' : 'ZUSDC'}
          </div>
        )}

        {isSuccess && <div className="text-zenAccent">Liquidation tx confirmed.</div>}
      </div>

      <div className="text-xs text-zenMuted">Note: You must hold the debt token to liquidate. For Market B, repay uses WZTC (wrap ZTC first, the app can wrap on Supply/Repay in the Markets views).</div>
    </div>
  )
}