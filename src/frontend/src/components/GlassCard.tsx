import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import { forwardRef } from "react";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  neon?: "purple" | "cyan" | "none";
  hover?: boolean;
  tilt?: boolean;
}

const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  (
    {
      elevated = false,
      neon = "none",
      hover = false,
      tilt = false,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const base =
      "rounded-2xl border backdrop-blur-xl bg-card/20 border-border/30 relative overflow-hidden";

    const neonClass = {
      purple: "shadow-glow-purple border-primary/30",
      cyan: "shadow-glow-cyan border-accent/30",
      none: "",
    }[neon];

    const elevatedClass = elevated ? "shadow-lg shadow-black/40" : "";
    const hoverClass = hover
      ? "transition-all duration-300 hover:-translate-y-1 hover:shadow-glow"
      : "";

    const inner = (
      <div
        ref={ref}
        className={cn(base, neonClass, elevatedClass, hoverClass, className)}
        {...props}
      >
        {/* Shimmer top line */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
        {children}
      </div>
    );

    if (tilt) {
      return (
        <motion.div
          whileHover={{ rotateX: 3, rotateY: -3, scale: 1.01 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          style={{ transformStyle: "preserve-3d", perspective: 800 }}
        >
          {inner}
        </motion.div>
      );
    }

    return inner;
  },
);

GlassCard.displayName = "GlassCard";
export { GlassCard };
