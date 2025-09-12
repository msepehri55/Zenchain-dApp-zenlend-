import { useAccount, useReadContracts, useChainId } from 'wagmi'
import { ADDRS, DECIMALS, ZENCHAIN_TESTNET } from '../config'
import { ERC20_ABI, MARKET_ABI, ORACLE_ABI, WZTC_ABI } from '../abis'
import { fmt, fmtUsd, fromUnits, toUsdFromE8 } from '../utils'
import { StatBox } from '../components/StatBox'

export default function Dashboard() {
  const { address } = useAccount()
  const chainId = useChainId()
  const enabled = !!address && chainId === ZENCHAIN_TESTNET.id

  const contracts: any[] = []
  if (enabled && address) {
    contracts.push(
      // Market A
      { abi: MARKET_ABI, address: ADDRS.MARKET_A, functionName: 'shares', args: [address] },
      { abi: MARKET_ABI, address: ADDRS.MARKET_A, functionName: 'exchangeRate' },
      { abi: MARKET_ABI, address: ADDRS.MARKET_A, functionName: 'borrowBalanceOf', args: [address] },
      { abi: MARKET_ABI, address: ADDRS.MARKET_A, functionName: 'collateralBalance', args: [address] },
      { abi: MARKET_ABI, address: ADDRS.MARKET_A, functionName: 'healthFactorOf', args: [address] },

      // Market B
      { abi: MARKET_ABI, address: ADDRS.MARKET_B, functionName: 'shares', args: [address] },
      { abi: MARKET_ABI, address: ADDRS.MARKET_B, functionName: 'exchangeRate' },
      { abi: MARKET_ABI, address: ADDRS.MARKET_B, functionName: 'borrowBalanceOf', args: [address] },
      { abi: MARKET_ABI, address: ADDRS.MARKET_B, functionName: 'collateralBalance', args: [address] },
      { abi: MARKET_ABI, address: ADDRS.MARKET_B, functionName: 'healthFactorOf', args: [address] },

      // Prices
      { abi: ORACLE_ABI, address: ADDRS.ORACLE, functionName: 'getPriceE8', args: [ADDRS.ZUSDC] },
      { abi: ORACLE_ABI, address: ADDRS.ORACLE, functionName: 'getPriceE8', args: [ADDRS.WZTC] },

      // Wallet
      { abi: ERC20_ABI, address: ADDRS.ZUSDC, functionName: 'balanceOf', args: [address] },
      { abi: WZTC_ABI, address: ADDRS.WZTC, functionName: 'balanceOf', args: [address] }
    )
  }

  const read = useReadContracts({
    allowFailure: true,
    query: { enabled },
    contracts
  } as any)

  const arr = ((read.data as any[]) ?? []).map((x: any) => (typeof x?.result === 'bigint' ? x.result : 0n)) as bigint[]

  const aShares = arr[0] ?? 0n
  const aRate   = arr[1] ?? 0n
  const aDebt   = arr[2] ?? 0n
  const aColl   = arr[3] ?? 0n
  const aHF     = arr[4] ?? 0n

  const bShares = arr[5] ?? 0n
  const bRate   = arr[6] ?? 0n
  const bDebt   = arr[7] ?? 0n
  const bColl   = arr[8] ?? 0n
  const bHF     = arr[9] ?? 0n

  const priceZUSDC = arr[10] ?? 0n
  const priceWZTC  = arr[11] ?? 0n

  const balZUSDC = arr[12] ?? 0n
  const balWZTC  = arr[13] ?? 0n

  const ONE = 10n ** 18n
  const supplyABi = (aShares * aRate) / (ONE || 1n)
  const supplyBBi = (bShares * bRate) / (ONE || 1n)

  const supplyA = fromUnits(supplyABi, DECIMALS.ZUSDC)
  const supplyB = fromUnits(supplyBBi, DECIMALS.WZTC)
  const borrowA = fromUnits(aDebt, DECIMALS.ZUSDC)
  const borrowB = fromUnits(bDebt, DECIMALS.WZTC)
  const collA   = fromUnits(aColl, DECIMALS.WZTC)
  const collB   = fromUnits(bColl, DECIMALS.ZUSDC)

  const netUsd =
    toUsdFromE8(supplyABi, priceZUSDC, DECIMALS.ZUSDC) +
    toUsdFromE8(supplyBBi, priceWZTC, DECIMALS.WZTC) -
    toUsdFromE8(aDebt, priceZUSDC, DECIMALS.ZUSDC) -
    toUsdFromE8(bDebt, priceWZTC, DECIMALS.WZTC)

  const priceZUSDCnum = Number(priceZUSDC) / 1e8
  const priceZTCnum = Number(priceWZTC) / 1e8

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="text-2xl font-semibold text-zenText">Dashboard</div>
      </div>

      {!address ? (
        <div className="card p-6 text-zenMuted">Connect your wallet to see your positions.</div>
      ) : chainId !== ZENCHAIN_TESTNET.id ? (
        <div className="card p-6 text-zenMuted">Please switch to ZenChain Testnet to load data.</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            <StatBox label="Net worth" value={fmtUsd(netUsd)} />
            <StatBox label="Wallet ZUSDC" value={`${fmt(fromUnits(balZUSDC, DECIMALS.ZUSDC))} ZUSDC`} />
            <StatBox label="Wallet WZTC" value={`${fmt(fromUnits(balWZTC, DECIMALS.WZTC))} WZTC`} />
            <StatBox label="Prices" value={`1 ZUSDC ≈ $${priceZUSDCnum.toFixed(4)} | 1 ZTC ≈ $${priceZTCnum.toFixed(5)}`} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-5">
              <div className="flex items-center justify-between mb-2">
                <div className="font-semibold text-zenText">Market A • Borrow ZUSDC using WZTC</div>
                <div className="text-sm text-zenMuted">HF: {aHF === 0n ? '—' : (Number(aHF) / 1e18).toFixed(2)}</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <StatBox label="Your supply (ZUSDC)" value={`${fmt(supplyA)} ZUSDC`} />
                <StatBox label="Your borrow (ZUSDC)" value={`${fmt(borrowA)} ZUSDC`} />
                <StatBox label="Collateral (WZTC)" value={`${fmt(collA)} WZTC`} />
              </div>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between mb-2">
                <div className="font-semibold text-zenText">Market B • Borrow WZTC using ZUSDC</div>
                <div className="text-sm text-zenMuted">HF: {bHF === 0n ? '—' : (Number(bHF) / 1e18).toFixed(2)}</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <StatBox label="Your supply (WZTC)" value={`${fmt(supplyB)} WZTC`} />
                <StatBox label="Your borrow (WZTC)" value={`${fmt(borrowB)} WZTC`} />
                <StatBox label="Collateral (ZUSDC)" value={`${fmt(collB)} ZUSDC`} />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}