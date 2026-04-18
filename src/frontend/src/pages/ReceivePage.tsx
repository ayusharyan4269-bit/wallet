import { GlassCard } from "@/components/GlassCard";
import { GlowButton } from "@/components/GlowButton";
import PageTransition from "@/components/PageTransition";
import { useWallet } from "@/hooks/useWallet";
import { Check, Copy, Wallet, Waves, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

function WalletCard() {
  const { address, ethBalance, network } = useWallet();
  const displayAddress = address ?? "Not connected";
  const shortAddr = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : "—";
  const [copied, setCopied] = useState(false);
  const [ripple, setRipple] = useState(false);

  const handleCopy = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopied(true);
    setRipple(true);
    toast.success("Address copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
    setTimeout(() => setRipple(false), 800);
  };

  return (
    <motion.div
      className="relative cursor-pointer select-none"
      whileHover={{ scale: 1.02, rotateY: 3 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      onClick={handleCopy}
      style={{ transformStyle: "preserve-3d", perspective: 1000 }}
      data-ocid="receive.wallet_card"
    >
      {/* Glow layers */}
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary/30 to-accent/30 blur-xl" />
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary/10 to-accent/10 blur-2xl scale-110" />

      {/* Card */}
      <div className="relative rounded-3xl overflow-hidden border border-border/30 shadow-glow-purple">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[oklch(0.18_0.06_280)] via-[oklch(0.14_0.04_260)] to-[oklch(0.16_0.08_200)]" />

        {/* Animated wave lines */}
        <div className="absolute inset-0 overflow-hidden opacity-20">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute w-[200%] h-px bg-gradient-to-r from-transparent via-primary to-transparent"
              style={{ top: `${30 + i * 25}%` }}
              animate={{ x: ["-50%", "0%"] }}
              transition={{
                duration: 3 + i,
                repeat: Number.POSITIVE_INFINITY,
                ease: "linear",
                delay: i * 0.7,
              }}
            />
          ))}
        </div>

        {/* Ripple on tap */}
        {ripple && (
          <motion.div
            initial={{ width: 0, height: 0, opacity: 0.5 }}
            animate={{ width: 600, height: 600, opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/30 pointer-events-none"
          />
        )}

        <div className="relative p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-glow-purple">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-foreground text-sm">
                NeonVault
              </span>
            </div>
            <span className="text-xs font-mono text-accent">{network}</span>
          </div>

          {/* Balance */}
          <div className="mb-8">
            <p className="text-xs text-muted-foreground mb-1">Balance</p>
            <p className="text-3xl font-display font-bold text-foreground">
              {ethBalance} ETH
            </p>
          </div>

          {/* Address */}
          <div className="flex items-end justify-between">
            <div>
              <p className="font-mono text-sm text-foreground">{shortAddr}</p>
              <p className="font-mono text-xs text-muted-foreground mt-0.5 break-all">
                {displayAddress.length > 20 ? "" : displayAddress}
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              {copied ? (
                <Check className="w-3.5 h-3.5 text-accent" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copied ? "Copied!" : "Tap to copy"}</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function ReceivePage() {
  const { address, isConnected, connectWallet, isConnecting } = useWallet();
  const [copied, setCopied] = useState(false);

  const copyFull = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopied(true);
    toast.success("Full address copied!");
    setTimeout(() => setCopied(false), 2500);
  };

  if (!isConnected) {
    return (
      <PageTransition routeKey="receive">
        <div
          className="max-w-xl flex items-center justify-center min-h-[60vh]"
          data-ocid="receive.page"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-accent/10 border border-accent/30 flex items-center justify-center shadow-glow-cyan">
              <Wallet className="w-10 h-10 text-accent" />
            </div>
            <h2 className="text-2xl font-display font-bold text-foreground mb-2">
              Wallet not connected
            </h2>
            <p className="text-muted-foreground mb-6 text-sm">
              Connect your MetaMask wallet to view your receive address
            </p>
            <GlowButton
              variant="cyan"
              size="md"
              onClick={() => connectWallet().catch(() => {})}
              isLoading={isConnecting}
              data-ocid="receive.connect_wallet_button"
            >
              <Wallet className="w-4 h-4 mr-2" />
              Connect Wallet
            </GlowButton>
          </motion.div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition routeKey="receive">
      <div className="max-w-xl space-y-8" data-ocid="receive.page">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Receive ETH
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Share your address to receive funds
          </p>
        </div>

        {/* Animated Wallet Card */}
        <WalletCard />

        {/* Address info */}
        <GlassCard neon="cyan" className="p-5 text-center">
          <Waves className="w-6 h-6 text-accent mx-auto mb-3 drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]" />
          <p className="text-xs text-muted-foreground mb-1">
            Your Wallet Address
          </p>
          <p className="font-mono text-sm font-bold text-accent break-all">
            {address ?? "Not connected"}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Only send ETH and ERC-20 tokens to this address
          </p>
        </GlassCard>

        {/* Full address */}
        <GlassCard elevated className="p-5">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Full Address
          </p>
          <div className="font-mono text-xs text-foreground bg-muted/20 rounded-xl px-4 py-3 break-all border border-border/20 mb-4">
            {address ?? "Connect your wallet first"}
          </div>
          <GlowButton
            variant="primary"
            size="md"
            onClick={copyFull}
            className="w-full"
            data-ocid="receive.copy_button"
            disabled={!address}
          >
            {copied ? (
              <Check className="w-4 h-4 mr-2" />
            ) : (
              <Copy className="w-4 h-4 mr-2" />
            )}
            {copied ? "Copied!" : "Copy Full Address"}
          </GlowButton>
        </GlassCard>

        {/* Warning */}
        <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-warning/5 border border-warning/20">
          <span className="text-warning text-sm mt-0.5">⚠️</span>
          <p className="text-xs text-muted-foreground">
            Only send{" "}
            <strong className="text-foreground">Ethereum (ETH)</strong> and
            ERC-20 tokens to this address. Sending other assets may result in
            permanent loss.
          </p>
        </div>
      </div>
    </PageTransition>
  );
}
