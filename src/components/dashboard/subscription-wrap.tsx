"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export function SubscriptionWrapCard() {
  const { t } = useI18n();

  return (
    <section className="px-5 pt-5">
      <Link
        href="/dashboard/wrap-2026"
        className="group flex items-center gap-3 rounded-3xl border border-[#e6d9ff] bg-[linear-gradient(125deg,#f8f2ff,#faf6ec)] p-4 text-[#221440] focus-visible:outline-2 focus-visible:outline-[#5b13ec]"
      >
        <span aria-hidden="true" className="material-symbols-outlined grid size-10 shrink-0 place-items-center rounded-2xl bg-[#5b13ec] text-white">
          insights
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-black">{t("dashboard.wrapTitle", { year: 2026 })}</span>
          <span className="block text-xs font-semibold text-[#59467b]">{t("dashboard.wrapOpen")}</span>
        </span>
        <span aria-hidden="true" className="material-symbols-outlined text-[#5b13ec] motion-safe:group-hover:translate-x-0.5">arrow_forward</span>
      </Link>
    </section>
  );
}
