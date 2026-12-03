"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { safeFetchCached } from "@/lib/fetch";
import { useI18n } from "@/lib/i18n";

type WrapIndex = { active_year: number | null; archived_years: number[] };

function useWrapIndex() {
  const [index, setIndex] = useState<WrapIndex | null>(null);

  useEffect(() => {
    let mounted = true;
    const refresh = () => {
      safeFetchCached<{ data?: WrapIndex }>("/api/v1/me/subscriptions/wrap", {
        ttlMs: 5_000,
        requestInit: { cache: "no-store" },
      }).then((response) => {
        if (mounted && response?.data) setIndex(response.data);
      }).catch(() => undefined);
    };

    refresh();
    window.addEventListener("focus", refresh);
    const interval = window.setInterval(refresh, 60_000);
    return () => {
      mounted = false;
      window.removeEventListener("focus", refresh);
      window.clearInterval(interval);
    };
  }, []);

  return index;
}

export function SubscriptionWrapCard() {
  const { t } = useI18n();
  const year = useWrapIndex()?.active_year;
  if (!year) return null;

  return (
    <section className="px-5 pt-5">
      <Link
        href={`/dashboard/wrap/${year}`}
        className="group flex items-center gap-3 rounded-3xl border border-[#e6d9ff] bg-[linear-gradient(125deg,#f8f2ff,#faf6ec)] p-4 text-[#221440] focus-visible:outline-2 focus-visible:outline-[#5b13ec]"
      >
        <span aria-hidden="true" className="material-symbols-outlined grid size-10 shrink-0 place-items-center rounded-2xl bg-[#5b13ec] text-white">
          insights
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-black">{t("dashboard.wrapTitle", { year })}</span>
          <span className="block text-xs font-semibold text-[#59467b]">{t("dashboard.wrapOpen")}</span>
        </span>
        <span aria-hidden="true" className="material-symbols-outlined text-[#5b13ec] motion-safe:group-hover:translate-x-0.5">arrow_forward</span>
      </Link>
    </section>
  );
}

export function SubscriptionWrapArchives() {
  const { t } = useI18n();
  const years = useWrapIndex()?.archived_years;
  if (!years?.length) return null;

  return (
    <section id="archives" className="mb-6 scroll-mt-24 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
      <h3 className="mb-3 font-bold text-[#131118]">{t("dashboard.wrapArchives")}</h3>
      <ul className="space-y-2">
        {years.map((year) => (
          <li key={year}>
            <Link href={`/dashboard/wrap/${year}`} className="flex items-center gap-3 rounded-2xl border border-gray-100 px-3 py-2.5 font-semibold hover:border-primary-500 focus-visible:outline-2 focus-visible:outline-primary-500">
              <span aria-hidden="true" className="material-symbols-outlined text-primary-700">archive</span>
              <span className="flex-1">{t("dashboard.wrapTitle", { year })}</span>
              <span aria-hidden="true" className="material-symbols-outlined text-primary-700">arrow_forward</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
