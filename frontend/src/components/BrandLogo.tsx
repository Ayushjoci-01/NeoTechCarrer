import React from "react";

interface BrandLogoProps {
  size?: number;
  withText?: boolean;
}

export function BrandLogo({ size = 34, withText = true }: BrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-2 sm:gap-2.5 select-none min-w-0 max-w-full">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_0_14px_rgba(139,92,246,0.55)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ntA_grad" x1="4" y1="6" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8B5CF6" />
            <stop offset="0.52" stopColor="#EC4899" />
            <stop offset="1" stopColor="#22D3EE" />
          </linearGradient>
          <linearGradient id="ntA_bg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="#161233" />
            <stop offset="1" stopColor="#091B2C" />
          </linearGradient>
        </defs>
        {/* Briefcase handle / career badge top */}
        <path
          d="M18 10V8.2C18 6.98 18.98 6 20.2 6H27.8C29.02 6 30 6.98 30 8.2V10"
          stroke="url(#ntA_grad)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Main rounded briefcase/shield frame */}
        <rect
          x="4"
          y="10"
          width="40"
          height="34"
          rx="11"
          fill="url(#ntA_bg)"
          stroke="url(#ntA_grad)"
          strokeWidth="1.9"
        />
        {/* Rising career N + upward arrow */}
        <path
          d="M14 34V19L26 32V17"
          stroke="url(#ntA_grad)"
          strokeWidth="3.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Upward growth arrow at peak */}
        <path
          d="M26 17L34 17M34 17V25M34 17L26 25"
          stroke="#22D3EE"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="34" cy="17" r="2.2" fill="#22D3EE" />
      </svg>

      {withText && (
        <div className="flex flex-col leading-none min-w-0">
          <span className="text-[12.5px] sm:text-[15px] font-bold tracking-tight text-white truncate">
            NeoTech <span className="font-medium text-[#22D3EE]">Career Opportunities</span>
          </span>
          <span className="hidden sm:block text-[9.5px] font-medium tracking-[0.12em] uppercase text-slate-400 mt-0.5 truncate">
            Connecting Talent with Opportunity
          </span>
        </div>
      )}
    </div>
  );
}
