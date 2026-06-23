import React from "react";

interface LogoProps {
  className?: string;
  iconSize?: number;
  showText?: boolean;
}

export default function Logo({ className = "", iconSize = 38, showText = true }: LogoProps) {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Recreated Logo SVG with high quality vector rendering */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        {/* Outer Navy Blue styled "G" arc */}
        <path
          d="M 80 32 
             C 72 15, 48 10, 30 25 
             C 10 40, 10 70, 30 85 
             C 48 98, 72 90, 80 75
             L 80 62 
             L 52 62 
             L 52 74
             L 68 74
             C 63 80, 52 86, 40 81
             C 25 75, 23 53, 37 42
             C 47 34, 63 37, 70 47"
          fill="#0A1140"
        />
        {/* Inner Bright Red curving swoosh arrow */}
        <path
          d="M 50 35
             C 38 35, 28 45, 28 58
             C 28 71, 38 81, 50 81
             C 55 81, 62 78, 65 74
             L 65 67
             L 45 67
             L 45 57
             L 77 57
             C 77 45, 65 35, 50 35"
          fill="#FF0C1A"
        />
      </svg>

      {/* Brand Text Typography */}
      {showText && (
        <div className="flex flex-col leading-none relative">
          {/* Small curved "THE" above "Growth" in vibrant Red */}
          <span 
            className="text-[9px] font-bold tracking-[0.25em] text-[#FF0C1A] uppercase select-none absolute -top-2 left-1 transform -rotate-2"
          >
            THE
          </span>
          {/* Main Brand Title */}
          <span className="text-xl md:text-2xl font-black text-[#0A1140] tracking-tight flex items-baseline pt-1">
            <span>Growth</span>
            <span className="text-[#FF0C1A] font-light mx-0.5">.</span>
            <span className="text-[#0A1140] ml-1">Buddy</span>
          </span>
          <span className="text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mt-0.5">
            Digital Marketing Agency
          </span>
        </div>
      )}
    </div>
  );
}
