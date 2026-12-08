"use client";

import React, { useId } from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "mark" | "horizontal" | "full";
  tone?: "dark-bg" | "light-bg";
  className?: string;
  markClassName?: string;
  showTagline?: boolean;
}

export function BrandLogo({
  variant = "horizontal",
  tone = "dark-bg",
  className,
  markClassName,
  showTagline = true,
}: BrandLogoProps) {
  const uid = useId().replace(/:/g, "");
  const goldGradId = `febniks-gold-${uid}`;
  const goldBrightId = `febniks-gold-bright-${uid}`;
  const potFillId = `febniks-pot-${uid}`;

  const isLight = tone === "light-bg";

  // Palette tuned to blend with FEBNIKS crimson (#9B2226 / #E63946) + saffron gold (#F4A261)
  const stop1 = isLight ? "#D97706" : "#FFE8A3";
  const stop2 = isLight ? "#B45309" : "#F4A261";
  const stop3 = isLight ? "#9B2226" : "#D4882A";
  const bright1 = isLight ? "#F59E0B" : "#FFF3C4";
  const bright2 = isLight ? "#B45309" : "#F6B96E";
  const bright3 = isLight ? "#7F1D1D" : "#B8731E";
  const potTop = isLight ? "#9B2226" : "#6B1619";
  const potBottom = isLight ? "#5C1114" : "#3B0B0D";
  const detailStroke = isLight ? "#7F1D1D" : "#4A1215";

  const Emblem = ({ sizeClass }: { sizeClass?: string }) => (
    <svg
      viewBox="0 0 200 185"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0 select-none", sizeClass)}
    >
      <defs>
        <linearGradient id={goldGradId} x1="25" y1="15" x2="175" y2="170" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={stop1} />
          <stop offset="45%" stopColor={stop2} />
          <stop offset="100%" stopColor={stop3} />
        </linearGradient>
        <linearGradient id={goldBrightId} x1="50" y1="10" x2="150" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={bright1} />
          <stop offset="50%" stopColor={bright2} />
          <stop offset="100%" stopColor={bright3} />
        </linearGradient>
        <linearGradient id={potFillId} x1="46" y1="114" x2="154" y2="164" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={potTop} stopOpacity="0.92" />
          <stop offset="100%" stopColor={potBottom} stopOpacity="0.98" />
        </linearGradient>
      </defs>

      {/* Outer framing arch */}
      <path
        d="M 38 148 A 74 74 0 0 1 86 30"
        stroke={`url(#${goldGradId})`}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M 122 33 A 74 74 0 0 1 162 148"
        stroke={`url(#${goldGradId})`}
        strokeWidth="3.4"
        strokeLinecap="round"
      />

      {/* Rising Steam Wisps */}
      <path
        d="M 97 50 C 90 36, 95 22, 104 12 C 103 24, 110 34, 102 48 Z"
        fill={`url(#${goldBrightId})`}
      />
      <path
        d="M 114 49 C 113 38, 120 29, 126 20 C 125 31, 129 40, 119 49 Z"
        fill={`url(#${goldGradId})`}
      />
      <path
        d="M 122 112 C 129 97, 134 84, 127 72 C 123 66, 126 57, 134 57 C 139 57, 141 62, 137 66 C 134 62, 131 64, 132 69 C 138 78, 139 95, 128 112 Z"
        fill={`url(#${goldGradId})`}
      />
      <path
        d="M 114 111 C 118 98, 121 88, 117 80 C 123 85, 125 97, 119 111 Z"
        fill={`url(#${goldBrightId})`}
        opacity="0.85"
      />

      {/* Leaping Fish */}
      <path d="M 76 66 L 83 52 L 96 58 L 94 64 Z" fill={`url(#${goldGradId})`} />
      <path
        d="M 62 113 C 62 103, 66 96, 72 91 L 78 97 C 75 103, 73 108, 74 113 Z"
        fill={`url(#${goldGradId})`}
      />
      <path
        d="M 70 97 C 72 72, 92 58, 112 63 C 121 65, 127 72, 128 79 C 123 81, 118 81, 114 80 C 117 83, 121 84, 125 84 C 119 91, 108 93, 98 89 C 89 85, 81 89, 77 99 Z"
        fill={`url(#${goldBrightId})`}
      />
      <path
        d="M 108 67 C 103 73, 103 80, 107 86"
        stroke={detailStroke}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M 80 86 C 85 75, 95 69, 103 70"
        stroke={detailStroke}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M 83 91 C 88 82, 96 77, 102 78"
        stroke={detailStroke}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="117" cy="73" r="2.3" fill={detailStroke} />
      <circle cx="117.7" cy="72.4" r="0.8" fill="#FFF3C4" />
      <path
        d="M 89 85 C 88 94, 92 100, 99 102 C 97 95, 96 89, 94 86 Z"
        fill={`url(#${goldGradId})`}
      />

      {/* Pot Back & Bubbling Soup */}
      <ellipse
        cx="100"
        cy="114"
        rx="54"
        ry="9"
        fill={potBottom}
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.6"
      />
      <circle cx="78" cy="114" r="3.4" fill={`url(#${goldBrightId})`} />
      <circle cx="88" cy="111" r="2.6" fill={`url(#${goldGradId})`} />
      <circle cx="98" cy="115" r="4.1" fill={`url(#${goldBrightId})`} />
      <circle cx="108" cy="112" r="3.1" fill={`url(#${goldGradId})`} />
      <circle cx="117" cy="115" r="2.3" fill={`url(#${goldBrightId})`} />
      <circle cx="84" cy="117" r="1.8" fill={`url(#${goldBrightId})`} />

      {/* Pot Handles */}
      <path
        d="M 46 121 C 32 117, 29 128, 37 132 C 41 134, 45 133, 47 131"
        stroke={`url(#${goldGradId})`}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 154 121 C 168 117, 171 128, 163 132 C 159 134, 155 133, 153 131"
        stroke={`url(#${goldGradId})`}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />

      {/* Pot Body */}
      <path
        d="M 46 115 C 46 122, 154 122, 154 115 L 150 148 C 148 160, 128 166, 100 166 C 72 166, 52 160, 50 148 Z"
        fill={`url(#${potFillId})`}
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M 45 115 C 58 124, 142 124, 155 115"
        stroke={`url(#${goldBrightId})`}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M 64 130 C 66 144, 72 153, 82 157"
        stroke={`url(#${goldGradId})`}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );

  if (variant === "mark") {
    return (
      <div className={cn("inline-flex items-center justify-center", className)}>
        <Emblem sizeClass={markClassName || "w-10 h-10"} />
      </div>
    );
  }

  if (variant === "full") {
    return (
      <div className={cn("inline-flex flex-col items-center text-center select-none", className)}>
        <Emblem sizeClass={markClassName || "w-28 h-28"} />
        <div className="-mt-2 flex flex-col items-center">
          <span
            className={cn(
              "font-serif font-bold text-4xl tracking-tight leading-none",
              isLight ? "text-[#9B2226]" : "text-[#FDE68A]"
            )}
          >
            Febniks
          </span>
          <div className="flex items-center gap-2 mt-1.5">
            <span className={cn("h-px w-6", isLight ? "bg-[#B45309]/50" : "bg-accent/60")} />
            <span
              className={cn(
                "text-[10px] font-bold uppercase tracking-[0.28em]",
                isLight ? "text-[#B45309]" : "text-accent"
              )}
            >
              Fish Cuisine
            </span>
            <span className={cn("h-px w-6", isLight ? "bg-[#B45309]/50" : "bg-accent/60")} />
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className={cn("h-px w-5", isLight ? "bg-[#9B2226]/40" : "bg-[#FDE68A]/50")} />
            <span
              className={cn(
                "font-serif font-bold text-sm tracking-[0.25em]",
                isLight ? "text-[#9B2226]" : "text-[#FDE68A]"
              )}
            >
              FFC
            </span>
            <span className={cn("h-px w-5", isLight ? "bg-[#9B2226]/40" : "bg-[#FDE68A]/50")} />
          </div>
        </div>
      </div>
    );
  }

  // Horizontal layout (Sidebar, Headers)
  return (
    <div className={cn("inline-flex items-center gap-3 select-none", className)}>
      <div
        className={cn(
          "rounded-xl flex items-center justify-center shrink-0 transition-transform",
          isLight
            ? "w-11 h-11 bg-[#9B2226]/10 border border-[#9B2226]/20 p-1"
            : "w-11 h-11 bg-white/10 border border-accent/30 p-1 shadow-inner"
        )}
      >
        <Emblem sizeClass={markClassName || "w-full h-full"} />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display font-black text-xl tracking-tight",
            isLight ? "text-gray-900" : "text-white"
          )}
        >
          FEBNIKS{" "}
          <span className={isLight ? "text-primary" : "text-accent"}>FFC</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              "text-[9px] font-bold uppercase tracking-[0.22em] mt-1",
              isLight ? "text-gray-500" : "text-accent/90"
            )}
          >
            Fish Cuisine
          </span>
        )}
      </div>
    </div>
  );
}
