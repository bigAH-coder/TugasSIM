import React, { useState } from 'react';
import { LOGO_URL } from '../data/seed';

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-10 h-10 rounded object-cover border border-outline-variant' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} bg-primary-container text-primary-text flex items-center justify-center shrink-0`}
        aria-label="Logo Indah Juice"
      >
        <span className="material-symbols-outlined text-[22px]">local_cafe</span>
      </div>
    );
  }

  return (
    <img
      src={LOGO_URL}
      alt="Logo Indah Juice"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
