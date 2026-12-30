import React, { useState } from "react";
import { normalizeExternalUrl } from "../lib/url";

interface CompanyAvatarProps {
  name: string;
  initials: string;
  imageUrl?: string;
  className?: string;
}

export function CompanyAvatar({
  name,
  initials,
  imageUrl,
  className = "h-12 w-12 rounded-2xl text-base",
}: CompanyAvatarProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = normalizeExternalUrl(imageUrl);

  if (safeSrc && !failed) {
    return (
      <img
        src={safeSrc}
        alt={`${name} logo`}
        width={48}
        height={48}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`shrink-0 object-cover border border-white/15 bg-white/10 shadow-lg ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center gradient-bg font-extrabold text-white shadow-lg ${className}`}
    >
      {initials}
    </div>
  );
}
