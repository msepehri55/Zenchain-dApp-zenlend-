export function StatBox(props: { label: string; value: string; sub?: string }) {
  return (
    <div className="card p-4 flex flex-col gap-1 min-w-[180px]">
      <div className="text-sm text-zenMuted">{props.label}</div>
      <div className="text-xl font-semibold text-zenText">{props.value}</div>
      {props.sub && <div className="text-xs text-zenMuted">{props.sub}</div>}
    </div>
  )
}