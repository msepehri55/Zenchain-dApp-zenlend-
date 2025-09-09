import { formatUnits, parseUnits } from 'viem'
import { DECIMALS } from './config'

export const fmt = (n?: bigint | number | null, digits = 4) => {
  if (n === undefined || n === null) return '0'
  const num = typeof n === 'bigint' ? Number(n) : n
  if (!isFinite(num)) return '0'
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: digits }).format(num)
}

export const fmtUsd = (x: number) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(x)

export const fromUnits = (v: bigint, d: number) => Number(formatUnits(v, d))
export const toUnits = (v: string, d: number) => parseUnits(v === '' ? '0' : v, d)

export const toUsdFromE8 = (amount: bigint, priceE8: bigint, decimals: number) => {
  // returns JS number in USD
  const usd1e18 = (amount * priceE8 * 10n ** 10n) / (10n ** BigInt(decimals))
  return Number(usd1e18) / 1e18
}

// Interest helpers (mirror contract math). All args 1e18 fixed.
export function utilization(cash: bigint, borrows: bigint, reserves: bigint): bigint {
  if (borrows === 0n) return 0n
  return (borrows * 10n ** 18n) / (cash + borrows - reserves)
}

export function borrowApr1e18(u: bigint, BASE: bigint, SLOPE1: bigint, SLOPE2: bigint, KINK: bigint): bigint {
  if (u <= KINK) {
    return BASE + (SLOPE1 * u) / KINK
  } else {
    return BASE + SLOPE1 + (SLOPE2 * (u - KINK)) / (10n ** 18n - KINK)
  }
}

export function toPct(x1e18: bigint) {
  return Number(x1e18) / 1e16 // 1e18 -> percent (x * 100)
}