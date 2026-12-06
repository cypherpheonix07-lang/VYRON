import { useEffect, useState } from "react";

interface DeferredInstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function PwaBootstrap() {
  const [installPrompt, setInstallPrompt] = useState<DeferredInstallPrompt | null>(null);
  const [showIosInstructions, setShowIosInstructions] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error: unknown) => {
        console.warn("[VYRON PWA] Service worker registration failed:", error);
      });
    }

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);

    if (isStandalone) return;

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as DeferredInstallPrompt);
    };

    const isAppleMobile =
      /iPhone|iPad|iPod/.test(navigator.userAgent) &&
      !("MSStream" in window);

    if (isAppleMobile) setShowIosInstructions(true);

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
  }, []);

  const install = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  if (dismissed) return null;

  if (installPrompt) {
    return (
      <div className="fixed bottom-4 right-4 z-[140] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl border border-cyan-300/25 bg-slate-950/95 p-3 text-slate-100 shadow-2xl backdrop-blur-xl" style={{ paddingBottom: "max(.75rem, env(safe-area-inset-bottom))" }}>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-cyan-100">Install VYRON</p>
          <p className="mt-0.5 text-[10px] text-slate-400">Add the assistant to this device</p>
        </div>
        <button type="button" onClick={() => void install()} className="shrink-0 rounded-lg border border-cyan-300/40 bg-cyan-300/10 px-3 py-2 text-[11px] font-semibold text-cyan-100">
          Install
        </button>
        <button type="button" onClick={() => setDismissed(true)} aria-label="Dismiss install prompt" className="shrink-0 px-1 text-sm text-slate-500">
          ×
        </button>
      </div>
    );
  }

  if (showIosInstructions) {
    return (
      <div className="fixed bottom-4 left-4 right-4 z-[140] mx-auto max-w-md rounded-2xl border border-cyan-300/25 bg-slate-950/95 p-3 text-slate-100 shadow-2xl backdrop-blur-xl" style={{ paddingBottom: "max(.75rem, env(safe-area-inset-bottom))" }}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-cyan-100">Add VYRON to your Home Screen</p>
            <p className="mt-1 text-[11px] text-slate-400">In Safari, tap Share, then choose “Add to Home Screen”.</p>
          </div>
          <button type="button" onClick={() => setDismissed(true)} aria-label="Dismiss install instructions" className="px-1 text-sm text-slate-500">
            ×
          </button>
        </div>
      </div>
    );
  }

  return null;
}
