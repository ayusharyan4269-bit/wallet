import { ethers } from "ethers";
import { create } from "zustand";

export type Network = "Mainnet" | "Sepolia";
export type Theme = "dark" | "light";

export interface Transaction {
  hash: string;
  type: "send" | "receive";
  from: string;
  to: string;
  value: string;
  valueUSD: string;
  timestamp: number;
  status: "confirmed" | "pending" | "failed";
  blockNumber: number | null;
}

export interface WalletState {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  ethBalance: string;
  usdBalance: string;
  ethPrice: number;
  network: Network;
  chainId: number | null;
  theme: Theme;
  transactions: Transaction[];
  isFetchingBalance: boolean;
  isFetchingTxs: boolean;
  lastError: string | null;

  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  fetchBalance: () => Promise<void>;
  fetchTransactions: () => Promise<void>;
  switchNetwork: (network: Network) => Promise<void>;
  setTheme: (theme: Theme) => void;
}

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, cb: (...args: unknown[]) => void) => void;
  selectedAddress?: string;
};

const ETHERSCAN_KEY = import.meta.env.VITE_ETHERSCAN_API_KEY ?? "";

const CHAIN_CONFIG: Record<
  Network,
  { chainId: string; etherscanBase: string }
> = {
  Mainnet: { chainId: "0x1", etherscanBase: "https://api.etherscan.io/api" },
  Sepolia: {
    chainId: "0xaa36a7",
    etherscanBase: "https://api-sepolia.etherscan.io/api",
  },
};

function chainIdToNetwork(chainId: number): Network {
  if (chainId === 1) return "Mainnet";
  if (chainId === 11155111) return "Sepolia";
  return "Mainnet";
}

let balanceInterval: ReturnType<typeof setInterval> | null = null;

function startBalancePolling(fetchBalance: () => Promise<void>) {
  stopBalancePolling();
  balanceInterval = setInterval(() => {
    fetchBalance().catch(() => {});
  }, 15_000);
}

function stopBalancePolling() {
  if (balanceInterval !== null) {
    clearInterval(balanceInterval);
    balanceInterval = null;
  }
}

