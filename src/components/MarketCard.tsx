import { useAccount, useReadContracts, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { MARKET_ABI, ERC20_ABI, WZTC_ABI, ORACLE_ABI } from '../abis'
import { ADDRS, DECIMALS } from '../config'
import { fmt, fromUnits, toUnits, utilization, borrowApr1e18, toUsdFromE8, toPct } from '../utils'
import { useEffect, useMemo, useState } from 'react'
import { Address, erc20Abi, Hash, maxUint256 } from 'viem'

type Side = 'A' | 'B'
type Props = {
  side: Side // 'A' => Collateral WZTC, Debt ZUSDC ; 'B' => Collateral ZUSDC, Debt WZTC
}

export default function MarketCard({ side }: Props) {
  const { address } = useAccount()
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

  const { data } = useReadContracts({
    allowFailure: false,
    contracts: [
      // market state
      { abi: MARKET_ABI, address: market, functionName: 'cash' },
      { abi: MARKET_ABI, address: market, functionName: 'totalBorrows' },
      { abi: MARKET_ABI, address: market, functionName: 'totalReserves' },
      { abi: MARKET_ABI, address: market, functionName: 'exchangeRate' },
      { abi: MARKET_ABI, address: market, functionName: 'RES' },
      { abi: MARKET_ABI, address: market, functionName: 'BASE' },
      { abi: MARKET_ABI, address: market, functionName: 'SLOPE1' },
      { abi: MARKET_ABI, address: market, functionName: 'SLOPE2' },
      { abi: MARKET_ABI, address: market, functionName: 'KINK' },
      { abi: MARKET_ABI, address: market, functionName: 'LTV' },
      { abi: MARKET_ABI, address: market, functionName: 'LT' },

      // wallet/position
      ...(address ? [
        { abi: ERC20_ABI, address: debtToken, functionName: 'balanceOf', args: [address!] },
        { abi: ERC20_ABI, address: collToken, functionName: 'balanceOf', args: [address!] },
        { abi: ERC20_ABI, address: debtToken, functionName: 'allowance', args: [address!, market] },
        { abi: ERC20_ABI, address: collToken, functionName: 'allowance', args: [address!, market] },
        { abi: MARKET_ABI, address: market, functionName: 'shares', args: [address!] },
        { abi: MARKET_ABI, address: market, functionName: 'borrowBalanceOf', args: [address!] },
        { abi: MARKET_ABI, address: market, functionName: 'collateralBalance', args: [address!] },
        { abi: MARKET_ABI, address: market, functionName: 'healthFactorOf', args: [address!] },
      ] : []),

      // prices
      { abi: ORACLE_ABI, address: ADDRS.ORACLE, functionName: 'getPriceE8', args: [debtToken] },
      { abi: ORACLE_ABI, address: ADDRS.ORACLE, functionName: 'getPriceE8', args: [collToken] }
    ]
  })

  const [
    cash, totalBorrows, totalReserves, exchangeRate, RES, BASE, SLOPE1, SLOPE2, KINK, LTV, LT,
    balDebt, balColl, alwDebt, alwColl, myShares, myBorrow, myColl, myHF,
    priceDebtE8, priceCollE8
  ] = (data ?? Array(20).fill(0n)) as bigint[]

  const supplyBal = fromUnits((myShares * exchangeRate) / 10n ** 18n, debtDecimals)
  const borrowBal = fromUnits(myBorrow, debtDecimals)
  const collBal = fromUnits(myColl, collDecimals)

  const u = utilization(cash, totalBorrows, totalReserves)
  const borrowAPR1e18 = borrowApr1e18(u, BASE, SLOPE1, SLOPE2, KINK)
  const borrowAPYpct = toPct(borrowAPR1e18) // APR already 1e18 (per year)
  const supplyAPR1e18 = (borrowAPR1e18 * u * (10n ** 18n - RES)) / (10n ** 36n)
  const supplyAPYpct = toPct(supplyAPR1e18)

  // writers
  const { writeContractAsync, data: hash, isPending } = useWriteContract()
  const { isLoading: txLoading, isSuccess } = useWaitForTransactionReceipt({ hash })

  useEffect(() => {
    if (isSuccess) {
      // naive refresh: simply reload reads by resetting local state
      setTimeout(() => window.location.reload(), 800)
    }
  }, [isSuccess])

  const needApproveDebt = useMemo(() => {
    const need = toUnits(amountSupply || amountRepay, debtDecimals)
    return alwDebt < need
  }, [alwDebt, amountSupply, amountRepay, debtDecimals])

  const needApproveColl = useMemo(() => {
    const need = toUnits(amountColl || '0', collDecimals)
    return alwColl < need
  }, [alwColl, amountColl, collDecimals])

  // Actions
  async function approve(token: Address, spender: Address) {
    await writeContractAsync({
      abi: ERC20_ABI,
      address: token,
      functionName: 'approve',
      args: [spender, maxUint256]
    })
  }

  async function doSupply() {
    const amt = toUnits(amountSupply, debtDecimals)
    if (amt <= 0n) return
    // If supplying to Market B and token is WZTC but user wants to supply native ZTC, auto-wrap is optional for manual supply.
    // We always require ERC20 debt token; for WZTC debt, the user must have WZTC. Let's auto-wrap ZTC -> WZTC when needed.
    if (isWZTC_asDebt) {
      // wrap native first if wallet balance insufficient
      // We can't know their ZTC balance directly; let user input be ZTC amount; we wrap equal amount before approval.
      await writeContractAsync({
        abi: WZTC_ABI,
        address: ADDRS.WZTC,
        functionName: 'deposit',
        value: amt
      })
    }
    if (needApproveDebt) await approve(debtToken as Address, market as Address)
    await writeContractAsync({ abi: MARKET_ABI, address: market, functionName: 'supply', args: [amt] })
  }

  async function doWithdraw() {
    const amt = toUnits(amountWithdraw, debtDecimals)
    if (amt <= 0n) return
    await writeContractAsync({ abi: MARKET_ABI, address: market, functionName: 'withdrawUnderlying', args: [amt] })
    // auto-unwrap if withdrawing WZTC
    if (isWZTC_asDebt) {
      await writeContractAsync({ abi: WZTC_ABI, address: ADDRS.WZTC, functionName: 'withdraw', args: [amt] })
    }
  }

  async function doDepositColl() {
    const amt = toUnits(amountColl, collDecimals)
    if (amt <= 0n) return
    // auto-wrap if collateral is WZTC
    if (isWZTC_asCollateral) {
      await writeContractAsync({ abi: WZTC_ABI, address: ADDRS.WZTC, functionName: 'deposit', value: amt })
    }
    if (needApproveColl) await approve(collToken as Address, market as Address)
    await writeContractAsync({ abi: MARKET_ABI, address: market, functionName: 'depositCollateral', args: [amt] })
  }

  async function doWithdrawColl() {
    const amt = toUnits(amountCollWithdraw, collDecimals)
    if (amt <= 0n) return
    await writeContractAsync({ abi: MARKET_ABI, address: market, functionName: 'withdrawCollateral', args: [amt] })
    if (isWZTC_asCollateral) {
      await writeContractAsync({ abi: WZTC_ABI, address: ADDRS.WZTC, functionName: 'withdraw', args: [amt] })
    }
  }

  async function doBorrow() {
    const amt = toUnits(amountBorrow, debtDecimals)
    if (amt <= 0n) return
    await writeContractAsync({ abi: MARKET_ABI, address: market, functionName: 'borrow', args: [amt] })
    if (isWZTC_asDebt) {
      await writeContractAsync({ abi: WZTC_ABI, address: ADDRS.WZTC, functionName: 'withdraw', args: [amt] })
    }
  }

  async function doRepay() {
    const amt = toUnits(amountRepay, debtDecimals)
    if (amt <= 0n) return
    if (isWZTC_asDebt) {
      // repay with native ZTC: wrap first
      await writeContractAsync({ abi: WZTC_ABI, address: ADDRS.WZTC, functionName: 'deposit', value: amt })
    }
    if (needApproveDebt) await approve(debtToken as Address, market as Address)
    await writeContractAsync({ abi: MARKET_ABI, address: market, functionName: 'repay', args: [amt] })
  }

  const availableLiquidity = fromUnits(cash, debtDecimals)
  const ltvPct = Number(LTV) / 1e16
  const ltPct = Number(LT) / 1e16

  const debtUsd = toUsdFromE8(myBorrow, priceDebtE8, debtDecimals)
  const collUsd = toUsdFromE8(myColl, priceCollE8, collDecimals)

  return (
    <div className="card p-5 space-y-5 shadow-zen">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-zenText font-semibold text-lg">
            {side === 'A' ? 'Borrow ZUSDC using ZTC collateral' : 'Borrow ZTC using ZUSDC collateral'}
          </div>
          <div className="text-sm text-zenMuted">Liquidity: {fmt(availableLiquidity)} {side === 'A' ? 'ZUSDC' : 'WZTC'} • LTV {ltvPct.toFixed(0)}% LT {ltPct.toFixed(0)}%</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-zenMuted">Borrow APR</div>
          <div className="text-zenText font-semibold">{borrowAPYpct.toFixed(2)}%</div>
          <div className="text-xs text-zenMuted">Supply APR {supplyAPYpct.toFixed(2)}%</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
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
            <button className="btn-primary px-4 rounded-xl" onClick={doDepositColl} disabled={isPending || txLoading}>
              Deposit
            </button>
          </div>
          <div className="flex gap-2 mt-2">
            <input className="input" placeholder={`Withdraw ${side === 'A' ? 'ZTC' : 'ZUSDC'}`} value={amountCollWithdraw} onChange={e => setAmountCollWithdraw(e.target.value)} />
            <button className="px-4 rounded-xl border border-zenBorder text-zenText hover:bg-zenPanel" onClick={doWithdrawColl} disabled={isPending || txLoading}>
              Withdraw
            </button>
          </div>
          <div className="text-xs text-zenMuted mt-2">
            Auto wrap/unwrap WZTC is enabled.
          </div>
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
            <button className="btn-primary px-4 rounded-xl" onClick={doBorrow} disabled={isPending || txLoading}>Borrow</button>
          </div>
          <div className="flex gap-2 mt-2">
            <input className="input" placeholder={`Repay ${side === 'A' ? 'ZUSDC' : 'ZTC'}`} value={amountRepay} onChange={e => setAmountRepay(e.target.value)} />
            <button className="px-4 rounded-xl border border-zenBorder text-zenText hover:bg-zenPanel" onClick={doRepay} disabled={isPending || txLoading}>Repay</button>
          </div>
        </div>
      </div>

      <div className="card p-4">
        <div className="text-zenText font-semibold mb-3">Supply to earn</div>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className="text-sm text-zenMuted">Your supply</div>
          <div className="text-right text-sm text-zenText">{fmt(supplyBal)} {side === 'A' ? 'ZUSDC' : 'WZTC'}</div>
        </div>
        <div className="flex gap-2">
          <input className="input" placeholder={`Supply ${side === 'A' ? 'ZUSDC' : 'ZTC'}`} value={amountSupply} onChange={e => setAmountSupply(e.target.value)} />
          <button className="btn-primary px-4 rounded-xl" onClick={doSupply} disabled={isPending || txLoading}>
            Supply
          </button>
          <input className="input" placeholder="Withdraw amount" value={amountWithdraw} onChange={e => setAmountWithdraw(e.target.value)} />
          <button className="px-4 rounded-xl border border-zenBorder text-zenText hover:bg-zenPanel" onClick={doWithdraw} disabled={isPending || txLoading}>
            Withdraw
          </button>
        </div>
      </div>

      {isPending || txLoading ? (
        <div className="text-sm text-zenMuted">Submitting transaction...</div>
      ) : null}
    </div>
  )
}