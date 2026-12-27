import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "../context/AppContext";

export function Toast() {
  const { notification } = useApp();

  return (
    <AnimatePresence>
      {notification && (
        <motion.div
          key={notification.id}
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.95 }}
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 rounded-full border px-5 py-2.5 text-sm font-medium backdrop-blur-xl shadow-2xl ${
            notification.tone === "error"
              ? "border-rose-400/40 bg-rose-950/90 text-rose-100"
              : notification.tone === "success"
                ? "border-[#22D3EE]/45 bg-[#081b2a]/95 text-cyan-50"
                : "border-white/15 bg-[#0F1426]/95 text-white"
          }`}
          role="status"
          aria-live="polite"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              notification.tone === "error"
                ? "bg-rose-400"
                : notification.tone === "success"
                  ? "bg-[#22D3EE] shadow-[0_0_8px_#22D3EE]"
                  : "bg-[#8B5CF6]"
            }`}
          />
          <span>{notification.message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
