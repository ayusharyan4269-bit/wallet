import { GlassCard } from "@/components/GlassCard";
import { GlowButton } from "@/components/GlowButton";
import PageTransition from "@/components/PageTransition";
import { useWallet } from "@/hooks/useWallet";
import { cn } from "@/lib/utils";
import type { Network } from "@/store/wallet";
import {
  Bell,
  Check,
  ChevronRight,
  Copy,
  Globe,
  Hash,
  Moon,
  Shield,
  Sun,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

function Toggle({
  checked,
  onChange,
}: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative w-11 h-6 rounded-full border-2 transition-all duration-300",
        checked
          ? "bg-primary border-primary/40 shadow-glow-purple"
          : "bg-muted/40 border-border/40",
      )}
      data-ocid="settings.toggle"
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-300",
          checked ? "translate-x-5" : "translate-x-0",
        )}
      />
    </button>
  );
}

export default function SettingsPage() {
  const {
    address,
    ethBalance,
    network,
    chainId,
    theme,
    switchNetwork,
    setTheme,
    disconnectWallet,
    isConnected,
    connectWallet,
    isConnecting,
  } = useWallet();
  const [notifications, setNotifications] = useState(true);
  const [copiedAddr, setCopiedAddr] = useState(false);

  const isDark = theme === "dark";
  const shortAddr = address
    ? `${address.slice(0, 8)}...${address.slice(-6)}`
    : "Not connected";

  const copyAddr = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopiedAddr(true);
    toast.success("Address copied!");
    setTimeout(() => setCopiedAddr(false), 2000);
  };

  const handleNetworkSwitch = async (net: Network) => {
    if (!isConnected) {
      toast.error("Connect wallet first to switch network");
      return;
    }
    try {
      await switchNetwork(net);
      toast.success(`Switched to ${net}`, {
        description:
          net === "Sepolia"
            ? "Test network — no real funds"
            : "Live Ethereum mainnet",
      });
    } catch {
      toast.error("Failed to switch network");
    }
  };

  const handleDisconnect = () => {
    disconnectWallet();
    toast.success("Wallet disconnected");
  };

  const settingsSections = [
    {
      title: "Appearance",
      icon: Sun,
      items: [
        {
          label: "Dark Mode",
          description: "Toggle dark/light theme",
          control: (
            <Toggle
              checked={isDark}
              onChange={(v) => {
                setTheme(v ? "dark" : "light");
                toast.success(v ? "Dark mode enabled" : "Light mode enabled");
              }}
            />
          ),
        },
      ],
    },
    {
      title: "Notifications",
      icon: Bell,
      items: [
        {
          label: "Transaction Alerts",
          description: "Get notified on transfers",
          control: (
            <Toggle checked={notifications} onChange={setNotifications} />
          ),
        },
      ],
    },
    {
      title: "Security",
      icon: Shield,
      items: [
        {
          label: "Biometric Auth",
          description: "Use fingerprint or Face ID",
          control: (
            <Toggle
              checked={false}
              onChange={() => toast.info("Coming soon")}
            />
          ),
        },
        {
          label: "Auto-lock",
          description: "After 5 minutes of inactivity",
          control: (
            <button
              type="button"
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              data-ocid="settings.autolock_button"
            >
              5 min <ChevronRight className="w-3 h-3" />
            </button>
          ),
        },
      ],
    },
  ];

  return (
    <PageTransition routeKey="settings">
      <div className="max-w-xl space-y-6" data-ocid="settings.page">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Settings
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your wallet preferences
          </p>
        </div>

        {/* Wallet Info */}
        <GlassCard neon="purple" elevated className="p-6">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/40 to-accent/40 flex items-center justify-center border border-border/30 shadow-glow-purple">
              <span className="text-2xl">⚡</span>
            </div>
            <div>
              <p className="font-display font-bold text-foreground text-lg">
                {isConnected ? "Connected Wallet" : "No Wallet Connected"}
              </p>
              <p className="text-sm text-muted-foreground">
                {isConnected ? `${ethBalance} ETH` : "Connect to view balance"}
              </p>
            </div>
          </div>

          {isConnected && address ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-muted/20 border border-border/20">
                <span className="font-mono text-xs text-muted-foreground">
                  {shortAddr}
                </span>
                <button
                  type="button"
                  onClick={copyAddr}
                  aria-label="Copy wallet address"
                  className="text-muted-foreground hover:text-primary transition-colors"
                  data-ocid="settings.copy_address_button"
                >
                  {copiedAddr ? (
                    <Check className="w-4 h-4 text-accent" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              {chainId !== null && (
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-muted/10 border border-border/10">
                  <Hash className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    Chain ID:
                  </span>
                  <span className="text-xs font-mono text-foreground">
                    {chainId}
                  </span>
                  <span className="ml-auto text-xs font-semibold text-accent">
                    {network}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <GlowButton
              variant="primary"
              size="sm"
              onClick={() => connectWallet().catch(() => {})}
              isLoading={isConnecting}
              data-ocid="settings.connect_wallet_button"
            >
              <Wallet className="w-4 h-4 mr-2" />
              Connect MetaMask
            </GlowButton>
          )}
        </GlassCard>

        {/* Network Switcher */}
        <GlassCard elevated className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-4 h-4 text-accent" />
            <h3 className="font-semibold text-foreground text-sm">Network</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {(["Mainnet", "Sepolia"] as Network[]).map((net) => (
              <motion.button
                key={net}
                type="button"
                onClick={() => {
                  handleNetworkSwitch(net).catch(() => {});
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "p-4 rounded-xl border transition-all duration-200 text-left",
                  network === net
                    ? "bg-primary/15 border-primary/40 shadow-glow-purple"
                    : "bg-muted/10 border-border/20 hover:border-border/40",
                )}
                data-ocid={`settings.network_${net.toLowerCase()}_button`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className={cn(
                      "w-2 h-2 rounded-full",
                      network === net
                        ? net === "Mainnet"
                          ? "bg-accent shadow-glow-cyan animate-pulse"
                          : "bg-warning"
                        : "bg-muted-foreground/40",
                    )}
                  />
                  <span className="text-sm font-semibold text-foreground">
                    {net}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {net === "Mainnet" ? "Live Ethereum" : "Test network"}
                </p>
              </motion.button>
            ))}
          </div>
        </GlassCard>

        {/* Settings Sections */}
        {settingsSections.map((section) => {
          const Icon = section.icon;
          return (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <GlassCard elevated className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Icon className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold text-foreground text-sm">
                    {section.title}
                  </h3>
                </div>
                <div className="space-y-3">
                  {section.items.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between py-2"
                    >
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {item.label}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                      {item.control}
                    </div>
                  ))}
                </div>
              </GlassCard>
            </motion.div>
          );
        })}

        {/* Danger Zone */}
        <GlassCard className="p-5 border-destructive/20">
          <h3 className="font-semibold text-destructive text-sm mb-3">
            Danger Zone
          </h3>
          <GlowButton
            variant="destructive"
            size="md"
            className="w-full"
            onClick={handleDisconnect}
            disabled={!isConnected}
            data-ocid="settings.disconnect_button"
          >
            Disconnect Wallet
          </GlowButton>
        </GlassCard>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground pb-4">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            className="text-primary hover:text-accent transition-colors"
            target="_blank"
            rel="noreferrer"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </PageTransition>
  );
}
