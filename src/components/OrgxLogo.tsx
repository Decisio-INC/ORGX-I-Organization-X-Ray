import React, { useId } from "react";

interface OrgxLogoProps {
  theme?: "light" | "dark";
  subtitle?: string;
  size?: "sm" | "md";
}

// Continuous rounded stadium pill centered at (50,50): L=21.5, R=9.5
const STADIUM_PATH =
  "M 28.5 40.5 L 71.5 40.5 A 9.5 9.5 0 0 1 71.5 59.5 L 28.5 59.5 A 9.5 9.5 0 0 1 28.5 40.5 Z";

export function OrgxLogo({
  theme = "light",
  subtitle = "Organization X-Ray",
  size = "md",
}: OrgxLogoProps) {
  const uid = useId().replace(/:/g, "");
  const maskId = `orgx-knot-mask-${uid}`;
  const isDark = theme === "dark";
  const darkBand = isDark ? "#243B55" : "#102136";
  const slateBand = isDark ? "#64899E" : "#496C80";
  const goldStripe = isDark ? "#DEC07D" : "#C6AE78";
  const haloColor = isDark ? "#12151C" : "#FFFFFF";
  const wordPrimary = isDark ? "#FFFFFF" : "#12151C";
  const wordAccent = isDark ? "#DEC07D" : "#A87D2D";
  const subColor = isDark ? "#9CA3AF" : "#5A606B";
  const dim = size === "sm" ? 36 : 44;

  return (
    <span className="inline-flex items-center gap-3 select-none">
      <svg
        width={dim}
        height={dim}
        viewBox="16 16 68 68"
        fill="none"
        aria-hidden="true"
        className="shrink-0 block"
      >
        <defs>
          {/* Mask hides Slate at West (y=59.5, x~40.5) & East (y=40.5, x~59.5) crossings with crisp 2.75px gap */}
          <mask id={maskId}>
            <rect x="0" y="0" width="100" height="100" fill="#FFFFFF" />
            <g transform="rotate(45 50 50)">
              <line
                x1="30"
                y1="59.5"
                x2="50"
                y2="59.5"
                stroke="#000000"
                strokeWidth="19.5"
                strokeLinecap="butt"
              />
              <line
                x1="50"
                y1="40.5"
                x2="70"
                y2="40.5"
                stroke="#000000"
                strokeWidth="19.5"
                strokeLinecap="butt"
              />
            </g>
          </mask>
        </defs>

        {/* Bottom: Unbroken Dark Stadium (\) */}
        <g transform="rotate(45 50 50)">
          <path d={STADIUM_PATH} stroke={darkBand} strokeWidth="14" />
          <path d={STADIUM_PATH} stroke={goldStripe} strokeWidth="2.3" />
        </g>

        {/* Top Masked Layer: Slate Stadium (/) passing over North & South with clean halo */}
        <g mask={`url(#${maskId})`}>
          <g transform="rotate(-45 50 50)">
            <path d={STADIUM_PATH} stroke={haloColor} strokeWidth="19.5" />
            <path d={STADIUM_PATH} stroke={slateBand} strokeWidth="14" />
            <path d={STADIUM_PATH} stroke={goldStripe} strokeWidth="2.3" />
          </g>
        </g>
      </svg>

      <span className="flex flex-col justify-center gap-[3px]">
        <span
          className="font-sans font-extrabold tracking-[-0.04em] leading-none flex items-center"
          style={{
            fontSize: size === "sm" ? "16px" : "20px",
            color: wordPrimary,
          }}
        >
          ORG<span style={{ color: wordAccent }}>X</span>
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
