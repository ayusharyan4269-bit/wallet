import { motion } from "motion/react";
import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  opacity: number;
  color: string;
}

export default function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const particles: Particle[] = [];

    const colors = [
      "rgba(192, 132, 250,", // purple
      "rgba(34, 211, 238,", // cyan
      "rgba(139, 92, 246,", // violet
    ];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Spawn particles
    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 2.5 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Orb glow layers
      const drawOrb = (
        x: number,
        y: number,
        r: number,
        color: string,
        t: number,
      ) => {
        const float = Math.sin(t * 0.001) * 20;
        const grad = ctx.createRadialGradient(x, y + float, 0, x, y + float, r);
        grad.addColorStop(0, color.replace("0.12", "0.22"));
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.fillRect(x - r, y + float - r, r * 2, r * 2);
      };

      const t = Date.now();
      drawOrb(
        window.innerWidth * 0.15,
        window.innerHeight * 0.3,
        350,
        "rgba(139,92,246,0.12)",
        t,
      );
      drawOrb(
        window.innerWidth * 0.85,
        window.innerHeight * 0.6,
        300,
        "rgba(34,211,238,0.10)",
        t + 1000,
      );
      drawOrb(
        window.innerWidth * 0.5,
        window.innerHeight * 0.8,
        250,
        "rgba(192,132,250,0.08)",
        t + 2000,
      );

      // Particles
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${p.opacity})`;
        ctx.fill();

        // Glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${p.opacity * 0.15})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Deep base */}
      <div className="absolute inset-0 bg-[oklch(0.07_0_0)]" />
      {/* Hero bg image */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "url(/assets/generated/wallet-hero-bg.dim_1400x800.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,oklch(0.07_0_0)_100%)]" />
      {/* Particle canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 opacity-70" />
      {/* Horizontal scan line */}
      <motion.div
        className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent"
        animate={{ y: ["0vh", "100vh"] }}
        transition={{
          duration: 12,
          repeat: Number.POSITIVE_INFINITY,
          ease: "linear",
        }}
      />
    </div>
  );
}
