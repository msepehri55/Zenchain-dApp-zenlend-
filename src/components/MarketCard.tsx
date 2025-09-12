import { useEffect, useMemo, useState } from 'react'
import {
  useAccount,
  useChainId,
  usePublicClient,
  useWriteContract,
  useReadContracts
} from 'wagmi'
import { Address, maxUint256 } from 'viem'
import { MARKET_ABI, ERC20_ABI, WZTC_ABI, ORACLE_ABI } from '../abis'
import { ADDRS, DECIMALS, ZENCHAIN_TESTNET } from '../config'
import {
  fmt,
  fmtUsd,
  fromUnits,
  toUnits,
  utilization,
  borrowApr1e18,
  toUsdFromE8,
  toPct
} from '../utils'
import HealthGauge from './HealthGauge'
import RateModelChart from './RateModelChart'

type Side = 'A' | 'B'
type Mode = 'borrow' | 'supply'

export default function MarketCard({ side, mode }: { side: Side; mode: Mode }) {
  const { address } = useAccount()
  const chainId = useChainId()
  const publicClient = usePublicClient()
  const enabled = chainId === ZENCHAIN_TESTNET.id

  const market = side === 'A' ? ADDRS.MARKET_A : ADDRS.MARKET_B
  const collToken = side === 'A' ? ADDRS.WZTC : ADDRS.ZUSDC
  const debtToken = side === 'A' ? ADDRS.ZUSDC : ADDRS.WZTC
  const collDecimals = side === 'A' ? DECIMALS.WZTC : DECIMALS.ZUSDC
  const debtDecimals = side === 'A' ? DECIMALS.ZUSDC : DECIMALS.WZTC
  const isWZTC_asDebt = debtToken === ADDRS.WZTC
  const isWZTC_asCollateral = collToken === ADDRS.WZTC

  const [amountSupply, setAmountSupply] = useState('')
  const [amountWithdraw, setAmountWithdraw] = useState('')
  const [amountColl, setAmountColl] = useState('')
  const [amountCollWithdraw, setAmountCollWithdraw] = useState('')
  const [amountBorrow, setAmountBorrow] = useState('')
  const [amountRepay, setAmountRepay] = useState('')
  const [pending, setPending] = useState(false)

  // Reads (cast to any to avoid TS deep inference)
  const baseContracts = [
    { abi: MARKET_ABI, address: market, functionName: 'cash' as const },
    { abi: MARKET_ABI, address: market, functionName: 'totalBorrows' as const },
    { abi: MARKET_ABI, address: market, functionName: 'totalReserves' as const },
    { abi: MARKET_ABI, address: market, functionName: 'exchangeRate' as const },
    { abi: MARKET_ABI, address: market, functionName: 'RES' as const },
    { abi: MARKET_ABI, address: market, functionName: 'BASE' as const },
    { abi: MARKET_ABI, address: market, functionName: 'SLOPE1' as const },
    { abi: MARKET_ABI, address: market, functionName: 'SLOPE2' as const },
    { abi: MARKET_ABI, address: market, functionName: 'KINK' as const },
    { abi: MARKET_ABI, address: market, functionName: 'LTV' as const },
    { abi: MARKET_ABI, address: market, functionName: 'LT' as const }
  ]

  const userContracts =
    address
      ? [
          { abi: ERC20_ABI, address: debtToken, functionName: 'balanceOf' as const, args: [address] },
          { abi: ERC20_ABI, address: collToken, functionName: 'balanceOf' as const, args: [address] },
          { abi: ERC20_ABI, address: debtToken, functionName: 'allowance' as const, args: [address, market] },
          { abi: ERC20_ABI, address: collToken, functionName: 'allowance' as const, args: [address, market] },
          { abi: MARKET_ABI, address: market, functionName: 'shares' as const, args: [address] },
          { abi: MARKET_ABI, address: market, functionName: 'borrowBalanceOf' as const, args: [address] },
          { abi: MARKET_ABI, address: market, functionName: 'collateralBalance' as const, args: [address] },
          { abi: MARKET_ABI, address: market, functionName: 'healthFactorOf' as const, args: [address] }
        ]
      : []

  const priceContracts = [
    { abi: ORACLE_ABI, address: ADDRS.ORACLE, functionName: 'getPriceE8' as const, args: [debtToken] },
    { abi: ORACLE_ABI, address: ADDRS.ORACLE, functionName: 'getPriceE8' as const, args: [collToken] }
  ]

  const read = useReadContracts({
    allowFailure: true,
    query: { enabled },
    contracts: [...baseContracts, ...userContracts, ...priceContracts]
  } as any)

  const r = ((read.data as any[]) ?? []).map((x: any) => (x?.result ?? 0n)) as bigint[]
  const [
    cash = 0n, totalBorrows = 0n, totalReserves = 0n, exchangeRate = 0n, RES = 0n, BASE = 0n, SLOPE1 = 0n, SLOPE2 = 0n, KINK = 10n ** 18n, LTV = 0n, LT = 0n,
    balDebt = 0n, balColl = 0n, alwDebt = 0n, alwColl = 0n, myShares = 0n, myBorrow = 0n, myColl = 0n, myHF = 0n,
    priceDebtE8 = 0n, priceCollE8 = 0n
  ] = r

  const supplyBal = fromUnits((myShares * exchangeRate) / (10n ** 18n || 1n), debtDecimals)
  const borrowBal = fromUnits(myBorrow, debtDecimals)
  const collBal = fromUnits(myColl, collDecimals)

  const u = utilization(cash, totalBorrows, totalReserves)
  const borrowAPR1e18 = borrowApr1e18(u, BASE, SLOPE1, SLOPE2, KINK)
  const borrowAPYpct = toPct(borrowAPR1e18)
  const supplyAPR1e18 = (borrowAPR1e18 * u * (10n ** 18n - RES)) / (10n ** 36n)
  const supplyAPYpct = toPct(supplyAPR1e18)

  const { writeContractAsync } = useWriteContract()

  useEffect(() => {
    setAmountSupply(''); setAmountWithdraw(''); setAmountColl(''); setAmountCollWithdraw(''); setAmountBorrow(''); setAmountRepay('')
  }, [side, mode])

  const needApproveDebt = useMemo(() => {
    const need = toUnits(amountSupply || amountRepay, debtDecimals)
    return alwDebt < need
  }, [alwDebt, amountSupply, amountRepay, debtDecimals])

  const needApproveColl = useMemo(() => {
    const need = toUnits(amountColl || '0', collDecimals)
    return alwColl < need
  }, [alwColl, amountColl, collDecimals])

  async function approve(token: Address, spender: Address) {
    if (!address) return
    await writeContractAsync({
      abi: ERC20_ABI, address: token, functionName: 'approve',
      args: [spender, maxUint256], account: address as Address, chain: ZENCHAIN_TESTNET
    })
  }

  // Actions
  async function doSupply() {
    if (!address || !publicClient) return
    const amt = toUnits(amountSupply, debtDecimals); if (amt <= 0n) return
    try {
      setPending(true)
      if (isWZTC_asDebt) {
        const h1 = await writeContractAsync({ abi: WZTC_ABI, address: ADDRS.WZTC, functionName: 'deposit', value: amt, account: address as Address, chain: ZENCHAIN_TESTNET })
        await publicClient.waitForTransactionReceipt({ hash: h1 })
      }
      if (needApproveDebt) await approve(debtToken as Address, market as Address)
      const h3 = await writeContractAsync({ abi: MARKET_ABI, address: market, functionName: 'supply', args: [amt], account: address as Address, chain: ZENCHAIN_TESTNET })
      await publicClient.waitForTransactionReceipt({ hash: h3 })
      window.location.reload()
    } finally { setPending(false) }
  }

  async function doWithdraw() {
    if (!address || !publicClient) return
    const amt = toUnits(amountWithdraw, debtDecimals); if (amt <= 0n) return
    try {
      setPending(true)
      const h1 = await writeContractAsync({ abi: MARKET_ABI, address: market, functionName: 'withdrawUnderlying', args: [amt], account: address as Address, chain: ZENCHAIN_TESTNET })
      await publicClient.waitForTransactionReceipt({ hash: h1 })
      if (isWZTC_asDebt) {
        const h2 = await writeContractAsync({ abi: WZTC_ABI, address: ADDRS.WZTC, functionName: 'withdraw', args: [amt], account: address as Address, chain: ZENCHAIN_TESTNET })
        await publicClient.waitForTransactionReceipt({ hash: h2 })
      }
      window.location.reload()
    } finally { setPending(false) }
  }

  async function doDepositColl() {
    if (!address || !publicClient) return
    const amt = toUnits(amountColl, collDecimals); if (amt <= 0n) return
    try {
      setPending(true)
      if (isWZTC_asCollateral) {
        const h1 = await writeContractAsync({ abi: WZTC_ABI, address: ADDRS.WZTC, functionName: 'deposit', value: amt, account: address as Address, chain: ZENCHAIN_TESTNET })
        await publicClient.waitForTransactionReceipt({ hash: h1 })
      }
      if (needApproveColl) await approve(collToken as Address, market as Address)
      const h3 = await writeContractAsync({ abi: MARKET_ABI, address: market, functionName: 'depositCollateral', args: [amt], account: address as Address, chain: ZENCHAIN_TESTNET })
      await publicClient.waitForTransactionReceipt({ hash: h3 })
      window.location.reload()
    } finally { setPending(false) }
  }

  async function doWithdrawColl() {
    if (!address || !publicClient) return
    const amt = toUnits(amountCollWithdraw, collDecimals); if (amt <= 0n) return
    try {
      setPending(true)
      const h1 = await writeContractAsync({ abi: MARKET_ABI, address: market, functionName: 'withdrawCollateral', args: [amt], account: address as Address, chain: ZENCHAIN_TESTNET })
      await publicClient.waitForTransactionReceipt({ hash: h1 })
      if (isWZTC_asCollateral) {
        const h2 = await writeContractAsync({ abi: WZTC_ABI, address: ADDRS.WZTC, functionName: 'withdraw', args: [amt], account: address as Address, chain: ZENCHAIN_TESTNET })
        await publicClient.waitForTransactionReceipt({ hash: h2 })
      }
      window.location.reload()
    } finally { setPending(false) }
  }

  async function doBorrow() {
    if (!address || !publicClient) return
    const amt = toUnits(amountBorrow, debtDecimals); if (amt <= 0n) return
    try {
      setPending(true)
      const h1 = await writeContractAsync({ abi: MARKET_ABI, address: market, functionName: 'borrow', args: [amt], account: address as Address, chain: ZENCHAIN_TESTNET })
      await publicClient.waitForTransactionReceipt({ hash: h1 })
      if (isWZTC_asDebt) {
        const h2 = await writeContractAsync({ abi: WZTC_ABI, address: ADDRS.WZTC, functionName: 'withdraw', args: [amt], account: address as Address, chain: ZENCHAIN_TESTNET })
        await publicClient.waitForTransactionReceipt({ hash: h2 })
      }
      window.location.reload()
    } finally { setPending(false) }
  }

  async function doRepay() {
    if (!address || !publicClient) return
    const amt = toUnits(amountRepay, debtDecimals); if (amt <= 0n) return
    try {
      setPending(true)
      if (isWZTC_asDebt) {
        const h1 = await writeContractAsync({ abi: WZTC_ABI, address: ADDRS.WZTC, functionName: 'deposit', value: amt, account: address as Address, chain: ZENCHAIN_TESTNET })
        await publicClient.waitForTransactionReceipt({ hash: h1 })
      }
      if (needApproveDebt) await approve(debtToken as Address, market as Address)
      const h3 = await writeContractAsync({ abi: MARKET_ABI, address: market, functionName: 'repay', args: [amt], account: address as Address, chain: ZENCHAIN_TESTNET })
      await publicClient.waitForTransactionReceipt({ hash: h3 })
      window.location.reload()
    } finally { setPending(false) }
  }

  const availableLiquidity = fromUnits(cash, debtDecimals)
  const ltvPct = Number(LTV) / 1e16
  const ltPct = Number(LT) / 1e16
  const debtUsd = toUsdFromE8(myBorrow, priceDebtE8, debtDecimals)
  const collUsd = toUsdFromE8(myColl, priceCollE8, collDecimals)

  const title =
    mode === 'borrow'
      ? side === 'A' ? 'Borrow ZUSDC using ZTC collateral' : 'Borrow ZTC using ZUSDC collateral'
      : side === 'A' ? 'Supply ZUSDC to earn' : 'Supply ZTC to earn'

  return (
    <div className="card p-5 space-y-5 shadow-zen">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-zenText font-semibold text-lg">{title}</div>
          <div className="text-sm text-zenMuted">
            Liquidity: {fmt(availableLiquidity)} {side === 'A' ? 'ZUSDC' : 'WZTC'} • LTV {ltvPct.toFixed(0)}% LT {ltPct.toFixed(0)}%
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-zenMuted">Borrow APR</div>
          <div className="text-zenText font-semibold">{borrowAPYpct.toFixed(2)}%</div>
          <div className="text-xs text-zenMuted">Supply APR {supplyAPYpct.toFixed(2)}%</div>
        </div>
      </div>

      {mode === 'borrow' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="card p-4">
              <div className="text-zenText font-semibold mb-3">Collateral</div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="text-sm text-zenMuted">Your collateral</div>
                <div className="text-right text-sm text-zenText">
                  {fmt(collBal)} {side === 'A' ? 'WZTC' : 'ZUSDC'} <span className="text-zenMuted">({fmtUsd(collUsd)})</span>
                </div>
                <div className="text-sm text-zenMuted">Health factor</div>
                <div className="text-right text-sm text-zenText">{myHF === 0n ? '—' : (Number(myHF) / 1e18).toFixed(2)}</div>
              </div>

              <div className="flex gap-2">
                <input className="input" placeholder={`Amount ${side === 'A' ? 'ZTC' : 'ZUSDC'}`} value={amountColl} onChange={e => setAmountColl(e.target.value)} />
                <button className="btn-primary px-4 rounded-xl" onClick={doDepositColl} disabled={pending || !enabled}>Deposit</button>
              </div>
              <div className="flex gap-2 mt-2">
                <input className="input" placeholder={`Withdraw ${side === 'A' ? 'ZTC' : 'ZUSDC'}`} value={amountCollWithdraw} onChange={e => setAmountCollWithdraw(e.target.value)} />
                <button className="px-4 rounded-xl border border-zenBorder text-zenText hover:bg-zenPanel" onClick={doWithdrawColl} disabled={pending || !enabled}>Withdraw</button>
              </div>
              <div className="text-xs text-zenMuted mt-2">Auto wrap/unwrap WZTC is enabled.</div>
            </div>

            <div className="card p-4">
              <div className="text-zenText font-semibold mb-3">Borrow / Repay</div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="text-sm text-zenMuted">Your debt</div>
                <div className="text-right text-sm text-zenText">
                  {fmt(borrowBal)} {side === 'A' ? 'ZUSDC' : 'WZTC'} <span className="text-zenMuted">({fmtUsd(debtUsd)})</span>
                </div>
              </div>
              <div className="flex gap-2">
                <input className="input" placeholder={`Borrow ${side === 'A' ? 'ZUSDC' : 'ZTC'}`} value={amountBorrow} onChange={e => setAmountBorrow(e.target.value)} />
                <button className="btn-primary px-4 rounded-xl" onClick={doBorrow} disabled={pending || !enabled}>Borrow</button>
              </div>
              <div className="flex gap-2 mt-2">
                <input className="input" placeholder={`Repay ${side === 'A' ? 'ZUSDC' : 'ZTC'}`} value={amountRepay} onChange={e => setAmountRepay(e.target.value)} />
                <button className="px-4 rounded-xl border border-zenBorder text-zenText hover:bg-zenPanel" onClick={doRepay} disabled={pending || !enabled}>Repay</button>
              </div>
            </div>

            <div className="card p-4 flex flex-col">
              <div className="text-zenText font-semibold mb-3">Health</div>
              <HealthGauge hf1e18={myHF} />
            </div>
          </div>

          <div className="card p-4">
            <div className="text-zenText font-semibold mb-2">Rate model</div>
            <RateModelChart BASE={BASE} SLOPE1={SLOPE1} SLOPE2={SLOPE2} KINK={KINK} RES={RES} />
          </div>
        </>
      )}

      {mode === 'supply' && (
        <>
          <div className="card p-4">
            <div className="text-zenText font-semibold mb-3">Supply to earn</div>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="text-sm text-zenMuted">Your supply</div>
              <div className="text-right text-sm text-zenText">{fmt(supplyBal)} {side === 'A' ? 'ZUSDC' : 'WZTC'}</div>
            </div>
            <div className="flex gap-2">
              <input className="input" placeholder={`Supply ${side === 'A' ? 'ZUSDC' : 'ZTC'}`} value={amountSupply} onChange={e => setAmountSupply(e.target.value)} />
              <button className="btn-primary px-4 rounded-xl" onClick={doSupply} disabled={pending || !enabled}>Supply</button>
              <input className="input" placeholder="Withdraw amount" value={amountWithdraw} onChange={e => setAmountWithdraw(e.target.value)} />
              <button className="px-4 rounded-xl border border-zenBorder text-zenText hover:bg-zenPanel" onClick={doWithdraw} disabled={pending || !enabled}>Withdraw</button>
            </div>
            {pending && <div className="text-sm text-zenMuted mt-2">Processing transaction...</div>}
          </div>

          <div className="card p-4">
            <div className="text-zenText font-semibold mb-2">Rate model</div>
            <RateModelChart BASE={BASE} SLOPE1={SLOPE1} SLOPE2={SLOPE2} KINK={KINK} RES={RES} />
          </div>
        </>
      )}
    </div>
  )
}