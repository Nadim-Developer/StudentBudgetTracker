"use client";

import { useState, type ReactNode } from "react";

/**
 * App logo. Uses the official asset at /assets/logo.png when present
 * (put your logo file in public/assets/logo.png); otherwise renders the
 * built-in rupee mark so nothing breaks.
 */
export function Logo({ size = 40, withText = false, subtitle }: { size?: number; withText?: boolean; subtitle?: ReactNode }) {
  const [assetFailed, setAssetFailed] = useState(false);

  return (
    <span className="flex items-center gap-3">
      {assetFailed ? (
        <span
          className="flex shrink-0 items-center justify-center rounded-2xl bg-emerald-700 font-extrabold text-white shadow-sm"
          style={{ width: size, height: size, fontSize: size * 0.5 }}
          aria-hidden
        >
          ₹
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- tiny local asset, no optimizer needed
        <img
          src="/assets/logo.png"
          alt=""
          width={size}
          height={size}
          onError={() => setAssetFailed(true)}
          className="shrink-0 rounded-2xl object-contain"
          style={{ width: size, height: size }}
        />
      )}
      {withText ? (
        <span className="min-w-0">
          <span className="block truncate text-lg font-extrabold leading-tight text-slate-900">Student Budget Coach</span>
          {subtitle ? <span className="block text-sm text-slate-600">{subtitle}</span> : null}
        </span>
      ) : null}
    </span>
  );
}
