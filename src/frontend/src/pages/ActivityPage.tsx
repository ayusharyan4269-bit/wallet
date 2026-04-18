import { GlassCard } from "@/components/GlassCard";
import { GlowButton } from "@/components/GlowButton";
import PageTransition from "@/components/PageTransition";
import { useWallet } from "@/hooks/useWallet";
import { cn } from "@/lib/utils";
import type { Transaction } from "@/store/wallet";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  Filter,
  RefreshCw,
  Search,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

type FilterType = "all" | "send" | "receive";

function TxIcon({ type }: { type: Transaction["type"] }) {
  const config = {
    receive: { icon: ArrowDownLeft, color: "text-accent", bg: "bg-accent/10" },
    send: { icon: ArrowUpRight, color: "text-primary", bg: "bg-primary/10" },
  }[type];
  const Icon = config.icon;
  return (
    <div
      className={cn(
        "w-11 h-11 rounded-xl flex items-center justify-center shrink-0",
        config.bg,
        config.color,
      )}
    >
      <Icon className="w-5 h-5" />
    </div>
  );
}

function relativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 30) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ActivityPage() {
  const {
    transactions,
    isFetchingTxs,
    isConnected,
    network,
    fetchTransactions,
    connectWallet,
    isConnecting,
  } = useWallet();
  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");

  const filtered = transactions.filter((tx) => {
    const matchesFilter = filter === "all" || tx.type === filter;
    const matchesSearch =
      !search ||
      tx.hash.toLowerCase().includes(search.toLowerCase()) ||
      tx.from.toLowerCase().includes(search.toLowerCase()) ||
      tx.to.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const etherscanBase =
    network === "Mainnet"
      ? "https://etherscan.io/tx/"
      : "https://sepolia.etherscan.io/tx/";

  const filters: { key: FilterType; label: string }[] = [
    { key: "all", label: "All" },
    { key: "receive", label: "Received" },
    { key: "send", label: "Sent" },
  ];

  if (!isConnected) {
    return (
      <PageTransition routeKey="activity">
        <div
          className="max-w-3xl flex items-center justify-center min-h-[60vh]"
          data-ocid="activity.page"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
            data-ocid="activity.empty_state"
          >
            <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-muted/20 border border-border/20 flex items-center justify-center">
              <Wallet className="w-10 h-10 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-display font-bold text-foreground mb-2">
              Connect to view activity
            </h2>
            <p className="text-muted-foreground mb-6 text-sm">
              Your real transaction history from Etherscan will appear here
            </p>
            <GlowButton
              variant="primary"
              size="md"
              onClick={() => connectWallet().catch(() => {})}
              isLoading={isConnecting}
              data-ocid="activity.connect_wallet_button"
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
    <PageTransition routeKey="activity">
      <div className="max-w-3xl space-y-6" data-ocid="activity.page">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              Activity
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Your transaction history
            </p>
          </div>
          <GlowButton
            variant="ghost"
            size="sm"
            onClick={() => fetchTransactions().catch(() => {})}
            isLoading={isFetchingTxs}
            data-ocid="activity.refresh_button"
          >
            <RefreshCw className="w-4 h-4 mr-1.5" />
            Refresh
          </GlowButton>
        </div>

        {/* Search + Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-48 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by hash or address..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-muted/20 border border-border/30 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
              data-ocid="activity.search_input"
            />
          </div>
          <div className="flex gap-1.5" data-ocid="activity.filter.tab">
            {filters.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={cn(
                  "px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200",
                  filter === f.key
                    ? "bg-primary text-primary-foreground shadow-glow-purple"
                    : "bg-muted/20 text-muted-foreground hover:text-foreground hover:bg-muted/40 border border-border/20",
                )}
                data-ocid={`activity.filter_${f.key}_tab`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loading state */}
        {isFetchingTxs && transactions.length === 0 && (
          <div className="space-y-3" data-ocid="activity.loading_state">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 rounded-xl bg-muted/20 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Transaction list */}
        {!isFetchingTxs && filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
            data-ocid="activity.empty_state"
          >
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-muted/20 border border-border/20 flex items-center justify-center">
              <Filter className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-display font-semibold text-foreground mb-2">
              No transactions found
            </h3>
            <p className="text-sm text-muted-foreground">
              {transactions.length === 0
                ? "No transactions on this address yet"
                : "Try adjusting the filter or search"}
            </p>
          </motion.div>
        ) : (
          <GlassCard
            elevated
            className="divide-y divide-border/20 overflow-hidden"
          >
            {filtered.map((tx, i) => (
              <motion.a
                key={tx.hash}
                href={`${etherscanBase}${tx.hash}`}
                target="_blank"
                rel="noreferrer"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06, duration: 0.3 }}
                className="flex items-center gap-4 p-4 hover:bg-muted/10 transition-colors group cursor-pointer"
                data-ocid={`activity.tx.item.${i + 1}`}
              >
                <TxIcon type={tx.type} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {tx.type === "receive" ? "Received ETH" : "Sent ETH"}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Clock className="w-3 h-3 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">
                      {relativeTime(tx.timestamp)}
                    </p>
                    <span className="text-muted-foreground/30">·</span>
                    <p className="text-xs font-mono text-muted-foreground group-hover:text-primary transition-colors truncate max-w-24">
                      {tx.hash.slice(0, 10)}...
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground/60 font-mono mt-0.5 truncate">
                    {tx.type === "send"
                      ? `To: ${tx.to.slice(0, 8)}...${tx.to.slice(-4)}`
                      : `From: ${tx.from.slice(0, 8)}...${tx.from.slice(-4)}`}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p
                    className={cn(
                      "text-sm font-mono font-semibold",
                      tx.type === "receive" ? "text-accent" : "text-foreground",
                    )}
                  >
                    {tx.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{tx.valueUSD}</p>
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
          </GlassCard>
        )}
      </div>
    </PageTransition>
  );
}