export const useWalletStore = create<WalletState>((set, get) => {
  if (typeof window !== "undefined" && window.ethereum) {
    const ethereum = window.ethereum as EthereumProvider;

    ethereum.on?.("accountsChanged", (accounts: unknown) => {
      const accts = accounts as string[];
      if (!accts || accts.length === 0) {
        get().disconnectWallet();
      } else {
        set({ address: accts[0] });
        get()
          .fetchBalance()
          .catch(() => {});
        get()
          .fetchTransactions()
          .catch(() => {});
      }
    });

    ethereum.on?.("chainChanged", (chainIdHex: unknown) => {
      const newChainId = Number.parseInt(chainIdHex as string, 16);
      const newNetwork = chainIdToNetwork(newChainId);
      set({ chainId: newChainId, network: newNetwork });
      get()
        .fetchBalance()
        .catch(() => {});
      get()
        .fetchTransactions()
        .catch(() => {});
    });
  }

  return {
    address: null,
    isConnected: false,
    isConnecting: false,
    ethBalance: "0.0000",
    usdBalance: "0.00",
    ethPrice: 0,
    network: "Mainnet",
    chainId: null,
    theme: "dark",
    transactions: [],
    isFetchingBalance: false,
    isFetchingTxs: false,
    lastError: null,

    connectWallet: async () => {
      const ethereum = window.ethereum as EthereumProvider | undefined;

      if (!ethereum) {
        set({
          lastError:
            "MetaMask is not installed. Please install it from metamask.io",
        });
        return;
      }

      set({ isConnecting: true, lastError: null });
      try {
        await ethereum.request({ method: "eth_requestAccounts" });
        const provider = new ethers.BrowserProvider(
          window.ethereum as ethers.Eip1193Provider,
        );
        const network = await provider.getNetwork();
        const signer = await provider.getSigner();
        const address = await signer.getAddress();
        const chainId = Number(network.chainId);
        const detectedNetwork = chainIdToNetwork(chainId);

        set({
          address,
          chainId,
          network: detectedNetwork,
          isConnected: true,
          isConnecting: false,
        });
        await get().fetchBalance();
        await get().fetchTransactions();
        startBalancePolling(get().fetchBalance);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to connect wallet";
        set({ isConnecting: false, lastError: message });
      }
    },

    disconnectWallet: () => {
      stopBalancePolling();
      set({
        address: null,
        isConnected: false,
        ethBalance: "0.0000",
        usdBalance: "0.00",
        ethPrice: 0,
        transactions: [],
        chainId: null,
        lastError: null,
      });
    },

    fetchBalance: async () => {
      const { address } = get();
      if (!address || !window.ethereum) return;

      set({ isFetchingBalance: true });
      try {
        const provider = new ethers.BrowserProvider(
          window.ethereum as ethers.Eip1193Provider,
        );
        const rawBalance = await provider.getBalance(address);
        const eth = Number.parseFloat(ethers.formatEther(rawBalance));
        const ethFormatted = eth.toFixed(4);

        let ethPrice = get().ethPrice;
        try {
          const priceRes = await fetch(
            "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd",
          );
          if (priceRes.ok) {
            const priceData = (await priceRes.json()) as {
              ethereum?: { usd?: number };
            };
            ethPrice = priceData?.ethereum?.usd ?? ethPrice;
          }
        } catch {
          // CoinGecko unavailable — keep last known price
        }

        const usdValue = (eth * ethPrice).toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });

        set({
          ethBalance: ethFormatted,
          usdBalance: usdValue,
          ethPrice,
          isFetchingBalance: false,
        });
      } catch {
        set({ isFetchingBalance: false });
      }
    },

    fetchTransactions: async () => {
      const { address, network } = get();
      if (!address) return;

      set({ isFetchingTxs: true });
      try {
        const { etherscanBase } = CHAIN_CONFIG[network];
        const keyParam = ETHERSCAN_KEY ? `&apikey=${ETHERSCAN_KEY}` : "";
        const url = `${etherscanBase}?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&sort=desc&offset=25&page=1${keyParam}`;

        const res = await fetch(url);
        if (!res.ok) throw new Error("Etherscan fetch failed");

        const data = (await res.json()) as {
          status: string;
          result: Array<{
            hash: string;
            from: string;
            to: string;
            value: string;
            timeStamp: string;
            txreceipt_status: string;
            blockNumber: string;
            isError: string;
          }>;
        };

        if (data.status !== "1" || !Array.isArray(data.result)) {
          set({ isFetchingTxs: false, transactions: [] });
          return;
        }

        const ethPrice = get().ethPrice;
        const transactions: Transaction[] = data.result
          .slice(0, 25)
          .map((tx) => {
            const ethVal = Number.parseFloat(ethers.formatEther(tx.value));
            const usdVal = (ethVal * ethPrice).toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            });
            const isOutgoing = tx.from.toLowerCase() === address.toLowerCase();
            let status: Transaction["status"] = "confirmed";
            if (tx.isError === "1") status = "failed";
            else if (!tx.txreceipt_status) status = "pending";

            return {
              hash: tx.hash,
              type: isOutgoing ? "send" : "receive",
              from: tx.from,
              to: tx.to,
              value: `${isOutgoing ? "-" : "+"}${ethVal.toFixed(4)} ETH`,
              valueUSD: `${isOutgoing ? "-" : "+"}$${usdVal}`,
              timestamp: Number.parseInt(tx.timeStamp, 10) * 1000,
              status,
              blockNumber: tx.blockNumber
                ? Number.parseInt(tx.blockNumber, 10)
                : null,
            };
          });

        set({ transactions, isFetchingTxs: false });
      } catch {
        set({ isFetchingTxs: false });
      }
    },

    switchNetwork: async (network: Network) => {
      const ethereum = window.ethereum as EthereumProvider | undefined;
      if (!ethereum) return;

      try {
        await ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: CHAIN_CONFIG[network].chainId }],
        });
        const chainId = network === "Mainnet" ? 1 : 11155111;
        set({ network, chainId });
        await get().fetchBalance();
        await get().fetchTransactions();
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to switch network";
        set({ lastError: message });
      }
    },

    setTheme: (theme: Theme) => set({ theme }),
  };
});

// Auto-reconnect on app init if already authorized
if (typeof window !== "undefined" && window.ethereum) {
  const ethereum = window.ethereum as { selectedAddress?: string };
  if (ethereum.selectedAddress) {
    useWalletStore
      .getState()
      .connectWallet()
      .catch(() => {});
  }
}
