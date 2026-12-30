import type { CloverLabel } from "@/lib/scoring";

const COLORS: Record<CloverLabel, string> = {
  "Four-leaf": "#e0b422",
  Shamrock: "#2f7a4a",
  Clover: "#1f5c38",
  Weed: "#7d8a6e",
};

export function CloverMark({
  label,
  size = 44,
  muted = false,
}: {
  label: CloverLabel;
  size?: number;
  muted?: boolean;
}) {
  const fill = muted ? "#c5cbb8" : COLORS[label];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M32 30c-6-12-18-12-18 0 0 8 8 12 18 16 10-4 18-8 18-16 0-12-12-12-18 0z"
        fill={fill}
      />
      <path
        d="M32 30c12-6 12-18 0-18-8 0-12 8-16 18 4 10 8 18 16 18 12-10 12-18 0-18z"
        fill={fill}
      />
      <path
        d="M32 34c6 12 18 12 18 0 0-8-8-12-18-16-10 4-18 8-18 16 0 12 12 12 18 0z"
        fill={fill}
      />
      <path
        d="M32 34C20 40 20 52 32 52c8 0 12-8 16-18-4-10-8-18-16-18-12 10-12 18 0 18z"
        fill={fill}
      />
      <path d="M32 46c2 6 6 14 2 18h-1c-6-4-5-12-1-18z" fill={fill} />
    </svg>
  );
}
