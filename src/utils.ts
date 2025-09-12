import { formatUnits, parseUnits } from 'viem'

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
  if (amount === 0n || priceE8 === 0n) return 0
  const usd1e18 = (amount * priceE8 * 10n ** 10n) / (10n ** BigInt(decimals))
  return Number(usd1e18) / 1e18
}

// Robust interest helpers (all args 1e18 fixed unless noted)
export function utilization(cash: bigint, borrows: bigint, reserves: bigint): bigint {
  if (borrows === 0n) return 0n
  const denom = cash + borrows - reserves
  if (denom <= 0n) return 0n
  return (borrows * 10n ** 18n) / denom
}

export function borrowApr1e18(
  uIn: bigint,
  BASE: bigint,
  SLOPE1: bigint,
  SLOPE2: bigint,
  KINK: bigint
): bigint {
  const ONE = 10n ** 18n
  // Clamp u to [0, 1]
  let u = uIn
  if (u < 0n) u = 0n
  if (u > ONE) u = ONE

  // If KINK is invalid, return BASE
  if (KINK <= 0n) return BASE

  // If kink is at or above 1, only first segment applies
  if (KINK >= ONE) {
    return BASE + (SLOPE1 * u) / ONE
  }

  if (u <= KINK) {
    // Safe since KINK > 0 here
    return BASE + (SLOPE1 * u) / KINK
  }

  const denom = ONE - KINK
  if (denom <= 0n) return BASE + SLOPE1
  return BASE + SLOPE1 + (SLOPE2 * (u - KINK)) / denom
}

export function toPct(x1e18: bigint) {
  return Number(x1e18) / 1e16 // 1e18 -> percent (x * 100)
}