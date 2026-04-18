import { Toaster } from "sonner";
import AnimatedBackground from "./AnimatedBackground";
import Sidebar from "./Sidebar";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex overflow-hidden">
      <AnimatedBackground />

      {/* Sidebar */}
      <div className="w-64 shrink-0 p-4 h-screen sticky top-0">
        <Sidebar />
      </div>

      {/* Main content */}
      <main className="flex-1 min-h-screen overflow-y-auto p-6">
        {children}
      </main>

      <Toaster
        theme="dark"
        position="top-right"
        toastOptions={{
          style: {
            background: "oklch(0.15 0.02 280 / 0.9)",
            backdropFilter: "blur(20px)",
            border: "1px solid oklch(0.25 0.04 280 / 0.5)",
            color: "oklch(0.95 0 0)",
          },
        }}
      />
    </div>
  );
}
