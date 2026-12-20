export const TONE_CLASSES = {
  green: {
    text: "text-emerald-700",
    bg: "bg-emerald-600",
    soft: "bg-emerald-100",
    border: "border-emerald-300",
    dot: "bg-emerald-600",
  },
  amber: {
    text: "text-amber-700",
    bg: "bg-amber-500",
    soft: "bg-amber-100",
    border: "border-amber-300",
    dot: "bg-amber-500",
  },
  red: {
    text: "text-red-700",
    bg: "bg-red-600",
    soft: "bg-red-100",
    border: "border-red-300",
    dot: "bg-red-600",
  },
} as const;

export type ToneName = keyof typeof TONE_CLASSES;
