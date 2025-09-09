import React from 'react'
import ReactDOM from 'react-dom/client'
import { WagmiProvider } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createWeb3Modal } from '@web3modal/wagmi/react'
import { defaultWagmiConfig } from '@web3modal/wagmi/react/config'
import App from './App'
import './index.css'
import { ZENCHAIN_TESTNET, WALLETCONNECT_PROJECT_ID } from './config'

const metadata = {
  name: 'ZenLend',
  description: 'Lend and borrow on ZenChain Testnet',
  url: 'https://zentrace.io',
  icons: ['/zenlend.logo.png']
}

const chains = [ZENCHAIN_TESTNET]

const wagmiConfig = defaultWagmiConfig({
  chains,
  projectId: WALLETCONNECT_PROJECT_ID,
  metadata
})

createWeb3Modal({
  wagmiConfig,
  projectId: WALLETCONNECT_PROJECT_ID,
  chains,
  themeMode: 'dark',
  themeVariables: {
    '--w3m-accent': '#0be370',
    '--w3m-border-radius-master': '16px'
  }
})

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </WagmiProvider>
  </React.StrictMode>
)