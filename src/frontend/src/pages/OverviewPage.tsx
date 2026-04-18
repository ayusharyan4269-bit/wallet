import { GlassCard } from "@/components/GlassCard";
import { GlowButton } from "@/components/GlowButton";
import PageTransition from "@/components/PageTransition";
import { useWallet } from "@/hooks/useWallet";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  RefreshCw,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

function AnimatedNumber({
  target,
  prefix = "",
  suffix = "",
}: { target: string; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    const numeric = Number.parseFloat(target.replace(/,/g, ""));
    if (Number.isNaN(numeric)) {
      setDisplay(target);
      return;
    }
    const duration = 1200;
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      const current = (eased * numeric).toFixed(target.includes(".") ? 2 : 0);
      setDisplay(
        Number(current).toLocaleString("en-US", {
          minimumFractionDigits: target.includes(".") ? 2 : 0,
        }),
      );
      if (progress < 1) requestAnimationFrame(tick);
      else setDisplay(target);
    };
    requestAnimationFrame(tick);
  }, [target]);

  return (
    <span>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

function BalanceSkeleton() {
  return (
    <div className="animate-pulse space-y-3" data-ocid="overview.loading_state">
      <div className="h-12 w-64 bg-muted/30 rounded-xl" />
      <div className="h-6 w-40 bg-muted/20 rounded-xl" />
    </div>
  );
}

export default function OverviewPage() {
  const {
    address,
    ethBalance,
    usdBalance,
    ethPrice,
    transactions,
    network,
    isConnected,
    isFetchingBalance,
    connectWallet,
    isConnecting,
    fetchBalance,
  } = useWallet();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const shortAddr = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : "Not connected";

  const copyAddress = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopied(true);
    toast.success("Address copied!", {
      description: "Wallet address copied to clipboard",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const recentTx = transactions.slice(0, 4);
  const etherscanBase =
    network === "Mainnet"
      ? "https://etherscan.io/tx/"
      : "https://sepolia.etherscan.io/tx/";

  if (!isConnected) {
    return (
      <PageTransition routeKey="overview">
        <div
          className="max-w-5xl flex items-center justify-center min-h-[70vh]"
          data-ocid="overview.page"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-primary/30 to-accent/30 border border-border/30 flex items-center justify-center shadow-glow-purple">
              <Wallet className="w-12 h-12 text-primary" />
            </div>
            <h2 className="text-3xl font-display font-bold text-foreground mb-3">
              Connect your wallet
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xs mx-auto">
              Connect MetaMask to view your real ETH balance and transaction
              history
            </p>
            <GlowButton
              variant="primary"
              size="lg"
              onClick={() => connectWallet().catch(() => {})}
              isLoading={isConnecting}
              data-ocid="overview.connect_wallet_button"
            >
              <Wallet className="w-5 h-5 mr-2" />
              Connect MetaMask
            </GlowButton>
          </motion.div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition routeKey="overview">
      <div className="max-w-5xl space-y-6" data-ocid="overview.page">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              Overview
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {network === "Mainnet" ? "Ethereum Mainnet" : "Sepolia Testnet"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "px-3 py-1.5 rounded-xl border text-xs font-mono font-semibold",
                network === "Mainnet"
                  ? "bg-accent/10 border-accent/30 text-accent"
                  : "bg-warning/10 border-warning/30 text-warning",
              )}
            >
              <span
                className={cn(
                  "inline-block w-1.5 h-1.5 rounded-full mr-1.5 mb-0.5 animate-pulse",
                  network === "Mainnet" ? "bg-accent" : "bg-warning",
                )}
              />
              {network}
            </div>
            <button
              type="button"
              onClick={() => fetchBalance().catch(() => {})}
              className="p-1.5 rounded-lg bg-muted/20 border border-border/20 text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-all"
              aria-label="Refresh balance"
              data-ocid="overview.refresh_button"
            >
              <RefreshCw
                className={cn(
                  "w-3.5 h-3.5",
                  isFetchingBalance && "animate-spin",
                )}
              />
            </button>
          </div>
        </div>

        {/* Balance Hero Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <GlassCard
            neon="purple"
            tilt
            elevated
            className="relative overflow-hidden"
          >
            <div
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "url(/assets/generated/wallet-hero-bg.dim_1400x800.jpg)",
                backgroundSize: "cover",
                backgroundPosition: "center 30%",
              }}
            />
            <div className="relative z-10 p-8">
              <div className="flex items-start justify-between mb-8">
                <div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                    Total Balance
                  </p>
                  {isFetchingBalance ? (
                    <BalanceSkeleton />
                  ) : (
                    <>
                      <h2 className="text-5xl font-display font-bold text-foreground tracking-tight">
                        $<AnimatedNumber target={usdBalance} />{" "}
                        <span className="text-2xl text-muted-foreground">
                          USD
                        </span>
                      </h2>
                      <p className="mt-2 text-lg text-muted-foreground font-mono">
                        <AnimatedNumber target={ethBalance} suffix=" ETH" />
                        <span className="ml-3 text-sm text-accent drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]">
                          <TrendingUp className="inline w-3.5 h-3.5 mr-1" />
                          Live price
                        </span>
                      </p>
                    </>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground mb-2">
                    ETH Price
                  </p>
                  <p className="text-xl font-bold font-mono text-foreground">
                    $
                    {ethPrice > 0
                      ? ethPrice.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })
                      : "—"}
                  </p>
                </div>
              </div>

              {/* Address + Quick actions */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={copyAddress}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card/30 backdrop-blur-md border border-border/30 hover:border-primary/40 transition-all duration-200 group"
                  data-ocid="overview.copy_address_button"
                >
                  <span className="font-mono text-sm text-foreground">
                    {shortAddr}
                  </span>
                  {copied ? (
                    <Check className="w-4 h-4 text-accent" />
                  ) : (
                    <Copy className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  )}
                </button>
                <GlowButton
                  variant="primary"
                  size="sm"
                  onClick={() => navigate({ to: "/send" })}
                  data-ocid="overview.send_button"
                >
                  <ArrowUpRight className="w-4 h-4 mr-1.5" /> Send
                </GlowButton>
                <GlowButton
                  variant="cyan"
                  size="sm"
                  onClick={() => navigate({ to: "/receive" })}
                  data-ocid="overview.receive_button"
                >
                  <ArrowDownLeft className="w-4 h-4 mr-1.5" /> Receive
                </GlowButton>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4">
          {[
            {
              label: "Network",
              value: network,
              change: network === "Mainnet" ? "Live Ethereum" : "Test network",
              positive: true,
            },
            {
              label: "ETH Price",
              value:
                ethPrice > 0
                  ? `$${ethPrice.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
                  : "—",
              change: "CoinGecko live",
              positive: true,
            },
            {
              label: "Transactions",
              value: String(transactions.length),
              change: "All time",
              positive: true,
            },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.07 }}
            >
              <GlassCard hover className="p-4">
                <p className="text-xs text-muted-foreground mb-1">
                  {stat.label}
                </p>
                <p className="text-xl font-bold font-mono text-foreground">
                  {stat.value}
                </p>
                <p className="text-xs text-accent mt-1">{stat.change}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <GlassCard elevated className="p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-semibold text-foreground">
                Recent Activity
              </h3>
              <button
                type="button"
                onClick={() => navigate({ to: "/activity" })}
                className="text-xs text-primary hover:text-accent transition-colors flex items-center gap-1"
                data-ocid="overview.view_all_link"
              >
                View all <ExternalLink className="w-3 h-3" />
              </button>
            </div>
            {recentTx.length === 0 ? (
              <p
                className="text-sm text-muted-foreground text-center py-6"
                data-ocid="overview.tx.empty_state"
              >
                No transactions yet. Send or receive ETH to get started.
              </p>
            ) : (
              <div className="space-y-3">
                {recentTx.map((tx, i) => (
                  <motion.a
                    key={tx.hash}
                    href={`${etherscanBase}${tx.hash}`}
                    target="_blank"
                    rel="noreferrer"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.35 + i * 0.05 }}
                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/20 transition-colors cursor-pointer"
                    data-ocid={`overview.tx.item.${i + 1}`}
                  >
                    <div
                      className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                        tx.type === "receive"
                          ? "bg-accent/10 text-accent"
                          : "bg-primary/10 text-primary",
                      )}
                    >
                      {tx.type === "receive" ? (
                        <ArrowDownLeft className="w-5 h-5" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {tx.type === "receive" ? "Received" : "Sent"} ETH
                      </p>
                      <p className="text-xs text-muted-foreground font-mono truncate">
                        {tx.hash.slice(0, 10)}...{tx.hash.slice(-6)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p
                        className={cn(
                          "text-sm font-mono font-semibold",
                          tx.type === "receive"
                            ? "text-accent"
                            : "text-foreground",
                        )}
                      >
                        {tx.value}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {tx.valueUSD}
                      </p>
                    </div>
                    <div
                      className={cn(
                        "text-xs px-2 py-0.5 rounded-full border shrink-0",
                        tx.status === "confirmed"
                          ? "text-accent border-accent/30 bg-accent/10"
                          : tx.status === "pending"
                            ? "text-warning border-warning/30 bg-warning/10"
                            : "text-destructive border-destructive/30 bg-destructive/10",
                      )}
                    >
                      {tx.status}
                    </div>
                  </motion.a>
                ))}
              </div>
            )}
          </GlassCard>
        </motion.div>
      </div>
    </PageTransition>
  );
}
