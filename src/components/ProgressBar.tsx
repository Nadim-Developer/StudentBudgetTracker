import { clampPercent, toneForPercent, type Tone } from "@/lib/money";
import { TONE_CLASSES } from "./tone";

export function ProgressBar({
  percent,
  label,
  tone,
}: {
  percent: number;
  label?: string;
  tone?: Tone;
}) {
  const activeTone = tone ?? toneForPercent(percent);
  const classes = TONE_CLASSES[activeTone];
  const width = clampPercent(percent);
  return (
    <div>
      {label ? (
        <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
          <span className="font-medium">{label}</span>
          <span className={`font-semibold ${classes.text}`}>{Math.round(percent)}%</span>
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-valuenow={Math.round(width)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Budget used"}
        className="h-4 w-full overflow-hidden rounded-full bg-slate-200"
      >
        <div
          className={`h-full rounded-full transition-all ${classes.bg}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}
