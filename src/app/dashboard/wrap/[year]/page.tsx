"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { safeFetch } from "@/lib/fetch";
import { useI18n } from "@/lib/i18n";

type Month = { month: number; paid_orders: number };
type Review = {
  year: number;
  archived: boolean;
  through: string;
  subscriptions: number;
  services: number;
  renewals: number;
  paid_orders: number;
  months: Month[];
  peak_month: Month | null;
  top_services: { name: string; subscriptions: number }[];
};

const gradients = [
  "from-[#27154c] via-[#4c277a] to-[#762f71]",
  "from-[#24214f] via-[#483581] to-[#684a9a]",
  "from-[#261a3e] via-[#653a55] to-[#9c583a]",
  "from-[#132b2b] via-[#20514d] to-[#277565]",
  "from-[#261b4d] via-[#54337e] to-[#7c4993]",
  "from-[#45132d] via-[#712954] to-[#956048]",
  "from-[#23153d] via-[#402568] to-[#64418d]",
];

export default function SubscriptionWrapPage({ params }: { params: Promise<{ year: string }> }) {
  const { year } = use(params);
  const { dateLocale, t } = useI18n();
  const [review, setReview] = useState<Review | null>(null);
  const [failed, setFailed] = useState(false);
  const [page, setPage] = useState(0);

  const validYear = /^\d{4}$/.test(year);
  const exitHref = review?.archived ? "/dashboard/compte#archives" : "/dashboard";
  const exitLabel = t(review?.archived ? "dashboard.wrapBackToArchives" : "dashboard.wrapClose");

  useEffect(() => {
    if (!validYear) return;
    const abort = new AbortController();
    safeFetch<{ data?: Review }>(`/api/v1/me/subscriptions/wrap-${year}`, {
      cache: "no-store",
      signal: abort.signal,
    })
      .then((response) => {
        if (abort.signal.aborted) return;
        if (response?.data) setReview(response.data);
        else setFailed(true);
      })
      .catch(() => {
        if (!abort.signal.aborted) setFailed(true);
      });
    return () => abort.abort();
  }, [validYear, year]);

  const through = review ? new Intl.DateTimeFormat(dateLocale, {
    day: "numeric", month: "long", timeZone: "Africa/Douala",
  }).format(new Date(review.through)) : "";
  const number = (value: number) => value.toLocaleString(dateLocale);
  const monthName = (month: number, length: "long" | "short" = "long") =>
    new Intl.DateTimeFormat(dateLocale, { month: length, timeZone: "UTC" })
      .format(new Date(Date.UTC(Number(year), month - 1, 1)));
  const favorite = review?.top_services[0];
  const peak = review?.peak_month;
  const max = Math.max(1, ...(review?.months ?? []).map((month) => month.paid_orders));

  const slides = review ? [
    {
      title: t("dashboard.wrapSubscriptionsPage"),
      content: <WrapFigure value={number(review.subscriptions)} label={t("dashboard.wrapSubscriptions")} />,
    },
    {
      title: t("dashboard.wrapServicesPage"),
      content: (
        <>
          <WrapFigure value={number(review.services)} label={t("dashboard.wrapServices")} />
          <ul className="mt-6 flex flex-wrap gap-2">
            {review.top_services.map((service) => (
              <li key={service.name} className="rounded-full bg-white/15 px-3 py-1.5 text-sm font-medium">
                {service.name}
              </li>
            ))}
          </ul>
        </>
      ),
    },
    {
      title: t("dashboard.wrapPaymentsPage"),
      content: <WrapFigure value={number(review.paid_orders)} label={t("dashboard.wrapPayments")} />,
    },
    {
      title: t("dashboard.wrapRenewalsPage"),
      content: <WrapFigure value={number(review.renewals)} label={t("dashboard.wrapRenewals")} />,
    },
    {
      title: t("dashboard.wrapMonthPage"),
      content: (
        <>
          {peak
            ? <WrapFigure value={monthName(peak.month)} label={t("dashboard.wrapMonthPurchases", { count: peak.paid_orders })} compact />
            : <p className="text-lg font-semibold">{t("dashboard.wrapNoPayments")}</p>}
          <ol className="mt-7 flex items-end gap-1" aria-label={t("dashboard.wrapMonthlyChart")}>
            {review.months.map((month) => (
              <li key={month.month} className="min-w-0 flex-1">
                <div
                  title={`${monthName(month.month)} · ${number(month.paid_orders)}`}
                  aria-label={`${monthName(month.month)} · ${number(month.paid_orders)}`}
                  className="mx-auto w-full max-w-7 rounded-t-sm bg-[#f6d373]"
                  style={{ height: Math.max(2, 76 * month.paid_orders / max) }}
                />
                <span aria-hidden="true" className="mt-1 block truncate text-center text-[9px] text-white/75">
                  {monthName(month.month, "short").slice(0, 1)}
                </span>
              </li>
            ))}
          </ol>
        </>
      ),
    },
    {
      title: t("dashboard.wrapTopService"),
      content: favorite
        ? <WrapFigure value={favorite.name} label={`${number(favorite.subscriptions)} · ${t("dashboard.wrapSubscriptions")}`} compact />
        : <p className="text-lg font-semibold">{t("dashboard.wrapNoSubscriptions")}</p>,
    },
    {
      title: t("dashboard.wrapSummary", { year }),
      content: (
        <dl className="grid grid-cols-2 gap-3">
          {[
            ["dashboard.wrapSubscriptions", review.subscriptions],
            ["dashboard.wrapServices", review.services],
            ["dashboard.wrapPayments", review.paid_orders],
            ["dashboard.wrapRenewals", review.renewals],
          ].map(([label, count]) => (
            <div key={label} className="rounded-2xl bg-white/12 p-3">
              <dt className="text-xs font-semibold text-white/75">{t(String(label))}</dt>
              <dd className="mt-1 text-2xl font-black text-[#ffe49a]">{number(Number(count))}</dd>
            </div>
          ))}
          {favorite && (
            <div className="col-span-2 rounded-2xl bg-white/12 p-3">
              <dt className="text-xs font-semibold text-white/75">{t("dashboard.wrapTopService")}</dt>
              <dd className="mt-1 text-lg font-black">{favorite.name}</dd>
            </div>
          )}
        </dl>
      ),
    },
  ] : [];
  const slide = slides[page];

  return (
    <main className="min-h-dvh bg-[#151021] px-4 py-5 text-white sm:grid sm:place-items-center">
      <div className={`mx-auto flex min-h-[calc(100dvh-2.5rem)] w-full max-w-xl flex-col overflow-hidden rounded-[30px] bg-gradient-to-br ${gradients[page]} sm:min-h-[560px]`}>
        <header className="flex items-center justify-between gap-4 px-6 py-5">
          <span className="text-sm font-black">Aureus Prime · {validYear ? year : ""}</span>
          <Link href={exitHref} aria-label={exitLabel} className="grid size-9 place-items-center rounded-full bg-white/15 hover:bg-white/25">
            <span aria-hidden="true" className="material-symbols-outlined">close</span>
          </Link>
        </header>
        <div className="flex gap-1.5 px-6" aria-hidden="true">
          {gradients.map((gradient, index) => (
            <span key={gradient} className={`h-1 flex-1 rounded-full ${index <= page ? "bg-[#f6d373]" : "bg-white/20"}`} />
          ))}
        </div>
        {slide && (
          <nav aria-label={t("dashboard.wrapNavigation")} className="flex items-center justify-between gap-3 border-b border-white/15 px-6 py-3">
            <button type="button" onClick={() => setPage(page - 1)} disabled={page === 0} className="grid size-10 place-items-center rounded-full bg-white/15 disabled:opacity-35" aria-label={t("dashboard.wrapBack")}>
              <span aria-hidden="true" className="material-symbols-outlined">arrow_back</span>
            </button>
            <span className="text-xs font-semibold tabular-nums text-white/80">{page + 1} / {slides.length}</span>
            {page < slides.length - 1 ? (
              <button type="button" onClick={() => setPage(page + 1)} className="grid size-10 place-items-center rounded-full bg-[#f6d373] text-[#261936]" aria-label={t("dashboard.wrapNext")}>
                <span aria-hidden="true" className="material-symbols-outlined">arrow_forward</span>
              </button>
            ) : (
              <Link href={exitHref} className="rounded-full bg-[#f6d373] px-3 py-2 text-xs font-bold text-[#261936]">{exitLabel}</Link>
            )}
          </nav>
        )}
        <div className="flex flex-1 flex-col justify-center p-6 sm:p-8" aria-live="polite">
          {slide ? (
            <>
              <p className="mb-2 text-xs font-semibold text-white/75">{t("dashboard.wrapThrough", { date: through })}</p>
              <h1 className="mb-6 text-3xl font-black tracking-tight sm:text-4xl">{slide.title}</h1>
              {slide.content}
            </>
          ) : <p className="text-lg font-semibold">{t(failed || !validYear ? "dashboard.wrapUnavailable" : "dashboard.wrapLoading")}</p>}
        </div>
      </div>
    </main>
  );
}

function WrapFigure({ value, label, compact = false }: { value: string; label: string; compact?: boolean }) {
  return (
    <div>
      <p className={`${compact ? "text-4xl sm:text-5xl" : "text-6xl sm:text-7xl"} break-words font-black tracking-tight text-[#ffe49a]`}>{value}</p>
      <p className="mt-2 text-sm font-medium text-white/80">{label}</p>
    </div>
  );
}
