"use client";

import { createContext, useContext, useId } from "react";
import type { OrnamentStyle } from "@/site/templates";

/** Hand-drawn gold linework shared by every section, in the style of the chosen template. All purely decorative. */
export const OrnamentContext = createContext<OrnamentStyle>("scroll");

const line = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** One half of each corner; the other half is its reflection on the diagonal. */
const cornerHalves: Record<OrnamentStyle, React.ReactNode> = {
  scroll: (
    <>
      <path d="M150 5H62C48 5 44 14 33 14 25 14 19 10 14 14" strokeWidth="1.4" />
      <path d="M150 11H70C58 11 52 20 38 21" strokeWidth=".7" />
      <path d="M22 22C34 34 50 36 62 30c10-5 9-17 0-17-7 0-9 8-3 10" strokeWidth="1.2" />
      <path d="M44 34c10 8 26 8 38 0 9-6 20-9 34-8" strokeWidth=".9" />
      <g fill="currentColor" stroke="none">
        <path d="M66 38c5 0 10 3 12 9-7 0-11-3-12-9Z" />
        <path d="M84 32c3-5 9-7 15-5-4 5-9 7-15 5Z" />
        <path d="M92 29c5 2 8 6 8 11-6-1-9-5-8-11Z" />
        <circle cx="120" cy="25.500" r="1.800" />
        <path d="M48 33c0 6-3 10-8 12-1-6 2-10 8-12Z" />
      </g>
    </>
  ),
  deco: (
    <>
      <path d="M150 5H44V20H20" strokeWidth="1.4" />
      <path d="M150 12H56V32H32" strokeWidth=".7" />
      <path d="M150 19H100" strokeWidth=".7" />
      <path d="M32 32 74 41M32 32 66 53" strokeWidth=".9" />
      <path d="M78 42 84 39 90 42 84 45Z" fill="currentColor" stroke="none" />
      <circle cx="96" cy="19" r="1.600" fill="currentColor" stroke="none" />
    </>
  ),
  leaf: (
    <>
      <path d="M150 5H96C66 5 44 8 16 16" strokeWidth="1.2" />
      <g fill="currentColor" stroke="none">
        <path d="M112 6c-4 8-12 11-21 9 4-8 12-11 21-9Z" />
        <path d="M90 7c-3 9-10 13-20 12 3-9 10-14 20-12Z" />
        <path d="M66 9c-1 9-8 15-18 15 1-9 8-15 18-15Z" />
        <path d="M43 12c1 10-5 16-14 18-2-9 4-17 14-18Z" />
        <circle cx="118" cy="13" r="1.800" />
        <circle cx="98" cy="22" r="1.500" />
        <circle cx="75" cy="27" r="1.500" />
      </g>
    </>
  ),
  lotus: (
    <>
      <path d="M150 5H18" strokeWidth="1.400" />
      <path d="M150 11H78c-10 0-10 12-20 12-8 0-9-11-1-11" strokeWidth="1" />
      <path d="M24 24c14-5 26-3 33 6-9 5-21 4-33-6Z" strokeWidth="1.100" />
      <path d="M24 24c10 0 18 2 24 6" strokeWidth=".7" />
      <g fill="currentColor" stroke="none">
        <path d="M84 11c1 8 7 12 14 12-1-7-6-12-14-12Z" />
        <path d="M100 11c1 6 5 9 11 9-1-6-5-9-11-9Z" />
        <path d="M114 11c0 4 4 7 8 7 0-4-3-7-8-7Z" />
        <circle cx="66" cy="33" r="1.800" />
      </g>
    </>
  ),
  kbach: (
    <>
      <path d="M150 5H5" strokeWidth="1.4" />
      <path d="M150 12H60C44 12 42 24 30 26" strokeWidth=".9" />
      <path d="M16 16C30 14 44 20 48 34" strokeWidth=".9" />
      <path d="M32.5 26.0C45.7 23.8 58.5 33.4 62.1 54.1C53.0 46.0 41.2 49.8 27.5 34.0Z M54.2 17.2C64.2 16.6 73.0 24.8 74.1 40.5C67.9 33.7 58.8 35.7 49.8 22.8Z M73.8 14.7C82.2 14.1 89.5 21.0 90.4 34.1C85.3 28.4 77.7 30.1 70.2 19.3Z M91.5 13.1C98.1 12.7 104.0 18.2 104.7 28.7C100.6 24.2 94.5 25.4 88.5 16.9Z M106.2 12.5C111.5 12.2 116.2 16.5 116.8 24.9C113.5 21.3 108.6 22.4 103.8 15.5Z M118.9 11.9C122.9 11.6 126.4 14.9 126.8 21.2C124.4 18.5 120.7 19.3 117.1 14.1Z" fill="currentColor" stroke="none" />
      <circle cx="132" cy="17" r="1.600" fill="currentColor" stroke="none" />
      <circle cx="140" cy="17" r="1.100" fill="currentColor" stroke="none" />
    </>
  ),
};

