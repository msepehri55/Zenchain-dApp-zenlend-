import { useChainId, useSwitchChain } from 'wagmi'
import { ZENCHAIN_TESTNET } from '../config'

export default function ChainGate({ children }: { children: React.ReactNode }) {
  const chainId = useChainId()
  const { switchChain, isPending } = useSwitchChain()

  if (chainId === ZENCHAIN_TESTNET.id) return <>{children}</>

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="card p-6 text-zenText">
        <div className="text-xl font-semibold mb-2">Wrong network</div>
        <p className="text-zenMuted mb-4">
          Please switch to ZenChain Testnet (chainId {ZENCHAIN_TESTNET.id}).
        </p>
        <button
          className="btn-primary px-4 py-2 rounded-xl"
          onClick={() => switchChain({ chainId: ZENCHAIN_TESTNET.id })}
          disabled={isPending}
        >
          Switch network
        </button>
        <div className="mt-3 text-xs text-zenMuted">
          You can also use the network button in the header.
        </div>
      </div>
    </div>
  )
}