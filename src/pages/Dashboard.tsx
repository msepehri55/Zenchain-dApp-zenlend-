import { useAccount, useReadContracts, useChainId } from 'wagmi'
import { ADDRS, DECIMALS, ZENCHAIN_TESTNET } from '../config'
import { ERC20_ABI, MARKET_ABI, ORACLE_ABI, WZTC_ABI } from '../abis'
import { fmt, fmtUsd, fromUnits, toUsdFromE8 } from '../utils'
import { StatBox } from '../components/StatBox'

export default function Dashboard() {
  const { address } = useAccount()
  const chainId = useChainId()
  const enabled = !!address && chainId === ZENCHAIN_TESTNET.id

  // Build read list only when we have an address and correct chain
  const contracts: any[] = []
  if (enabled && address) {
    // Market A (ZUSDC pool, WZTC collateral)
    contracts.push(
      { abi: MARKET_ABI, address: ADDRS.MARKET_A, functionName: 'shares', args: [address] },
      { abi: MARKET_ABI, address: ADDRS.MARKET_A, functionName: 'exchangeRate' },
      { abi: MARKET_ABI, address: ADDRS.MARKET_A, functionName: 'borrowBalanceOf', args: [address] },
      { abi: MARKET_ABI, address: ADDRS.MARKET_A, functionName: 'collateralBalance', args: [address] },
      { abi: MARKET_ABI, address: ADDRS.MARKET_A, functionName: 'healthFactorOf', args: [address] }
    )

    // Market B (WZTC pool, ZUSDC collateral)
    contracts.push(
      { abi: MARKET_ABI, address: ADDRS.MARKET_B, functionName: 'shares', args: [address] },
      { abi: MARKET_ABI, address: ADDRS.MARKET_B, functionName: 'exchangeRate' },
      { abi: MARKET_ABI, address: ADDRS.MARKET_B, functionName: 'borrowBalanceOf', args: [address] },
      { abi: MARKET_ABI, address: ADDRS.MARKET_B, functionName: 'collateralBalance', args: [address] },
      { abi: MARKET_ABI, address: ADDRS.MARKET_B, functionName: 'healthFactorOf', args: [address] }
    )

    // Prices
    contracts.push(
      { abi: ORACLE_ABI, address: ADDRS.ORACLE, functionName: 'getPriceE8', args: [ADDRS.ZUSDC] },
      { abi: ORACLE_ABI, address: ADDRS.ORACLE, functionName: 'getPriceE8', args: [ADDRS.WZTC] } // fixed: ADDRS, not ADDRRS
    )

    // Wallet balances
    contracts.push(
      { abi: ERC20_ABI, address: ADDRS.ZUSDC, functionName: 'balanceOf', args: [address] },
      { abi: WZTC_ABI, address: ADDRS.WZTC, functionName: 'balanceOf', args: [address] }
    )
  }

  const { data } = useReadContracts({
    allowFailure: true,
    query: { enabled },
    contracts
  })

  // Safely flatten results with defaults
  const results = (data ?? []).map((x: any) => (x?.result ?? 0n)) as bigint[]
  const [
    aShares = 0n, aRate = 0n, aDebt = 0n, aColl = 0n, aHF = 0n,
    bShares = 0n, bRate = 0n, bDebt = 0n, bColl = 0n, bHF = 0n,
    priceZUSDC = 0n, priceWZTC = 0n,
    balZUSDC = 0n, balWZTC = 0n
  ] = results as any

  const supplyA = fromUnits((aShares * aRate) / 10n ** 18n, DECIMALS.ZUSDC)
  const supplyB = fromUnits((bShares * bRate) / 10n ** 18n, DECIMALS.WZTC)
  const borrowA = fromUnits(aDebt, DECIMALS.ZUSDC)
  const borrowB = fromUnits(bDebt, DECIMALS.WZTC)
  const collA = fromUnits(aColl, DECIMALS.WZTC)
  const collB = fromUnits(bColl, DECIMALS.ZUSDC)

  const netUsd =
    toUsdFromE8((aShares * aRate) / 10n ** 18n, priceZUSDC, DECIMALS.ZUSDC) +
    toUsdFromE8((bShares * bRate) / 10n ** 18n, priceWZTC, DECIMALS.WZTC) -
    toUsdFromE8(aDebt, priceZUSDC, DECIMALS.ZUSDC) -
    toUsdFromE8(bDebt, priceWZTC, DECIMALS.WZTC)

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
            <StatBox label="Prices" value={`1 ZUSDC ≈ $${(Number(priceZUSDC) / 1e8).toFixed(4)} | 1 ZTC ≈ $${(Number(priceWZTC) / 1e8).toFixed(5)}`} />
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