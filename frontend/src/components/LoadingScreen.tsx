import React from "react";
import { motion } from "framer-motion";
import { BrandLogo } from "./BrandLogo";

export function LoadingScreen() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#080B16]"
    >
      <motion.div
        animate={{ scale: [0.96, 1.04, 0.96] }}
        transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
      >
        <BrandLogo size={54} withText={false} />
      </motion.div>
      <p className="mt-4 text-sm font-semibold tracking-[0.18em] uppercase text-white text-center px-4">
        NeoTech <span className="text-[#22D3EE]">Career Opportunities</span>
      </p>
      <p className="mt-1.5 text-xs tracking-wide text-slate-400">
        Connecting Talent with Opportunity.
      </p>
      <div className="mt-5 h-1 w-44 overflow-hidden rounded-full bg-white/10">
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{ repeat: Infinity, duration: 1.1, ease: "easeInOut" }}
          className="h-full w-1/2 rounded-full gradient-bg"
        />
      </div>
    </motion.div>
  );
}
