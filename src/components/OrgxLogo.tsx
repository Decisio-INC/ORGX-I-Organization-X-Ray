import React from "react";

interface OrgxLogoProps {
  theme?: "light" | "dark";
  subtitle?: string;
  size?: "sm" | "md";
}

export function OrgxLogo({
  theme = "light",
  subtitle = "Organization X-Ray",
  size = "md",
}: OrgxLogoProps) {
  const isDark = theme === "dark";
  const frameStroke = isDark ? "#E5E7EB" : "#12151C";
  const goldPrimary = isDark ? "#D9B25F" : "#A87D2D";
  const goldSecondary = isDark ? "#F3D999" : "#8F6822";
  const coreFill = isDark ? "#D9B25F" : "#12151C";
  const wordPrimary = isDark ? "#FFFFFF" : "#12151C";
  const subColor = isDark ? "#9CA3AF" : "#5A606B";
  const dim = size === "sm" ? 34 : 42;

  return (
    <span className="inline-flex items-center gap-3 select-none">
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 44 44"
        fill="none"
        aria-hidden="true"
        className="shrink-0 block"
      >
        {/* Outer Architectural Octagonal Aperture */}
        <polygon
          points="14,3 30,3 41,14 41,30 30,41 14,41 3,30 3,14"
          stroke={frameStroke}
          strokeWidth="1.6"
        />
        {/* Inner Calibrated Gold Ring */}
        <circle
          cx="22"
          cy="22"
          r="13.5"
          stroke={goldPrimary}
          strokeWidth="1.15"
          strokeDasharray="16 5"
        />
        {/* Structural X-Ray Diagnostic Facets */}
        <line
          x1="13"
          y1="13"
          x2="31"
          y2="31"
          stroke={frameStroke}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <line
          x1="31"
          y1="13"
          x2="13"
          y2="31"
          stroke={goldPrimary}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Central Obsidian/Gold Diamond Lens */}
        <polygon
          points="22,17.5 26.5,22 22,26.5 17.5,22"
          fill={coreFill}
          stroke={goldSecondary}
          strokeWidth="1"
        />
      </svg>

      <span className="flex flex-col justify-center gap-[3px]">
        <span
          className="font-sans font-extrabold tracking-[-0.04em] leading-none flex items-center"
          style={{
            fontSize: size === "sm" ? "16px" : "20px",
            color: wordPrimary,
          }}
        >
          ORG<span style={{ color: goldPrimary }}>X</span>
        </span>
        <span
          className="font-mono font-semibold uppercase leading-none tracking-[0.22em]"
          style={{
            fontSize: size === "sm" ? "7.5px" : "8.5px",
            color: subColor,
          }}
        >
          {subtitle}
        </span>
      </span>
    </span>
  );
}
