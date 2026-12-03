"use client";

import { useEffect, useState } from "react";
import { safeFetch } from "@/lib/fetch";
import { useI18n } from "@/lib/i18n";

type SubscriptionWrap = {
  year: number;
  through: string;
  subscriptions: number;
  services: number;
  renewals: number;
  top_services: { name: string }[];
};

export function SubscriptionWrapCard() {
  const { dateLocale, t } = useI18n();
  const [wrap, setWrap] = useState<SubscriptionWrap | null>(null);

  useEffect(() => {
    const abort = new AbortController();
    safeFetch<{ data?: SubscriptionWrap }>("/api/v1/me/subscriptions/wrap-2026", {
      cache: "no-store",
      signal: abort.signal,
    }).then((response) => {
      if (!abort.signal.aborted) setWrap(response?.data ?? null);
    }).catch(() => undefined);
    return () => abort.abort();
  }, []);

  if (!wrap) return null;

  const through = new Intl.DateTimeFormat(dateLocale, {
    day: "numeric",
    month: "long",
    timeZone: "Africa/Douala",
  }).format(new Date(wrap.through));
  const topService = wrap.top_services[0];
  const metrics = [
    { label: t("dashboard.wrapSubscriptions"), count: wrap.subscriptions },
    { label: t("dashboard.wrapServices"), count: wrap.services },
    { label: t("dashboard.wrapRenewals"), count: wrap.renewals },
  ];

  return (
    <section className="px-5 pt-5">
      <details className="group overflow-hidden rounded-3xl border border-[#e6d9ff] bg-[#f7f2ff] text-[#221440]">
        <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-4 focus-visible:outline-2 focus-visible:outline-[#5b13ec] [&::-webkit-details-marker]:hidden">
          <span aria-hidden="true" className="material-symbols-outlined grid size-10 shrink-0 place-items-center rounded-2xl bg-[#5b13ec] text-white">
            insights
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-black">{t("dashboard.wrapTitle", { year: wrap.year })}</span>
            <span className="block text-xs font-medium text-[#59467b]">{t("dashboard.wrapThrough", { date: through })}</span>
          </span>
          <span aria-hidden="true" className="material-symbols-outlined transition-transform group-open:rotate-180">expand_more</span>
        </summary>
        <div className="px-4 pb-4">
          <dl className="grid grid-cols-3 gap-2">
            {metrics.map((metric) => (
              <div key={metric.label} className="rounded-xl bg-white px-2 py-2.5">
                <dt className="break-words text-[11px] font-semibold text-[#59467b]">{metric.label}</dt>
                <dd className="mt-1 text-lg font-black tabular-nums">{metric.count.toLocaleString(dateLocale)}</dd>
              </div>
            ))}
          </dl>
          {topService && (
            <p className="mt-3 text-sm text-[#59467b]">
              {t("dashboard.wrapTopService")} <strong className="text-[#221440]">{topService.name}</strong>
            </p>
          )}
        </div>
      </details>
    </section>
  );
}
