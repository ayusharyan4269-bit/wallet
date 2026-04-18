import { GlassCard } from "@/components/GlassCard";
import { GlowButton } from "@/components/GlowButton";
import PageTransition from "@/components/PageTransition";
import { useWallet } from "@/hooks/useWallet";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import { ethers } from "ethers";
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Fuel,
  Wallet,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

interface SendFormData {
  recipient: string;
  amount: string;
  note: string;
}

function SuccessModal({
  txHash,
  network,
  onClose,
}: { txHash: string; network: string; onClose: () => void }) {
  const etherscanBase =
    network === "Mainnet"
      ? "https://etherscan.io/tx/"
      : "https://sepolia.etherscan.io/tx/";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="relative max-w-sm w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <GlassCard neon="cyan" elevated className="p-8 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              delay: 0.2,
              type: "spring",
              stiffness: 400,
              damping: 15,
            }}
            className="w-20 h-20 mx-auto mb-6 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center shadow-glow-cyan"
          >
            <CheckCircle2 className="w-10 h-10 text-accent" />
          </motion.div>
          <h3 className="text-xl font-display font-bold text-foreground mb-2">
            Transaction Sent!
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            Your ETH has been broadcast to the network
          </p>
          <p className="text-xs font-mono text-muted-foreground bg-muted/20 rounded-lg px-3 py-2 mb-4 break-all">
            {txHash}
          </p>
          <a
            href={`${etherscanBase}${txHash}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-accent hover:text-primary transition-colors mb-6"
            data-ocid="send.etherscan_link"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View on Etherscan
          </a>
          <GlowButton
            variant="cyan"
            size="md"
            onClick={onClose}
            className="w-full"
            data-ocid="send.success_close_button"
          >
            Close
          </GlowButton>
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
            data-ocid="send.modal_close_button"
          >
            <X className="w-4 h-4" />
          </button>
        </GlassCard>
      </motion.div>
    </motion.div>
  );
}

export default function SendPage() {
  const {
    ethBalance,
    ethPrice,
    isConnected,
    network,
    connectWallet,
    isConnecting,
  } = useWallet();
  const navigate = useNavigate();
  const [showSuccess, setShowSuccess] = useState(false);
  const [txHash, setTxHash] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [gasEstimate, setGasEstimate] = useState<string | null>(null);
  const [gasEth, setGasEth] = useState<number | null>(null);
  const [balanceWarning, setBalanceWarning] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<SendFormData>({ mode: "onBlur" });

  const amount = watch("amount");
  const recipientValue = watch("recipient");

  const estimateGas = async (to: string, amt: string) => {
    if (
      !window.ethereum ||
      !ethers.isAddress(to) ||
      !amt ||
      Number.isNaN(Number(amt))
    )
      return;
    try {
      const provider = new ethers.BrowserProvider(
        window.ethereum as ethers.Eip1193Provider,
      );
      const amtNum = Number.parseFloat(amt);
      if (amtNum <= 0) return;
      const gasUnits = await provider.estimateGas({
        to,
        value: ethers.parseEther(amt),
      });
      const feeData = await provider.getFeeData();
      const gasPrice = feeData.gasPrice ?? BigInt(0);
      const gasCostWei = gasUnits * gasPrice;
      const gasCostEth = Number.parseFloat(ethers.formatEther(gasCostWei));
      const gasCostUsd = gasCostEth * ethPrice;
      setGasEth(gasCostEth);
      setGasEstimate(
        `${gasCostEth.toFixed(6)} ETH (~$${gasCostUsd.toFixed(2)})`,
      );
      const totalNeeded = amtNum + gasCostEth;
      setBalanceWarning(totalNeeded > Number.parseFloat(ethBalance));
    } catch {
      setGasEstimate("Unable to estimate");
    }
  };

  const onSubmit = async (data: SendFormData) => {
    if (!window.ethereum) {
      toast.error("MetaMask not found. Please install MetaMask.");
      return;
    }

    if (!ethers.isAddress(data.recipient)) {
      toast.error("Invalid recipient address");
      return;
    }

    const amtNum = Number.parseFloat(data.amount);
    const balNum = Number.parseFloat(ethBalance);
    const gasCost = gasEth ?? 0;
    if (amtNum + gasCost > balNum) {
      toast.error("Insufficient balance (including gas)");
      return;
    }

    setIsLoading(true);
    try {
      const provider = new ethers.BrowserProvider(
        window.ethereum as ethers.Eip1193Provider,
      );
      const signer = await provider.getSigner();
      const tx = await signer.sendTransaction({
        to: data.recipient,
        value: ethers.parseEther(data.amount),
      });

      toast.info("Transaction submitted!", {
        description: `Hash: ${tx.hash.slice(0, 16)}...`,
        duration: 6000,
      });

      await tx.wait();
      setIsLoading(false);
      setTxHash(tx.hash);
      setShowSuccess(true);
      reset();
      setGasEstimate(null);
      setGasEth(null);
      setBalanceWarning(false);
    } catch (err: unknown) {
      setIsLoading(false);
      const errMsg =
        err instanceof Error
          ? err.message.includes("user rejected")
            ? "Transaction rejected by user"
            : err.message.length > 80
              ? `${err.message.slice(0, 80)}…`
              : err.message
          : "Transaction failed";
      toast.error("Transaction failed", { description: errMsg });
    }
  };

  if (!isConnected) {
    return (
      <PageTransition routeKey="send">
        <div
          className="max-w-xl flex items-center justify-center min-h-[60vh]"
          data-ocid="send.page"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center shadow-glow-purple">
              <Wallet className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-2xl font-display font-bold text-foreground mb-2">
              Wallet not connected
            </h2>
            <p className="text-muted-foreground mb-6 text-sm">
              Connect your MetaMask wallet to send ETH
            </p>
            <GlowButton
              variant="primary"
              size="md"
              onClick={() => connectWallet().catch(() => {})}
              isLoading={isConnecting}
              data-ocid="send.connect_wallet_button"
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
    <PageTransition routeKey="send">
      <div className="max-w-xl space-y-6" data-ocid="send.page">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Send ETH
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Transfer ETH to any address
          </p>
        </div>

        {/* Balance indicator */}
        <GlassCard className="p-4 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Available Balance
          </span>
          <div className="text-right">
            <span className="font-mono font-bold text-foreground">
              {ethBalance} ETH
            </span>
            {ethPrice > 0 && (
              <p className="text-xs text-muted-foreground">
                ≈ $
                {(Number.parseFloat(ethBalance) * ethPrice).toLocaleString(
                  "en-US",
                  {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  },
                )}
              </p>
            )}
          </div>
        </GlassCard>

        <GlassCard neon="purple" elevated className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Recipient */}
            <div>
              <label
                htmlFor="recipient"
                className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2"
              >
                Recipient Address
              </label>
              <input
                id="recipient"
                {...register("recipient", {
                  required: "Recipient address is required",
                  validate: (v) =>
                    ethers.isAddress(v) || "Invalid Ethereum address",
                })}
                onBlur={(e) => {
                  if (ethers.isAddress(e.target.value) && amount) {
                    estimateGas(e.target.value, amount).catch(() => {});
                  }
                }}
                placeholder="0x..."
                className={cn(
                  "w-full px-4 py-3 rounded-xl font-mono text-sm bg-muted/20 border transition-all duration-200",
                  "text-foreground placeholder:text-muted-foreground/50",
                  "focus:outline-none focus:ring-2 focus:ring-primary/40",
                  errors.recipient
                    ? "border-destructive/60"
                    : "border-border/30 hover:border-border/60",
                )}
                data-ocid="send.recipient_input"
              />
              {errors.recipient && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-1.5 text-xs text-destructive flex items-center gap-1"
                  data-ocid="send.recipient_field_error"
                >
                  <AlertCircle className="w-3 h-3" /> {errors.recipient.message}
                </motion.p>
              )}
            </div>

            {/* Amount */}
            <div>
              <label
                htmlFor="amount"
                className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2"
              >
                Amount (ETH)
              </label>
              <div className="relative">
                <input
                  id="amount"
                  {...register("amount", {
                    required: "Amount is required",
                    validate: (v) => {
                      const n = Number.parseFloat(v);
                      if (Number.isNaN(n) || n <= 0)
                        return "Enter a valid amount";
                      if (n < 0.0001) return "Minimum 0.0001 ETH";
                      if (n > Number.parseFloat(ethBalance))
                        return "Insufficient balance";
                      return true;
                    },
                  })}
                  onBlur={(e) => {
                    if (ethers.isAddress(recipientValue) && e.target.value) {
                      estimateGas(recipientValue, e.target.value).catch(
                        () => {},
                      );
                    }
                  }}
                  placeholder="0.00"
                  type="number"
                  step="0.0001"
                  className={cn(
                    "w-full px-4 py-3 pr-20 rounded-xl font-mono text-sm bg-muted/20 border transition-all duration-200",
                    "text-foreground placeholder:text-muted-foreground/50",
                    "focus:outline-none focus:ring-2 focus:ring-primary/40",
                    errors.amount
                      ? "border-destructive/60"
                      : "border-border/30 hover:border-border/60",
                  )}
                  data-ocid="send.amount_input"
                />
                <button
                  type="button"
                  onClick={() => {
                    const maxSafe = Math.max(
                      0,
                      Number.parseFloat(ethBalance) - (gasEth ?? 0.002),
                    ).toFixed(4);
                    setValue("amount", maxSafe);
                    if (ethers.isAddress(recipientValue)) {
                      estimateGas(recipientValue, maxSafe).catch(() => {});
                    }
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-primary hover:text-accent transition-colors"
                  data-ocid="send.max_button"
                >
                  MAX
                </button>
              </div>
              {amount && !errors.amount && ethPrice > 0 && (
                <p className="mt-1 text-xs text-muted-foreground">
                  ≈ $
                  {(Number.parseFloat(amount || "0") * ethPrice).toLocaleString(
                    "en-US",
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    },
                  )}{" "}
                  USD
                </p>
              )}
              {errors.amount && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-1.5 text-xs text-destructive flex items-center gap-1"
                  data-ocid="send.amount_field_error"
                >
                  <AlertCircle className="w-3 h-3" /> {errors.amount.message}
                </motion.p>
              )}
            </div>

            {/* Note */}
            <div>
              <label
                htmlFor="note"
                className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2"
              >
                Note (optional)
              </label>
              <input
                id="note"
                {...register("note")}
                placeholder="What's this for?"
                className="w-full px-4 py-3 rounded-xl text-sm bg-muted/20 border border-border/30 hover:border-border/60 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all duration-200"
                data-ocid="send.note_input"
              />
            </div>

            {/* Gas estimate */}
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-muted/10 border border-border/20">
              <Fuel className="w-4 h-4 text-muted-foreground shrink-0" />
              <span className="text-xs text-muted-foreground">
                Estimated Gas:
              </span>
              <span className="text-xs font-mono text-foreground ml-1">
                {gasEstimate ?? "Enter recipient + amount to estimate"}
              </span>
            </div>

            {/* Balance warning */}
            <AnimatePresence>
              {balanceWarning && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-2 px-4 py-3 rounded-xl bg-warning/5 border border-warning/30"
                  data-ocid="send.balance_warning"
                >
                  <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                  <p className="text-xs text-warning">
                    Total amount + gas exceeds your available balance
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <GlowButton
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              disabled={isLoading || balanceWarning}
              className="w-full"
              data-ocid="send.submit_button"
            >
              <ArrowUpRight className="w-5 h-5 mr-2" />
              {isLoading ? "Sending…" : "Send ETH"}
            </GlowButton>
          </form>
        </GlassCard>
      </div>

      <AnimatePresence>
        {showSuccess && (
          <SuccessModal
            txHash={txHash}
            network={network}
            onClose={() => {
              setShowSuccess(false);
              navigate({ to: "/activity" });
            }}
          />
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
