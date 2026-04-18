import { useWalletStore } from "@/store/wallet";

export function useWallet() {
  const store = useWalletStore();

  const truncatedAddress = store.address
    ? `${store.address.slice(0, 6)}...${store.address.slice(-4)}`
    : null;

  return {
    // State
    address: store.address,
    truncatedAddress,
    isConnected: store.isConnected,
    isConnecting: store.isConnecting,
    ethBalance: store.ethBalance,
    usdBalance: store.usdBalance,
    ethPrice: store.ethPrice,
    network: store.network,
    chainId: store.chainId,
    theme: store.theme,
    transactions: store.transactions,
    isFetchingBalance: store.isFetchingBalance,
    isFetchingTxs: store.isFetchingTxs,
    lastError: store.lastError,

    // Actions
    connectWallet: store.connectWallet,
    disconnectWallet: store.disconnectWallet,
    fetchBalance: store.fetchBalance,
    fetchTransactions: store.fetchTransactions,
    switchNetwork: store.switchNetwork,
    setTheme: store.setTheme,
  };
}
