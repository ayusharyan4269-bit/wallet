import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import { type ButtonHTMLAttributes, forwardRef, useRef } from "react";

type GlowVariant = "primary" | "cyan" | "ghost" | "destructive";

interface GlowButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GlowVariant;
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

const variantMap: Record<GlowVariant, string> = {
  primary:
    "bg-gradient-to-r from-primary to-[oklch(0.58_0.28_260)] text-primary-foreground shadow-glow-purple hover:shadow-[0_0_32px_rgba(192,132,250,0.5)]",
  cyan: "bg-gradient-to-r from-accent to-[oklch(0.60_0.25_195)] text-accent-foreground shadow-glow-cyan hover:shadow-[0_0_32px_rgba(34,211,238,0.5)]",
  ghost:
    "bg-card/30 border border-border/40 text-foreground hover:bg-card/50 hover:border-primary/40 backdrop-blur-md",
  destructive:
    "bg-gradient-to-r from-destructive to-[oklch(0.58_0.28_15)] text-destructive-foreground hover:shadow-[0_0_32px_rgba(239,68,68,0.4)]",
};

const sizeMap = {
  sm: "px-3 py-1.5 text-sm rounded-lg",
  md: "px-5 py-2.5 text-sm rounded-xl",
  lg: "px-8 py-3.5 text-base rounded-2xl",
};

const GlowButton = forwardRef<HTMLButtonElement, GlowButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      isLoading,
      children,
      className,
      onClick,
      ...props
    },
    ref,
  ) => {
    const rippleRef = useRef<HTMLSpanElement>(null);

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      const btn = e.currentTarget;
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const ripple = document.createElement("span");
      ripple.style.cssText = `
        position:absolute;left:${x}px;top:${y}px;
        width:5px;height:5px;border-radius:50%;
        background:rgba(255,255,255,0.4);
        transform:translate(-50%,-50%);
        animation:ripple-animation 0.6s ease-out forwards;
        pointer-events:none;
      `;
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
      onClick?.(e);
    };

    return (
      <motion.button
        ref={ref as React.Ref<HTMLButtonElement>}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
        className={cn(
          "relative overflow-hidden font-semibold transition-all duration-300 cursor-pointer select-none",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          variantMap[variant],
          sizeMap[size],
          className,
        )}
        onClick={handleClick}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.button>)}
      >
        <span ref={rippleRef} />
        {isLoading ? (
          <span className="flex items-center gap-2">
            <svg
              className="animate-spin w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              aria-label="Loading"
            >
              <title>Loading</title>
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8H4z"
              />
            </svg>
            Processing…
          </span>
        ) : (
          children
        )}
      </motion.button>
    );
  },
);

GlowButton.displayName = "GlowButton";
export { GlowButton };
