/** Hand-drawn gold linework shared by every section. All purely decorative. */

const line = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** One half of the corner scroll; the other half is its reflection on the diagonal. */
function CornerHalf() {
  return (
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
  );
}

export function Corner({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 152 152" className={className} aria-hidden="true" {...line}>
      <CornerHalf />
      <g transform="matrix(0 1 1 0 0 0)">
        <CornerHalf />
      </g>
      <path d="M14 8 20 14 14 20 8 14Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Double gold rule with scrolled corners. Fills its nearest positioned parent. */
export function Frame({ className = "", corner = "size-20 sm:size-28" }: { className?: string; corner?: string }) {
  const place = ["left-0 top-0", "right-0 top-0 -scale-x-100", "bottom-0 left-0 -scale-y-100", "bottom-0 right-0 -scale-100"];
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute text-gold ${className}`}>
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

export function Divider({ className = "" }: { className?: string }) {
  const half = (
    <>
      <path d="M8 16H92" strokeWidth=".8" />
      <path d="M92 16c10 0 14-9 24-9 8 0 10 9 3 10-5 1-6-5-2-6" strokeWidth="1.1" />
      <path d="M92 16c10 0 15 9 27 8 8-1 13-6 19-8" strokeWidth="1.1" />
      <path d="M100 13c-2-5-7-7-12-6 2 5 7 7 12 6ZM102 19c-3 4-8 6-13 4 3-4 8-6 13-4Z" fill="currentColor" stroke="none" />
      <circle cx="4" cy="16" r="1.500" fill="currentColor" stroke="none" />
    </>
  );
  return (
    <svg viewBox="0 0 300 32" className={`h-auto w-56 text-gold sm:w-72 ${className}`} aria-hidden="true" {...line}>
      {half}
      <g transform="matrix(-1 0 0 1 300 0)">{half}</g>
      <path d="M150 7 157 16 150 25 143 16Z" strokeWidth="1.1" />
      <path d="M150 12 153 16 150 20 147 16Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

const PETALS = [
  { left: "8%", size: 18, fall: "17s", wait: "0s", tint: "#f0dcbf" },
  { left: "24%", size: 12, fall: "21s", wait: "6s", tint: "#fbf1e0" },
  { left: "41%", size: 15, fall: "19s", wait: "11s", tint: "#e6c896" },
  { left: "58%", size: 11, fall: "23s", wait: "3s", tint: "#fbf1e0" },
  { left: "73%", size: 17, fall: "18s", wait: "8s", tint: "#f0dcbf" },
  { left: "90%", size: 13, fall: "22s", wait: "13s", tint: "#e6c896" },
];

/** A few champagne petals drifting down. Fills its nearest positioned parent. */
export function Petals() {
  return (
    <div aria-hidden="true" className="petals pointer-events-none absolute inset-0 overflow-hidden">
      {PETALS.map((p) => (
        <svg
          key={p.left}
          viewBox="0 0 20 24"
          width={p.size}
          className="animate-petal absolute top-0"
          style={{ left: p.left, "--fall": p.fall, "--wait": p.wait } as React.CSSProperties}
        >
          <path d="M10 23C2 18-1 9 4 3c2-3 5-2 6 0 1-2 5-3 7 1 4 6 0 15-7 19Z" fill={p.tint} />
          <path d="M10 22C7 15 7 9 10 3" fill="none" stroke="#b98f52" strokeOpacity=".35" strokeWidth=".8" />
        </svg>
      ))}
    </div>
  );
}
