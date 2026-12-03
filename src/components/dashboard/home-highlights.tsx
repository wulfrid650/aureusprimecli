"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { safeFetchCached } from "@/lib/fetch";
import { useI18n } from "@/lib/i18n";

type HomeHighlight = {
  id: number;
  type: "promotion" | "tip";
  title: string;
  content?: string | null;
  action_url?: string | null;
  product?: { slug: string; name: string } | null;
  option?: {
    label?: string | null;
    price: number;
    price_formatted?: string | null;
    original_price?: number | null;
    duration_days?: number | null;
  } | null;
};

type HighlightResponse = {
  promotion?: HomeHighlight | null;
  tip?: HomeHighlight | null;
  black_friday?: { ends_at: string; offers: HomeHighlight[] } | null;
};

export function HomePromotionCard() {
  const { promotion, black_friday: blackFriday } = useHomeHighlights();
  const { t } = useI18n();

  if (blackFriday?.offers.length) return <BlackFridayCarousel campaign={blackFriday} />;

  if (!promotion?.product || !promotion.option) return null;

  const duration = durationLabel(promotion.option.duration_days, t);

  return (
    <section className="px-5 pt-5">
      <Link
        href={promotion.action_url || `/dashboard/services/${promotion.product.slug}`}
        className="home-promotion-card group relative block overflow-hidden rounded-3xl border border-[#d8e8ff] bg-[linear-gradient(135deg,#f7fbff_0%,#eef7ff_48%,#f4fff9_100%)] p-5 shadow-sm transition-transform active:scale-[0.99]"
      >
        <div aria-hidden="true" className="absolute inset-x-0 top-0 flex h-1">
          <span className="flex-1 bg-[#2388ff]" />
          <span className="flex-1 bg-[#ef3340]" />
          <span className="flex-1 bg-[#13a66a]" />
        </div>
        <div className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[#1671db] shadow-sm">
            <span className="material-symbols-outlined">local_offer</span>
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#1671db]">
              {t("dashboard.promotionEyebrow")}
            </p>
            <h2 className="mt-1 text-xl font-black tracking-tight text-[#131118]">{promotion.title}</h2>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-lg font-black text-[#0b8553]">
                {promotion.option.price_formatted || `${promotion.option.price.toLocaleString()} Auri`}
              </span>
              {promotion.option.original_price ? (
                <span className="text-xs font-bold text-gray-400 line-through">
                  {promotion.option.original_price.toLocaleString()} Auri
                </span>
              ) : null}
              {duration ? <span className="text-xs font-bold text-gray-500">• {duration}</span> : null}
            </div>
            {promotion.content ? <p className="mt-2 text-sm font-medium leading-relaxed text-gray-600">{promotion.content}</p> : null}
          </div>
          <span className="material-symbols-outlined mt-2 text-[#1671db] transition-transform group-hover:translate-x-0.5">arrow_forward</span>
        </div>
      </Link>
    </section>
  );
}

function BlackFridayCarousel({ campaign }: { campaign: NonNullable<HighlightResponse["black_friday"]> }) {
  const track = useRef<HTMLDivElement>(null);
  const { dateLocale, t } = useI18n();
  const end = new Date(new Date(campaign.ends_at).getTime() - 1_000);
  const endDate = new Intl.DateTimeFormat(dateLocale, {
    day: "numeric",
    month: "long",
    timeZone: "Africa/Douala",
  }).format(end);

  function scroll(direction: -1 | 1) {
    if (track.current) {
      track.current.scrollBy({ left: direction * track.current.clientWidth });
    }
  }

  return (
    <section aria-labelledby="black-friday-heading" className="px-5 pt-5">
      <div className="overflow-hidden rounded-3xl border border-[#81435f]/45 bg-[linear-gradient(120deg,#201637_0%,#4e2360_57%,#7d3a46_100%)] text-white shadow-[0_10px_28px_-18px_#873d8b]">
        <div aria-hidden="true" className="h-1 bg-[linear-gradient(90deg,#9854ed_0%,#e76f8d_54%,#ffcf68_100%)]" />
        <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
          <div>
            <h2 id="black-friday-heading" className="text-xl font-black tracking-tight text-[#fff3cf]">Black Friday</h2>
            <p className="mt-0.5 text-xs font-medium text-white/70">{t("dashboard.blackFridayUntil", { date: endDate })}</p>
          </div>
          {campaign.offers.length > 1 && (
            <div className="flex shrink-0 gap-1.5">
              {([-1, 1] as const).map((direction) => (
                <button
                  key={direction}
                  type="button"
                  onClick={() => scroll(direction)}
                  aria-label={t(direction < 0 ? "dashboard.previousOffer" : "dashboard.nextOffer")}
                  className="grid size-9 place-items-center rounded-full border border-white/20 text-[#f4ce48] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#f4ce48]"
                >
                  <span aria-hidden="true" className="material-symbols-outlined">
                    {direction < 0 ? "chevron_left" : "chevron_right"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div ref={track} className="flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-5 no-scrollbar motion-safe:scroll-smooth">
          {campaign.offers.map((offer) => {
            if (!offer.option || !offer.action_url) return null;
            const duration = durationLabel(offer.option.duration_days, t);
            return (
              <Link
                key={offer.id}
                href={offer.action_url}
                className="group relative min-h-28 w-[86%] shrink-0 snap-start rounded-2xl border border-white/20 bg-[linear-gradient(135deg,#ffffff20,#f4ce4814)] p-4 pr-10 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#f4ce48]"
              >
                <h3 className="text-base font-black leading-tight">{offer.title}</h3>
                <p className="mt-1 text-xs font-semibold text-white/75">
                  {[offer.option.label, duration].filter(Boolean).join(" · ")}
                </p>
                <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
                  <span className="text-lg font-black text-[#f4ce48]">
                    {offer.option.price_formatted || `${offer.option.price.toLocaleString(dateLocale)} Auri`}
                  </span>
                  {offer.option.original_price && (
                    <span className="text-xs text-white/65 line-through">
                      {offer.option.original_price.toLocaleString(dateLocale)} Auri
                    </span>
                  )}
                </div>
                <span aria-hidden="true" className="material-symbols-outlined absolute right-3 bottom-4 text-[#f4ce48] motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5">
                  arrow_forward
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function HomeTipCard() {
  const { tip } = useHomeHighlights();
  const { t } = useI18n();

  if (!tip) return null;

  const content = (
    <div className="flex items-start gap-3 rounded-2xl border border-[#dce8f7] bg-[#f7fbff] p-4">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#1671db] shadow-sm">
        <span className="material-symbols-outlined text-[20px]">lightbulb</span>
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#1671db]">{t("dashboard.tipEyebrow")}</p>
        <h3 className="mt-1 font-black text-[#131118]">{tip.title}</h3>
        {tip.content ? <p className="mt-1 text-sm font-medium leading-relaxed text-gray-600">{tip.content}</p> : null}
      </div>
      {tip.action_url ? <span className="material-symbols-outlined self-center text-gray-400">chevron_right</span> : null}
    </div>
  );

  return (
    <section className="px-5 pb-6">
      {tip.action_url ? <Link href={tip.action_url}>{content}</Link> : content}
    </section>
  );
}

function useHomeHighlights() {
  const [data, setData] = useState<HighlightResponse>({});
  const endsAt = data.black_friday?.ends_at;

  useEffect(() => {
    if (!endsAt) return;
    let timer: number;
    const expiration = new Date(endsAt).getTime();
    const checkExpiration = () => {
      const remaining = expiration - Date.now();
      if (remaining > 0) {
        timer = window.setTimeout(checkExpiration, Math.min(remaining, 2_147_483_647));
      } else {
        setData((current) => ({ ...current, black_friday: null }));
      }
    };
    checkExpiration();
    return () => window.clearTimeout(timer);
  }, [endsAt]);

  useEffect(() => {
    let active = true;
    const request = safeFetchCached<{ data?: HighlightResponse }>("/api/v1/home-highlights", {
      ttlMs: 60_000,
    });
    request
      .then((response) => {
        if (active && response?.data) setData(response.data);
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  return data;
}

function durationLabel(days: number | null | undefined, t: (key: string, variables?: Record<string, string | number>) => string) {
  if (!days) return "";
  if (days === 365) return t("dashboard.oneYear");
  if (days === 30) return t("dashboard.oneMonth");
  return t("dashboard.durationDays", { count: days });
}
