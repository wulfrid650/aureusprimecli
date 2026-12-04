"use client";

import { isBlackFridayDiscount } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n";

export function BlackFridayFormulaBadge({ endsAt }: { endsAt?: string | null }) {
  const { t } = useI18n();
  if (!isBlackFridayDiscount(endsAt)) return null;

  return (
    <span className="mt-1 inline-flex self-start rounded-full bg-primary-100 px-2.5 py-1 text-[11px] leading-tight font-bold text-primary-950">
      {t("dashboard.blackFridayOffer")}
    </span>
  );
}
