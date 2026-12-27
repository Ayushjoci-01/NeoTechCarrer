import React from "react";

interface BrandLogoProps {
  size?: number;
  withText?: boolean;
}

export function BrandLogo({ size = 34, withText = true }: BrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_0_14px_rgba(139,92,246,0.55)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ntA_grad" x1="4" y1="4" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8B5CF6" />
            <stop offset="0.52" stopColor="#EC4899" />
            <stop offset="1" stopColor="#22D3EE" />
          </linearGradient>
          <linearGradient id="ntA_bg" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#161233" />
            <stop offset="1" stopColor="#091B2C" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="40" height="40" rx="12" fill="url(#ntA_bg)" stroke="url(#ntA_grad)" strokeWidth="1.8" />
        <path
          d="M13 31V13L31 31V13"
          stroke="url(#ntA_grad)"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="31" cy="13" r="2.6" fill="#22D3EE" />
      </svg>

      {withText && (
        <div className="flex flex-col leading-none">
          <span className="text-[14px] sm:text-[15px] font-bold tracking-tight text-white">
            NeoTech <span className="font-medium text-[#22D3EE]">Career Opportunities</span>
          </span>
          <span className="text-[9.5px] font-medium tracking-[0.12em] uppercase text-slate-400 mt-0.5">
            Connecting Talent with Opportunity
          </span>
        </div>
      )}
    </div>
  );
}
