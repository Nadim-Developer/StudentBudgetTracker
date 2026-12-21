import type { SVGProps } from "react";

/** Small inline icon set (no dependency). Stroke-based, 24px grid. */
const PATHS = {
  home: "M3 10.5 12 3l9 7.5M5 9.5V21h5v-6h4v6h5V9.5",
  wallet: "M3 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1h-3a3 3 0 0 0 0 6h3v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm13 4h5v4h-5a2 2 0 0 1 0-4Z",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8-3a8 8 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a8 8 0 0 0-2-1.2L15 3H9l-.4 2.6a8 8 0 0 0-2 1.2l-2.5-1-2 3.4 2 1.6a8 8 0 0 0 0 2.4l-2 1.6 2 3.4 2.5-1a8 8 0 0 0 2 1.2L9 21h6l.4-2.6a8 8 0 0 0 2-1.2l2.5 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v.01M11 12h1v5h1",
  trash: "M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13",
  pencil: "M4 20h4L19 9l-4-4L4 16v4Zm10-14 4 4",
  plus: "M12 5v14M5 12h14",
  check: "m5 13 4 4L19 7",
  alert: "M12 3 2 21h20L12 3Zm0 6v6m0 3v.01",
  chart: "M4 20V10m6 10V4m6 16v-7m6 7V8",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  calendar: "M4 6h16v15H4V6Zm4-3v6m8-6v6M4 11h16",
  flame: "M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-4 5-4 7-1-1-2-2-2-4-2 2-3 5-3 9 0 4 3 7 7 7Z",
  download: "M12 3v12m-5-5 5 5 5-5M4 21h16",
  upload: "M12 16V4m-5 5 5-5 5 5M4 21h16",
  share: "M8 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm14-6a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm-8-6 4-6m0 12-4-6",
  sparkle: "M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6Z",
  message: "M4 4h16v12H8l-4 4V4Z",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-15v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  moon: "M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  size = 20,
  ...props
}: { name: IconName; size?: number } & Omit<SVGProps<SVGSVGElement>, "name">) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      {...props}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
