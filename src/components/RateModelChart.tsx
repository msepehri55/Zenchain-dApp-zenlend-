import React, { useMemo } from 'react'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { borrowApr1e18 } from '../utils'

type Props = {
  BASE: bigint
  SLOPE1: bigint
  SLOPE2: bigint
  KINK: bigint
  RES: bigint
}

export default function RateModelChart({ BASE, SLOPE1, SLOPE2, KINK, RES }: Props) {
  const data = useMemo(() => {
    const ONE = 10n ** 18n
    const arr: any[] = []
    for (let i = 0; i <= 100; i += 5) {
      const u = (BigInt(i) * ONE) / 100n
      const b1e18 = borrowApr1e18(u, BASE, SLOPE1, SLOPE2, KINK)
      const s1e18 = (b1e18 * u * (ONE - RES)) / (ONE * ONE)
      arr.push({
        u: i,
        borrow: Number(b1e18) / 1e16,
        supply: Number(s1e18) / 1e16
      })
    }
    return arr
  }, [BASE, SLOPE1, SLOPE2, KINK, RES])

  return (
    <div className="w-full h-44">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#20242d" strokeDasharray="3 3" />
          <XAxis dataKey="u" tick={{ fill: '#9aa5aa', fontSize: 10 }} stroke="#2a2f3a" />
          <YAxis tickFormatter={(v) => `${v}%`} tick={{ fill: '#9aa5aa', fontSize: 10 }} stroke="#2a2f3a" width={38} />
          <Tooltip
            formatter={(v: any, n: any) => [`${Number(v).toFixed(2)}%`, n]}
            labelFormatter={(l: any) => `Utilization ${l}%`}
            contentStyle={{ background: '#0e1116', border: '1px solid #232833', color: '#dbe5e8' }}
          />
          <Line type="monotone" dataKey="borrow" name="Borrow APR" stroke="#0be370" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="supply" name="Supply APR" stroke="#e4f556" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}