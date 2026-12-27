import React from "react";
import { ThreeBackground } from "./ThreeBackground";
import { Navbar } from "./Navbar";
import { NoticeTicker } from "./NoticeTicker";
import { Footer } from "./Footer";
import { MatchOverlay } from "./MatchOverlay";
import { Toast } from "./Toast";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#080B16] text-white">
      <ThreeBackground />
      <Navbar />
      <NoticeTicker />
      <main className="relative z-10 flex-1">{children}</main>
      <Footer />
      <MatchOverlay />
      <Toast />
    </div>
  );
}
