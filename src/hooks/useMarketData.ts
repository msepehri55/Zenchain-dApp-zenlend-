import { useAccount, useReadContracts } from 'wagmi'
import { ADDRS } from '../config'
import { MARKET_ABI, ORACLE_ABI } from '../abis'
import { useMemo } from 'react'

export function useOraclePrices() {
  const { data } = useReadContracts({
    allowFailure: false,
    contracts: [
      { abi: ORACLE_ABI, address: ADDRS.ORACLE, functionName: 'getPriceE8', args: [ADDRS.ZUSDC] },
      { abi: ORACLE_ABI, address: ADDRS.ORACLE, functionName: 'getPriceE8', args: [ADDRS.WZTC] }
    ]
  })
  const [zusdcE8, wztcE8] = (data ?? [0n, 0n]) as [bigint, bigint]
  return { zusdcE8, wztcE8 }
}

export function useMarketCommon(marketAddr: `0x${string}`) {
  const { address } = useAccount()
  const contracts = [
    { abi: MARKET_ABI, address: marketAddr, functionName: 'cash' },
    { abi: MARKET_ABI, address: marketAddr, functionName: 'totalBorrows' },
    { abi: MARKET_ABI, address: marketAddr, functionName: 'totalReserves' },
    { abi: MARKET_ABI, address: marketAddr, functionName: 'exchangeRate' },
    { abi: MARKET_ABI, address: marketAddr, functionName: 'LTV' },
    { abi: MARKET_ABI, address: marketAddr, functionName: 'LT' },
    { abi: MARKET_ABI, address: marketAddr, functionName: 'BONUS' },
    { abi: MARKET_ABI, address: marketAddr, functionName: 'CLOSE' },
    { abi: MARKET_ABI, address: marketAddr, functionName: 'RES' },
    { abi: MARKET_ABI, address: marketAddr, functionName: 'BASE' },
    { abi: MARKET_ABI, address: marketAddr, functionName: 'SLOPE1' },
    { abi: MARKET_ABI, address: marketAddr, functionName: 'SLOPE2' },
    { abi: MARKET_ABI, address: marketAddr, functionName: 'KINK' },
    { abi: MARKET_ABI, address: marketAddr, functionName: 'YEAR' }
  ] as const

  const userContracts = address
    ? ([
        { abi: MARKET_ABI, address: marketAddr, functionName: 'shares', args: [address] },
        { abi: MARKET_ABI, address: marketAddr, functionName: 'collateralBalance', args: [address] },
        { abi: MARKET_ABI, address: marketAddr, functionName: 'borrowBalanceOf', args: [address] },
        { abi: MARKET_ABI, address: marketAddr, functionName: 'healthFactorOf', args: [address] }
      ] as const)
    : []

  const { data } = useReadContracts({
    allowFailure: false,
    contracts: [...contracts, ...userContracts]
  })

  return useMemo(() => {
    if (!data) return null
    const [
      cash,
      totalBorrows,
      totalReserves,
      exchangeRate,
      LTV,
      LT,
      BONUS,
      CLOSE,
      RES,
      BASE,
      SLOPE1,
      SLOPE2,
      KINK,
      YEAR,
      ...rest
    ] = data as unknown as bigint[]

    const [shares, collateralBalance, borrowBalance, healthFactor] =
      rest.length ? (rest as bigint[]) : [0n, 0n, 0n, 0n]

    return {
      cash, totalBorrows, totalReserves, exchangeRate,
      LTV, LT, BONUS, CLOSE, RES, BASE, SLOPE1, SLOPE2, KINK, YEAR,
      shares, collateralBalance, borrowBalance, healthFactor
    }
  }, [data])
}