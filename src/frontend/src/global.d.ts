// Global type declarations for Web3 provider
declare interface Window {
  ethereum?: {
    request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
    on?: (event: string, cb: (...args: unknown[]) => void) => void;
    removeListener?: (event: string, cb: (...args: unknown[]) => void) => void;
    selectedAddress?: string;
    isMetaMask?: boolean;
  };
}