export function Corner({ className = "" }: { className?: string }) {
  const half = cornerHalves[useContext(OrnamentContext)];
  return (
    <svg viewBox="0 0 152 152" className={className} aria-hidden="true" {...line}>
      {half}
      <g transform="matrix(0 1 1 0 0 0)">{half}</g>
      <path d="M14 8 20 14 14 20 8 14Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Double gold rule with scrolled corners. Fills its nearest positioned parent. */
export function Frame({ className = "", corner = "size-20 sm:size-28" }: { className?: string; corner?: string }) {
  const place = ["left-0 top-0", "right-0 top-0 -scale-x-100", "bottom-0 left-0 -scale-y-100", "bottom-0 right-0 -scale-100"];
  return (
    <div aria-hidden="true" className={`decor-frames pointer-events-none absolute text-gold ${className}`}>
      <div className="absolute inset-0">
        {/* Rules stop short of the corners so the scrolls complete them. */}
        <span className="absolute inset-x-20 top-[3px] h-px bg-gold sm:inset-x-28" />
        <span className="absolute inset-x-20 bottom-[3px] h-px bg-gold sm:inset-x-28" />
        <span className="absolute inset-y-20 left-[3px] w-px bg-gold sm:inset-y-28" />
        <span className="absolute inset-y-20 right-[3px] w-px bg-gold sm:inset-y-28" />
      </div>
      {place.map((p) => (
        <Corner key={p} className={`absolute ${corner} ${p}`} />
      ))}
    </div>
  );
}

/** The left half of each divider, and the piece in the middle. */
const dividers: Record<OrnamentStyle, [half: React.ReactNode, middle: React.ReactNode]> = {
  scroll: [
    <>
      <path d="M8 16H92" strokeWidth=".8" />
      <path d="M92 16c10 0 14-9 24-9 8 0 10 9 3 10-5 1-6-5-2-6" strokeWidth="1.1" />
      <path d="M92 16c10 0 15 9 27 8 8-1 13-6 19-8" strokeWidth="1.1" />
      <path d="M100 13c-2-5-7-7-12-6 2 5 7 7 12 6ZM102 19c-3 4-8 6-13 4 3-4 8-6 13-4Z" fill="currentColor" stroke="none" />
      <circle cx="4" cy="16" r="1.500" fill="currentColor" stroke="none" />
    </>,
    <>
      <path d="M150 7 157 16 150 25 143 16Z" strokeWidth="1.1" />
      <path d="M150 12 153 16 150 20 147 16Z" fill="currentColor" stroke="none" />
    </>,
  ],
  deco: [
    <>
      <path d="M4 16H116" strokeWidth="1" />
      <path d="M40 12H122M40 20H122" strokeWidth=".7" />
      <path d="M34 16 38 13 42 16 38 19Z" fill="currentColor" stroke="none" />
      <path d="M122 12 130 16 122 20" strokeWidth=".9" />
    </>,
    <>
      <path d="M150 3 163 16 150 29 137 16Z" strokeWidth="1.1" />
      <path d="M150 9 157 16 150 23 143 16Z" fill="currentColor" stroke="none" />
    </>,
  ],
  leaf: [
    <>
      <path d="M12 16H138" strokeWidth=".9" />
      <g fill="currentColor" stroke="none">
        <path d="M134 16c-4-7-10-9-17-7 3 6 9 9 17 7ZM128 16c-4 7-10 9-17 7 3-6 9-9 17-7Z" />
        <path d="M112 16c-3-6-9-8-15-6 3 5 8 8 15 6ZM106 16c-3 6-9 8-15 6 3-5 8-8 15-6Z" />
        <path d="M90 16c-3-5-7-6-12-5 2 4 6 6 12 5ZM84 16c-3 5-7 6-12 5 2-4 6-6 12-5Z" />
        <circle cx="8" cy="16" r="1.500" />
      </g>
    </>,
    <circle cx="150" cy="16" r="3" fill="currentColor" stroke="none" />,
  ],
  lotus: [
    <>
      <path d="M8 24H128" strokeWidth=".9" />
      <path d="M128 24c-8 0-12-10-20-10-7 0-8 8-2 8" strokeWidth="1.1" />
      <path d="M98 24c-6 0-9-7-15-7-5 0-6 5-2 6" strokeWidth="1" />
      <circle cx="5" cy="24" r="1.500" fill="currentColor" stroke="none" />
    </>,
    <>
      <path d="M150 3c7 7 7 15 0 22-7-7-7-15 0-22Z" fill="currentColor" stroke="none" />
      <path d="M140 8c-1 8 2 14 10 17M160 8c1 8-2 14-10 17M131 13c1 7 8 12 19 12M169 13c-1 7-8 12-19 12M140 8c3 2 5 4 6 7M160 8c-3 2-5 4-6 7M131 13c4 0 7 1 10 3M169 13c-4 0-7 1-10 3" strokeWidth="1.1" />
      <path d="M134 28H166" strokeWidth=".9" />
    </>,
  ],
  kbach: [
    <>
      <path d="M8 24H122" strokeWidth=".9" />
      <path d="M30 28H122" strokeWidth=".6" />
      <path d="M110.7 23.2C109.8 19.0 112.8 14.7 119.5 13.3C116.9 16.3 118.3 20.1 113.3 24.8Z M100.9 23.3C100.1 19.7 102.7 16.1 108.3 14.9C106.2 17.5 107.3 20.7 103.1 24.7Z M92.0 23.4C91.4 20.3 93.6 17.2 98.4 16.2C96.6 18.4 97.6 21.2 94.0 24.6Z M84.2 23.5C83.6 20.9 85.5 18.3 89.6 17.4C88.0 19.3 88.9 21.6 85.8 24.5Z M77.3 23.6C76.9 21.5 78.4 19.3 81.7 18.6C80.5 20.2 81.2 22.1 78.7 24.4Z" fill="currentColor" stroke="none" />
      <circle cx="4" cy="24" r="1.500" fill="currentColor" stroke="none" />
    </>,
    <g fill="currentColor" stroke="none">
      <path d="M145 21C143.500 13 147 7 150 2 153 7 156.500 13 155 21ZM135 21.500C134 15.500 136.500 11 139 7.500 141.500 11 144 15.500 143 21.500ZM157 21.500C156 15.500 158.500 11 161 7.500 163.500 11 166 15.500 165 21.500Z" />
      <path d="M131 22.500H169V25H131ZM127 26.200H173V28.700H127Z" />
    </g>,
  ],
};

export function Divider({ className = "" }: { className?: string }) {
  const [half, middle] = dividers[useContext(OrnamentContext)];
  return (
    <svg viewBox="0 0 300 32" className={`h-auto w-56 text-gold sm:w-72 ${className}`} aria-hidden="true" {...line}>
      {half}
      <g transform="matrix(-1 0 0 1 300 0)">{half}</g>
      {middle}
    </svg>
  );
}

const PETALS = [
  { left: "8%", size: 18, fall: "17s", wait: "0s", tint: "var(--petal-1)" },
  { left: "24%", size: 12, fall: "21s", wait: "6s", tint: "var(--petal-2)" },
  { left: "41%", size: 15, fall: "19s", wait: "11s", tint: "var(--petal-3)" },
  { left: "58%", size: 11, fall: "23s", wait: "3s", tint: "var(--petal-2)" },
  { left: "73%", size: 17, fall: "18s", wait: "8s", tint: "var(--petal-1)" },
  { left: "90%", size: 13, fall: "22s", wait: "13s", tint: "var(--petal-3)" },
];

/** A few petals drifting down. Fills its nearest positioned parent. */
export function Petals() {
  return (
    <div aria-hidden="true" className="petals decor-petals pointer-events-none absolute inset-0 overflow-hidden">
      {PETALS.map((p) => (
        <svg
          key={p.left}
          viewBox="0 0 20 24"
          width={p.size}
          className="animate-petal absolute top-0"
          style={{ left: p.left, "--fall": p.fall, "--wait": p.wait } as React.CSSProperties}
        >
          <path d="M10 23C2 18-1 9 4 3c2-3 5-2 6 0 1-2 5-3 7 1 4 6 0 15-7 19Z" style={{ fill: p.tint }} />
          <path d="M10 22C7 15 7 9 10 3" fill="none" stroke="var(--color-gold-dark)" strokeOpacity=".3" strokeWidth=".8" />
        </svg>
      ))}
    </div>
  );
}

const GABLE = "M44 500V214C20 196 26 162 58 160C66 122 98 112 122 104C150 78 182 72 200 34C218 72 250 78 278 104C302 112 334 122 342 160C374 162 380 196 356 214V500Z";
const FLAMES = "M57.9 153.8C51.3 152.0 47.6 144.8 51.0 134.5C53.2 140.2 59.6 140.9 62.2 151.1Z M66.7 135.9C60.0 133.0 57.4 125.0 62.4 114.7C63.9 121.0 70.5 122.7 71.5 133.8Z M79.2 123.1C72.7 119.2 71.0 110.4 77.6 100.4C78.3 107.1 84.9 109.8 84.5 121.5Z M93.9 114.1C87.4 109.4 86.5 100.1 94.3 90.3C94.4 97.4 101.1 100.8 99.7 112.9Z M109.3 107.7C102.7 102.6 102.1 92.8 110.8 82.9C110.6 90.3 117.4 94.2 115.3 106.8Z M123.9 100.6C116.3 96.4 114.0 86.4 121.3 74.7C122.4 82.4 130.0 85.3 130.0 98.7Z M138.1 89.8C130.3 85.0 128.5 74.5 136.6 62.7C137.3 70.7 145.2 74.1 144.5 88.0Z M152.3 80.4C144.3 75.4 142.4 64.5 151.0 52.2C151.7 60.6 159.8 64.1 159.0 78.6Z M166.0 71.1C157.5 66.2 155.3 54.9 163.8 41.8C164.8 50.5 173.3 54.0 173.0 69.1Z M178.8 60.5C169.7 56.0 166.5 44.4 174.4 30.3C176.0 39.2 185.2 42.2 185.9 57.9Z M190.2 47.0C180.3 43.2 175.9 31.6 182.7 16.3C185.3 25.3 195.0 27.5 197.2 43.6Z";

/** A temple doorway: its children, usually a photograph, are seen under a flame-edged gable. Drawn at 400 x 520. */
export function Gable({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const id = `gable${useId().replace(/\W/g, "")}`;
  const pillar = (
    <>
      <path d="M22 214H50V500H22Z" fill="var(--color-ivory)" strokeWidth="1.6" />
      <path d="M28 236V478M44 236V478" strokeWidth=".8" />
      <path d="M18 206H54V214H18ZM18 226H54M18 488H54V500H18ZM22 480H50" strokeWidth="1.2" />
      <path d="M36 246l5 9-5 9-5-9Z M36 268l5 9-5 9-5-9Z M36 290l5 9-5 9-5-9Z M36 312l5 9-5 9-5-9Z M36 334l5 9-5 9-5-9Z M36 356l5 9-5 9-5-9Z M36 378l5 9-5 9-5-9Z M36 400l5 9-5 9-5-9Z M36 422l5 9-5 9-5-9Z M36 444l5 9-5 9-5-9Z M36 466l5 9-5 9-5-9Z" fill="currentColor" stroke="none" />
      <path d="M18.8 208.1C5.4 202.7 0.9 187.3 12.7 167.4C15.0 179.4 28.4 182.7 29.2 203.9Z M25.9 199.3C19.5 190.5 22.8 178.9 38.2 171.0C34.8 179.5 42.1 186.9 34.1 200.7Z" fill="currentColor" stroke="none" />
    </>
  );
  return (
    <div className={`relative aspect-[400/520] ${className}`}>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <path d="M0.1100 0.9615V0.4115C0.0500 0.3769 0.0650 0.3115 0.1450 0.3077C0.1650 0.2346 0.2450 0.2154 0.3050 0.2000C0.3750 0.1500 0.4550 0.1385 0.5000 0.0654C0.5450 0.1385 0.6250 0.1500 0.6950 0.2000C0.7550 0.2154 0.8350 0.2346 0.8550 0.3077C0.9350 0.3115 0.9500 0.3769 0.8900 0.4115V0.9615Z" />
        </clipPath>
      </svg>
      <div className="absolute inset-0 bg-cream" style={{ clipPath: `url(#${id})` }}>
        {children}
      </div>
      <svg viewBox="0 0 400 520" className="absolute inset-0 size-full overflow-visible text-gold drop-shadow-[0_6px_14px_rgb(0_0_0/.25)]" aria-hidden="true" {...line}>
        <g fill="currentColor" stroke="none">
          <path d={FLAMES} />
          <path d={FLAMES} transform="matrix(-1 0 0 1 400 0)" />
          <path d="M200 40C188 26 190 10 200 -12 210 10 212 26 200 40Z" />
        </g>
        <path d={GABLE} strokeWidth="7" />
        <path d={GABLE} stroke="var(--color-ivory)" strokeWidth="2" />
        {pillar}
        <g transform="matrix(-1 0 0 1 400 0)">{pillar}</g>
        <path d="M8 500H392V510H8ZM0 510H400V520H0Z" fill="var(--color-ivory)" strokeWidth="1.4" />
      </svg>
    </div>
  );
}
