"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { safeFetchCached } from "@/lib/fetch";
import { useI18n } from "@/lib/i18n";
import { campaignServiceIcon } from "./service-illustration";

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

export function BlackFridayOffers({
  productSlug,
  linkToProduct = false,
}: {
  productSlug?: string;
  linkToProduct?: boolean;
}) {
  const { black_friday: campaign } = useHomeHighlights();
  if (!campaign) return null;

  const offers = productSlug
    ? campaign.offers.filter((offer) => offer.product?.slug === productSlug)
    : campaign.offers;

  if (!offers.length) return null;
  return <BlackFridayCarousel campaign={{ ...campaign, offers }} linkToProduct={linkToProduct} />;
}

function BlackFridayCarousel({
  campaign,
  linkToProduct = false,
}: {
  campaign: NonNullable<HighlightResponse["black_friday"]>;
  linkToProduct?: boolean;
}) {
  const track = useRef<HTMLUListElement>(null);
  const headingId = useId();
  const { dateLocale, t } = useI18n();
  const end = new Date(new Date(campaign.ends_at).getTime() - 1_000);
  const endDate = new Intl.DateTimeFormat(dateLocale, {
    day: "numeric",
    month: "long",
    timeZone: "Africa/Douala",
  }).format(end);
  const offers = campaign.offers.filter((offer) => offer.option && offer.action_url);
  const hasMultiple = offers.length > 1;

  function scroll(direction: -1 | 1) {
    const rail = track.current;
    const [first, second] = Array.from(rail?.children ?? []);
    if (rail && first instanceof HTMLElement && second instanceof HTMLElement) {
      rail.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft) });
    }
  }

  if (!offers.length) return null;

  return (
    <section aria-labelledby={headingId} className="px-5 pt-5">
      <div className="overflow-hidden rounded-3xl border border-[var(--premium-card-border)] bg-[var(--premium-section-bg)]">
        <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-3">
          <div className="flex min-w-0 items-center gap-3">
            <span aria-hidden="true" className="material-symbols-outlined grid size-10 shrink-0 place-items-center rounded-2xl bg-primary-100 text-[22px] text-primary-950">
              confirmation_number
            </span>
            <div>
              <h2 id={headingId} className="text-xl leading-tight font-black tracking-tight text-[var(--premium-text)]">Black Friday</h2>
              <p className="mt-0.5 text-xs font-medium text-[var(--premium-text-muted)]">{t("dashboard.blackFridayUntil", { date: endDate })}</p>
            </div>
          </div>
          {hasMultiple && (
            <div className="flex shrink-0 gap-1.5">
              {([-1, 1] as const).map((direction) => (
                <button
                  key={direction}
                  type="button"
                  onClick={() => scroll(direction)}
                  aria-label={t(direction < 0 ? "dashboard.previousOffer" : "dashboard.nextOffer")}
                  className="grid size-9 place-items-center rounded-full border border-[var(--premium-card-border)] bg-[var(--premium-card-deep)] text-[var(--premium-text)] hover:border-primary-500 focus-visible:outline-2 focus-visible:outline-primary-500"
                >
                  <span aria-hidden="true" className="material-symbols-outlined">
                    {direction < 0 ? "chevron_left" : "chevron_right"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
        <ul ref={track} className="relative flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-4 no-scrollbar motion-safe:scroll-smooth">
          {offers.map((offer) => (
            <li key={offer.id} className={hasMultiple ? "flex w-[min(86%,17rem)] shrink-0 snap-start" : "flex w-full"}>
              <BlackFridayCoupon offer={offer} linkToProduct={linkToProduct} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function BlackFridayCoupon({ offer, linkToProduct }: { offer: HomeHighlight; linkToProduct: boolean }) {
  const { dateLocale, t } = useI18n();
  if (!offer.option || !offer.action_url) return null;

  const { label, price, original_price, duration_days } = offer.option;
  const duration = durationLabel(duration_days, t);
  const discount = original_price && original_price > price
    ? Math.round((1 - price / original_price) * 100)
    : null;
  const href = linkToProduct && offer.product
    ? `/catalogue/${offer.product.slug}#black-friday`
    : offer.action_url;
  const formatPrice = (amount: number) => `${amount.toLocaleString(dateLocale)} Auri`;

  return (
    <Link
      href={href}
      className="group flex w-full flex-col overflow-hidden rounded-2xl border border-[var(--premium-card-border)] bg-[var(--premium-card-deep)] text-[var(--premium-text)] transition-colors hover:border-primary-500 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-500"
    >
      <div className="flex flex-1 flex-col gap-3 px-4 pt-4 pb-3">
        <div className="flex items-start justify-between gap-2">
          <span aria-hidden="true" className="material-symbols-outlined grid size-10 shrink-0 place-items-center rounded-xl bg-primary-950 text-[22px] text-primary-300">
            {campaignServiceIcon(offer.title)}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary-100 px-2.5 py-1 text-xs font-black text-primary-950">
            <span aria-hidden="true" className="material-symbols-outlined text-[14px]">sell</span>
            {discount ? `−${discount} %` : "Black Friday"}
          </span>
        </div>
        <div>
          <h3 className="font-black leading-tight">{offer.title}</h3>
          {label && <p className="mt-1 text-xs font-medium text-[var(--premium-text-muted)]">{label}</p>}
        </div>
        {duration && (
          <span className="inline-flex w-fit items-center gap-1 rounded-lg border border-[var(--premium-card-border)] px-2 py-1 text-xs font-semibold text-[var(--premium-text-muted)]">
            <span aria-hidden="true" className="material-symbols-outlined text-[14px]">calendar_month</span>
            {duration}
          </span>
        )}
      </div>
      <div className="relative flex min-h-14 items-center justify-between gap-2 border-t border-dashed border-[var(--premium-card-border)] px-4 py-2.5 before:absolute before:-left-1.5 before:-top-1.5 before:size-3 before:rounded-full before:border before:border-[var(--premium-card-border)] before:bg-[var(--premium-page-bg)] after:absolute after:-right-1.5 after:-top-1.5 after:size-3 after:rounded-full after:border after:border-[var(--premium-card-border)] after:bg-[var(--premium-page-bg)]">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-lg font-black tabular-nums">{formatPrice(price)}</span>
          {discount && original_price && (
            <del className="text-xs font-semibold text-[var(--premium-text-muted)]">{formatPrice(original_price)}</del>
          )}
        </div>
        <span aria-hidden="true" className="material-symbols-outlined grid size-8 shrink-0 place-items-center rounded-full bg-primary-100 text-[18px] text-primary-950 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5">
          arrow_forward
        </span>
      </div>
    </Link>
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
