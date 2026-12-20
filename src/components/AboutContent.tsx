import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";
import { Card, CardTitle } from "./Card";

export function AboutContent({ prefs }: L10nProps) {
  const { lang } = prefs;
  const items = [
    { title: t(lang, "about.what"), body: t(lang, "about.whatBody") },
    { title: t(lang, "about.benchmarks"), body: "" },
    { title: t(lang, "about.local"), body: "" },
    { title: t(lang, "about.ai"), body: "" },
    { title: t(lang, "about.advice"), body: "" },
  ];
  return (
    <Card>
      <CardTitle>{t(lang, "about.title")}</CardTitle>
      <ul className="mt-3 space-y-3">
        {items.map((item, index) => (
          <li key={index} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="font-semibold">{item.title}</p>
            {item.body ? <p className="mt-1 text-[15px] text-slate-700">{item.body}</p> : null}
          </li>
        ))}
      </ul>
      <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-900">
        {t(lang, "footer.note")}
      </p>
    </Card>
  );
}
