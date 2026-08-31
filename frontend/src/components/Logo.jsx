import React from "react";
import { motion } from "framer-motion";

const Logo = ({ size = "default" }) => {
  const sizes = {
    small: "w-8 h-8",
    default: "w-10 h-10",
    large: "w-16 h-16"
  };

  return (
    <motion.div
      className={`${sizes[size]} relative`}
      initial={{ opacity: 0, scale: 0.7, rotate: -10 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      whileHover={{
        scale: 1.06,
        rotate: 2,
        transition: { type: "spring", stiffness: 320, damping: 18 },
      }}
    >
      {/* glowing ring */}
      <div className="absolute inset-0 rounded-full bg-animated-glow blur-md opacity-60 pointer-events-none" />
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full relative z-10"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Background circle with gradient */}
        <defs>
          <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: "#2563eb", stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: "#9333ea", stopOpacity: 1 }} />
          </linearGradient>
        </defs>
        
        {/* Outer circle with subtle inner glow */}
        <circle cx="50" cy="50" r="48" fill="url(#logoGradient)" />
        <circle cx="50" cy="50" r="40" fill="rgba(15,23,42,0.12)" />
        
        {/* Delivery truck body */}
        <rect x="20" y="45" width="35" height="20" rx="2" fill="white" />
        
        {/* Truck cabin */}
        <rect x="55" y="50" width="18" height="15" rx="2" fill="white" />
        
        {/* Truck window */}
        <rect x="58" y="53" width="12" height="9" rx="1" fill="#2563eb" />
        
        {/* Wheels */}
        <circle cx="32" cy="70" r="6" fill="#1e293b" />
        <circle cx="52" cy="70" r="6" fill="#1e293b" />
        <circle cx="32" cy="70" r="3" fill="#64748b" />
        <circle cx="52" cy="70" r="3" fill="#64748b" />
        
        {/* Package on truck */}
        <rect x="25" y="40" width="12" height="8" rx="1" fill="#fbbf24" />
        <rect x="38" y="42" width="12" height="8" rx="1" fill="#10b981" />
        
        {/* Route line */}
        <path
          d="M 10 50 Q 30 30, 50 50 Q 70 70, 90 50"
          stroke="white"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          opacity="0.8"
        />
        
        {/* Location pin */}
        <circle cx="90" cy="50" r="4" fill="white" />
        <circle cx="90" cy="50" r="2" fill="#2563eb" />
      </svg>
    </motion.div>
  );
};

export default Logo;





