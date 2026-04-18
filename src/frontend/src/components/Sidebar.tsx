import { GlowButton } from "@/components/GlowButton";
import { useWallet } from "@/hooks/useWallet";
import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  ArrowUpRight,
  ChevronDown,
  Download,
  LayoutDashboard,
  Settings,
  Wallet,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { GlassCard } from "./GlassCard";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Send", href: "/send", icon: ArrowUpRight },
  { label: "Receive", href: "/receive", icon: Download },
  { label: "Activity", href: "/activity", icon: Activity },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const router = useRouterState();
  const currentPath = router.location.pathname;
  const {
    network,
    isConnected,
    isConnecting,
    connectWallet,
    truncatedAddress,
  } = useWallet();

  const shortAddress = truncatedAddress ?? "Not connected";

  return (
    <aside className="w-64 shrink-0 flex flex-col h-full">
      <GlassCard className="flex-1 flex flex-col p-4 rounded-2xl border-border/20 bg-sidebar/60">
        {/* Logo */}
        <div className="flex items-center gap-3 px-2 py-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-glow-purple">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-display font-bold text-foreground text-sm leading-tight">
              NeonVault
            </p>
            <p className="text-[10px] text-muted-foreground font-mono truncate max-w-[120px]">
              {shortAddress}
            </p>
          </div>
        </div>

        {/* Network badge */}
        <div className="mx-2 mb-6 flex items-center gap-2 px-3 py-2 rounded-xl bg-muted/30 border border-border/20">
          <span
            className={cn(
              "w-2 h-2 rounded-full shrink-0",
              !isConnected
                ? "bg-muted-foreground/40"
                : network === "Mainnet"
                  ? "bg-accent shadow-glow-cyan animate-pulse"
                  : "bg-warning",
            )}
          />
          <span className="text-xs font-mono text-muted-foreground">
            {isConnected
              ? network === "Mainnet"
                ? "Ethereum Mainnet"
                : "Sepolia Testnet"
              : "Not Connected"}
          </span>
          <ChevronDown className="w-3 h-3 ml-auto text-muted-foreground" />
        </div>

        {/* Nav */}
        <nav className="flex-1 flex flex-col gap-1" data-ocid="sidebar.nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? currentPath === "/"
                : currentPath.startsWith(item.href);

            return (
              <Link
                key={item.href}
                to={item.href}
                className="relative"
                data-ocid={`sidebar.${item.label.toLowerCase()}_link`}
              >
                <motion.div
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer",
                    isActive
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/20",
                  )}
                  whileHover={!isActive ? { x: 2 } : {}}
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active-bg"
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/80 to-primary/40 shadow-glow-purple"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 30,
                      }}
                    />
                  )}
                  <Icon
                    className={cn(
                      "w-4 h-4 relative z-10 shrink-0",
                      isActive
                        ? "drop-shadow-[0_0_8px_rgba(192,132,250,0.8)]"
                        : "",
                    )}
                  />
                  <span className="relative z-10">{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active-dot"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-foreground/80 relative z-10 shadow-[0_0_6px_rgba(255,255,255,0.5)]"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 30,
                      }}
                    />
                  )}
                </motion.div>
              </Link>
            );
          })}
        </nav>

        {/* Wallet footer */}
        <div className="mt-4 pt-4 border-t border-border/20 px-2">
          {isConnected ? (
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary/40 to-accent/40 flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-accent" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground truncate">
                  {shortAddress}
                </p>
                <p className="text-[10px] text-muted-foreground">{network}</p>
              </div>
            </div>
          ) : (
            <GlowButton
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={() => connectWallet().catch(() => {})}
              isLoading={isConnecting}
              data-ocid="sidebar.connect_button"
            >
              <Wallet className="w-3.5 h-3.5 mr-1.5" />
              Connect Wallet
            </GlowButton>
          )}
        </div>
      </GlassCard>
    </aside>
  );
}
