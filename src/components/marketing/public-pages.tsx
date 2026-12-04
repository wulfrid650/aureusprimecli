"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BlackFridayFormulaBadge } from "@/components/dashboard/black-friday-formula-badge";
import { isWaveIllustration, ServiceIllustration } from "@/components/dashboard/service-illustration";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { PaymentMethodLogos } from "@/components/ui/payment-method-logos";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { fetchCatalogProducts, groupCatalogOptionsByBadge, resolveOwnershipBadgeIcon, type CatalogOption, type CatalogProduct } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n";

type PublicPageId = "about" | "help";

type StaticPageCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  highlights: Array<{ icon: string; label: string; value: string }>;
  sections: Array<{ title: string; body: string; points: string[] }>;
  ctaTitle: string;
  ctaText: string;
  ctaLabel: string;
};

type ContactChannel = {
  icon: string;
  tone: "gold" | "green" | "graphite";
  title: string;
  description: string;
  value: string;
  cta: string;
  href: string;
};

const shellCopy = {
  fr: {
    navHome: "Accueil",
    navOffers: "Nos offres",
    navBenefits: "Avantages",
    login: "Se connecter",
    footerText: "La marketplace pour accéder à vos abonnements premium sans carte bancaire, à prix réduit, partout en Afrique francophone.",
    footerNavigation: "Navigation",
    footerSupport: "Support",
    footerContact: "Support WhatsApp",
    footerContactValue: "+237 676 025 127",
    paymentMethodsTitle: "Vous pouvez recharger votre portefeuille Auri avec :",
    paymentMethodsMore: "et plus",
    rights: "Tous droits réservés.",
    home: "Accueil",
    blog: "Blog",
    about: "À propos",
    help: "Centre d'aide",
    cgu: "CGU",
    terms: "Conditions générales",
    privacy: "Politique de confidentialité",
    refund: "Politique de remboursement",
    contact: "Contact",
  },
  en: {
    navHome: "Home",
    navOffers: "Offers",
    navBenefits: "Benefits",
    login: "Sign in",
    footerText: "Aureus Prime centralizes your digital subscriptions, Auri wallet and access delivery.",
    footerNavigation: "Navigation",
    footerSupport: "Support",
    footerContact: "WhatsApp support",
    footerContactValue: "+237 676 025 127",
    paymentMethodsTitle: "You can top up your Auri wallet with:",
    paymentMethodsMore: "and more",
    rights: "All rights reserved.",
    home: "Home",
    blog: "Blog",
    about: "About",
    help: "Help center",
    cgu: "Terms of use",
    terms: "Terms",
    privacy: "Privacy policy",
    refund: "Refund policy",
    contact: "Contact",
  },
} as const;

const staticPages: Record<"fr" | "en", Record<PublicPageId, StaticPageCopy>> = {
  fr: {
    about: {
      eyebrow: "Plateforme",
      title: "L'accès premium sans les contraintes",
      subtitle:
        "Aureus Prime réunit catalogue, wallet et suivi des accès dans un seul espace — pensé pour un paiement local, sans carte bancaire.",
      highlights: [
        { icon: "subscriptions", label: "Catalogue", value: "Streaming, musique, cloud, IA" },
        { icon: "account_balance_wallet", label: "Wallet", value: "Paiement rapide en Auri" },
        { icon: "verified_user", label: "Suivi", value: "Accès et souscriptions centralisés" },
      ],
      sections: [
        {
          title: "Notre métier",
          body: "Nous simplifions l'achat d'abonnements digitaux en proposant des formules claires, des prix accessibles et un suivi après achat.",
          points: ["Catalogue groupé par service", "Paiement par wallet Auri", "Historique des commandes et abonnements", "Support pour les accès livrés"],
        },
        {
          title: "Une expérience pensée pour le client",
          body: "Le client n'a pas à chercher ses informations partout : commandes, solde, parrainage, KYC étudiant et identifiants livrés restent dans son espace.",
          points: ["Dashboard mobile-first", "Notifications utiles", "Parrainage avec récompense Auri", "KYC étudiant pour les offres éligibles"],
        },
      ],
      ctaTitle: "Prêt à rejoindre Aureus Prime ?",
      ctaText: "Créez votre compte, rechargez votre wallet et choisissez votre premier service premium.",
      ctaLabel: "Créer mon compte",
    },
    help: {
      eyebrow: "Support",
      title: "Centre d'aide",
      subtitle:
        "Tout ce qu'il faut savoir pour acheter, suivre une commande, gérer votre wallet Auri et retrouver vos accès.",
      highlights: [
        { icon: "shopping_bag", label: "Commandes", value: "Suivi depuis le dashboard" },
        { icon: "key", label: "Accès", value: "Identifiants visibles après livraison" },
        { icon: "school", label: "KYC", value: "Validation étudiant si nécessaire" },
      ],
      sections: [
        {
          title: "Acheter un service",
          body: "Choisissez une offre dans le catalogue, confirmez votre formule puis payez depuis votre wallet Auri.",
          points: ["Rechargez le wallet si besoin", "Validez la commande", "Suivez l'état dans vos souscriptions"],
        },
        {
          title: "Retrouver ses accès",
          body: "Les credentials livrés sont centralisés dans la fiche de souscription. Certains services peuvent nécessiter une assignation manuelle.",
          points: ["Ouvrez Abonnements", "Sélectionnez le service", "Consultez les identifiants, code ou lien d'activation"],
        },
        {
          title: "Quand contacter le support",
          body: "Contactez-nous si un paiement est validé mais non livré, si un accès ne fonctionne plus ou si votre KYC étudiant reste bloqué.",
          points: ["Commande payée sans accès", "Réassignation nécessaire", "Justificatif étudiant à vérifier"],
        },
      ],
      ctaTitle: "Toujours bloqué ?",
      ctaText: "Connectez-vous pour retrouver votre commande et contacter le support avec les bonnes informations directement prêtes.",
      ctaLabel: "Ouvrir mon espace",
    },
  },
  en: {
    about: {
      eyebrow: "Platform",
      title: "Premium access without the hassle",
      subtitle:
        "Aureus Prime brings catalog, wallet and access tracking into one space — built for local payment, no bank card required.",
      highlights: [
        { icon: "subscriptions", label: "Catalog", value: "Streaming, music, cloud, AI" },
        { icon: "account_balance_wallet", label: "Wallet", value: "Fast Auri payments" },
        { icon: "verified_user", label: "Tracking", value: "Centralized access and plans" },
      ],
      sections: [
        {
          title: "Our craft",
          body: "We simplify digital subscription purchases with clear plans, accessible prices and post-purchase tracking.",
          points: ["Catalog grouped by service", "Auri wallet payment", "Order and subscription history", "Support for delivered access"],
        },
        {
          title: "Designed around the customer",
          body: "Customers can keep orders, balance, referrals, student KYC and delivered credentials in one space.",
          points: ["Mobile-first dashboard", "Useful notifications", "Auri referral reward", "Student KYC for eligible offers"],
        },
      ],
      ctaTitle: "Ready to join Aureus Prime?",
      ctaText: "Create your account, top up your wallet and choose your first premium service.",
      ctaLabel: "Create my account",
    },
    help: {
      eyebrow: "Support",
      title: "Help center",
      subtitle: "Everything you need to buy, track an order, manage your Auri wallet and find your access.",
      highlights: [
        { icon: "shopping_bag", label: "Orders", value: "Tracked from the dashboard" },
        { icon: "key", label: "Access", value: "Credentials after delivery" },
        { icon: "school", label: "KYC", value: "Student validation if needed" },
      ],
      sections: [
        {
          title: "Buying a service",
          body: "Pick an offer from the catalog, confirm your plan and pay from your Auri wallet.",
          points: ["Top up the wallet if needed", "Confirm the order", "Track the status in your subscriptions"],
        },
        {
          title: "Finding your access",
          body: "Delivered credentials are centralized in the subscription detail. Some services may require manual assignment.",
          points: ["Open Subscriptions", "Select the service", "View credentials, code or activation link"],
        },
        {
          title: "When to contact support",
          body: "Contact us if a payment is validated but not delivered, if access stops working or if your student KYC is blocked.",
          points: ["Paid order without access", "Reassignment needed", "Student document to verify"],
        },
      ],
      ctaTitle: "Still stuck?",
      ctaText: "Sign in to find your order and contact support with the right details ready to go.",
      ctaLabel: "Open my space",
    },
  },
};

const blogCopy = {
  fr: {
    eyebrow: "Guides",
    title: "Guides Aureus Prime",
    subtitle: "Choisir la bonne offre, utiliser votre wallet, suivre vos accès — en quelques minutes de lecture.",
    read: "Lire le guide",
    articles: [
      {
        icon: "account_balance_wallet",
        title: "Bien utiliser votre wallet Auri",
        description: "Comprendre les recharges, les paiements de commandes et les remboursements en solde Auri.",
      },
      {
        icon: "subscriptions",
        title: "Choisir la bonne formule d'abonnement",
        description: "Comparer durée, prix, type d'accès et disponibilité avant de valider votre commande.",
      },
      {
        icon: "school",
        title: "Pourquoi le KYC étudiant peut être demandé",
        description: "Certaines offres étudiantes nécessitent un justificatif pour débloquer le tarif réduit.",
      },
      {
        icon: "key",
        title: "Que faire si un accès ne fonctionne plus",
        description: "Les bons réflexes pour demander une vérification, une réassignation ou un support rapide.",
      },
    ],
  },
  en: {
    eyebrow: "Guides",
    title: "Aureus Prime Guides",
    subtitle: "Choose the right offer, use your wallet, track your access — a few minutes of reading.",
    read: "Read guide",
    articles: [
      {
        icon: "account_balance_wallet",
        title: "Using your Auri wallet well",
        description: "Understand top-ups, order payments and refunds credited to your Auri balance.",
      },
      {
        icon: "subscriptions",
        title: "Choosing the right subscription plan",
        description: "Compare duration, price, access type and availability before confirming your order.",
      },
      {
        icon: "school",
        title: "Why student KYC may be requested",
        description: "Some student offers require proof to unlock the reduced price.",
      },
      {
        icon: "key",
        title: "What to do when access stops working",
        description: "The right steps to request verification, reassignment or fast support.",
      },
    ],
  },
} as const;

const offersCopy = {
  fr: {
    eyebrow: "Catalogue",
    title: "Nos offres premium",
    subtitle: "Tous nos services premium, aux prix affichés en direct. Payez directement depuis votre wallet Auri.",
    search: "Rechercher Netflix, Spotify, Canva...",
    allCategories: "Toutes les catégories",
    result: "{count} service{plural}",
    plans: "{count} formule{plural}",
    from: "Dès",
    previous: "Précédent",
    next: "Suivant",
    loading: "Chargement du catalogue...",
    unavailable: "Le catalogue est indisponible pour le moment.",
    retry: "Réessayer",
    empty: "Aucune offre visible pour le moment.",
    noResult: "Aucune offre ne correspond à votre recherche.",
    reset: "Réinitialiser",
    start: "Créer mon compte gratuitement",
    auriRate: "1 Auri = 1 XAF",
    walletHint: "Ces prix sont ceux appliqués au moment de l'achat. Paiement instantané depuis votre wallet Auri.",
  },
  en: {
    eyebrow: "Catalog",
    title: "Premium offers",
    subtitle: "All our premium services, at prices shown live. Pay directly from your Auri wallet.",
    search: "Search Netflix, Spotify, Canva...",
    allCategories: "All categories",
    result: "{count} service{plural}",
    plans: "{count} plan{plural}",
    from: "From",
    previous: "Previous",
    next: "Next",
    loading: "Loading catalog...",
    unavailable: "The catalog is unavailable right now.",
    retry: "Retry",
    empty: "No visible offer right now.",
    noResult: "No offer matches your search.",
    reset: "Reset",
    start: "Create my account for free",
    auriRate: "1 Auri = 1 XAF",
    walletHint: "These prices are the ones applied at purchase. Instant payment from your Auri wallet.",
  },
} as const;

const contactCopy = {
  fr: {
    eyebrow: "Support",
    title: "Besoin d'aide ?",
    subtitle:
      "Commande, accès, recharge ou KYC — préparez l'email de votre compte pour un traitement plus rapide.",
    hoursTitle: "Disponibilité",
    hoursText: "Support prioritaire pour les commandes payées, les accès bloqués et les assignations manuelles.",
    hours: ["Disponible 24h/24, 7j/7 — réponse plus rapide en journée (8h-20h)"],
    serviceTitle: "Ce que le support peut traiter",
    serviceText:
      "Aureus Prime fonctionne autour du wallet Auri, de la livraison d'accès et du suivi des souscriptions. Les demandes sont plus rapides quand elles contiennent le service, l'email du compte et le contexte.",
    servicePoints: ["Commande payée sans accès", "Réassignation d'un slot", "Recharge wallet ou remboursement", "Validation KYC étudiant"],
    faqTitle: "Besoin d'une réponse rapide ?",
    faqText: "Le centre d'aide couvre les cas courants: wallet, souscriptions, accès livrés et KYC.",
    faqCta: "Ouvrir le centre d'aide",
    channels: [
      {
        icon: "chat",
        tone: "green",
        title: "WhatsApp",
        description: "Le canal le plus rapide pour les urgences de livraison.",
        value: "+237 676 025 127",
        cta: "Envoyer un message",
        href: "https://wa.me/237676025127",
      },
      {
        icon: "mail",
        tone: "graphite",
        title: "Email",
        description: "Idéal pour les justificatifs, captures et demandes détaillées.",
        value: "support@aureusprime.com",
        cta: "Envoyer un email",
        href: "mailto:support@aureusprime.com",
      },
      {
        icon: "account_balance_wallet",
        tone: "gold",
        title: "Wallet Auri",
        description: "Recharge, correction de solde ou remboursement en Auri.",
        value: "1 Auri = 1 XAF",
        cta: "Créer mon compte gratuitement",
        href: "/register",
      },
    ] satisfies readonly ContactChannel[],
  },
  en: {
    eyebrow: "Support",
    title: "Need help?",
    subtitle:
      "Order, access, top-up or KYC — prepare your account email for faster handling.",
    hoursTitle: "Availability",
    hoursText: "Priority support for paid orders, blocked access and manual assignments.",
    hours: ["Available 24/7 — faster replies during the day (8am-8pm)"],
    serviceTitle: "What support can handle",
    serviceText:
      "Aureus Prime revolves around the Auri wallet, access delivery and subscription tracking. Requests are faster when they include service, account email and context.",
    servicePoints: ["Paid order without access", "Slot reassignment", "Wallet top-up or refund", "Student KYC validation"],
    faqTitle: "Need a quick answer?",
    faqText: "The help center covers common cases: wallet, subscriptions, delivered access and KYC.",
    faqCta: "Open help center",
    channels: [
      {
        icon: "chat",
        tone: "green",
        title: "WhatsApp",
        description: "The fastest channel for delivery emergencies.",
        value: "+237 676 025 127",
        cta: "Send message",
        href: "https://wa.me/237676025127",
      },
      {
        icon: "mail",
        tone: "graphite",
        title: "Email",
        description: "Best for documents, screenshots and detailed requests.",
        value: "support@aureusprime.com",
        cta: "Send email",
        href: "mailto:support@aureusprime.com",
      },
      {
        icon: "account_balance_wallet",
        tone: "gold",
        title: "Auri wallet",
        description: "Top-up, balance correction or Auri refund.",
        value: "1 Auri = 1 XAF",
        cta: "Create my account for free",
        href: "/register",
      },
    ] satisfies readonly ContactChannel[],
  },
} as const;

function MaterialIcon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}

function getShell(locale: "fr" | "en") {
  return shellCopy[locale];
}

export function PublicShell({ children }: { children: React.ReactNode }) {
  const { locale } = useI18n();
  const copy = getShell(locale);
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navItems = [
    { href: "/", label: copy.navHome, active: pathname === "/" },
    { href: "/catalogue", label: copy.navOffers, active: pathname === "/catalogue" || pathname === "/offres" },
    { href: "/aide", label: copy.help, active: pathname === "/aide" },
    { href: "/contact", label: copy.contact, active: pathname === "/contact" },
  ];

  return (
    <main className="premium-page min-h-screen overflow-x-hidden selection:bg-primary-300 selection:text-[var(--premium-contrast)]">
      <div className="relative flex min-h-screen w-full flex-col">
        <header className="premium-header-surface sticky top-0 z-50 w-full border-b backdrop-blur-md">
          <div className={`mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3 lg:px-8 ${isMobileMenuOpen ? "flex-wrap" : "flex-nowrap"} md:flex-wrap`}>
            <Link
              href="/"
              className="flex h-9 shrink-0 items-center rounded-full border border-[var(--premium-card-border)] bg-[var(--premium-panel)] px-2.5 shadow-[var(--shadow-card)] sm:h-10 sm:px-3.5"
            >
              <Image src="/logo-aureusprime.svg" alt="Aureus Prime" width={170} height={20} className="logo-dark h-4 w-auto max-w-[112px] sm:h-5 sm:max-w-none" />
              <Image src="/logo-aureusprime-light.svg" alt="Aureus Prime" width={170} height={20} className="logo-light h-4 w-auto max-w-[112px] sm:h-5 sm:max-w-none" />
            </Link>
            <nav className="hidden items-center gap-1 rounded-full border border-[var(--premium-card-border)] bg-[var(--premium-panel)] p-1 shadow-[var(--shadow-card)] md:flex">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] transition-colors ${
                    item.active
                      ? "bg-[var(--premium-cta-bg)] text-[var(--premium-cta-text)]"
                      : "text-[var(--premium-text-muted)] hover:bg-primary-500/10 hover:text-[var(--premium-text)]"
                  }`}
                  href={item.href}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <LanguageToggle className="h-9 p-0.5 sm:h-11 sm:p-1 [&_button]:h-8 [&_button]:min-w-8 [&_button]:px-1.5 sm:[&_button]:h-9 sm:[&_button]:min-w-10 sm:[&_button]:px-2" />
              <ThemeToggle className="size-9 sm:size-11" />
              <Link href="/login" className="premium-primary-cta hidden h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-bold sm:flex">
                {copy.login}
                <MaterialIcon name="login" className="text-[17px]" />
              </Link>
              <button
                type="button"
                className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[var(--premium-card-border)] bg-[var(--premium-panel)] text-[var(--premium-text)] shadow-[var(--shadow-card)] transition-colors hover:bg-primary-500/10 sm:size-11 md:hidden"
                aria-label={
                  isMobileMenuOpen
                    ? locale === "fr" ? "Fermer le menu" : "Close menu"
                    : locale === "fr" ? "Ouvrir le menu" : "Open menu"
                }
                aria-expanded={isMobileMenuOpen}
                aria-controls="public-mobile-menu"
                onClick={() => setIsMobileMenuOpen((open) => !open)}
              >
                <MaterialIcon name={isMobileMenuOpen ? "close" : "menu"} className="text-[21px] sm:text-[22px]" />
              </button>
            </div>

            {isMobileMenuOpen ? (
              <nav
                id="public-mobile-menu"
                className="order-3 grid w-full gap-1 rounded-2xl border border-[var(--premium-card-border)] bg-[var(--premium-panel)] p-2 shadow-[var(--shadow-card)] md:hidden"
              >
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    className={`flex min-h-11 items-center rounded-xl px-4 text-sm font-bold uppercase tracking-[0.08em] transition-colors ${
                      item.active
                        ? "bg-[var(--premium-cta-bg)] text-[var(--premium-cta-text)]"
                        : "text-[var(--premium-text-muted)] hover:bg-primary-500/10 hover:text-[var(--premium-text)]"
                    }`}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  className="premium-primary-cta flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold sm:hidden"
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {copy.login}
                  <MaterialIcon name="login" className="text-[17px]" />
                </Link>
              </nav>
            ) : null}
          </div>
        </header>

        <div className="flex-1">{children}</div>

        <footer className="premium-section-surface border-t border-[var(--premium-card-border)] py-10">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
            <div>
              <Image src="/logo-aureusprime.svg" alt="Aureus Prime" width={170} height={20} className="logo-dark mb-4 h-5 w-auto" />
              <Image src="/logo-aureusprime-light.svg" alt="Aureus Prime" width={170} height={20} className="logo-light mb-4 h-5 w-auto" />
              <p className="max-w-sm text-sm leading-relaxed text-[var(--premium-text-muted)]">{copy.footerText}</p>
              <div className="mt-6">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[var(--premium-text-muted)]">
                  {copy.paymentMethodsTitle}
                </p>
                <PaymentMethodLogos moreLabel={copy.paymentMethodsMore} />
              </div>
            </div>
            <div>
              <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-[var(--premium-text)]">{copy.footerNavigation}</h2>
              <div className="grid gap-3 text-sm text-[var(--premium-text-muted)]">
                <Link href="/" className="hover:text-primary-500">{copy.home}</Link>
                <Link href="/offres" className="hover:text-primary-500">{copy.navOffers}</Link>
                <Link href="/blog" className="hover:text-primary-500">{copy.blog}</Link>
                <Link href="/a-propos" className="hover:text-primary-500">{copy.about}</Link>
              </div>
            </div>
            <div>
              <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-[var(--premium-text)]">{copy.footerSupport}</h2>
              <div className="grid gap-3 text-sm text-[var(--premium-text-muted)]">
                <Link href="/aide" className="hover:text-primary-500">{copy.help}</Link>
                <Link href="/conditions-utilisation" className="hover:text-primary-500">{copy.cgu}</Link>
                <Link href="/conditions-generales" className="hover:text-primary-500">{copy.terms}</Link>
                <Link href="/confidentialite" className="hover:text-primary-500">{copy.privacy}</Link>
                <Link href="/remboursement" className="hover:text-primary-500">{copy.refund}</Link>
                <Link href="/contact" className="hover:text-primary-500">{copy.contact}</Link>
              </div>
            </div>
            <div>
              <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-[var(--premium-text)]">{copy.footerContact}</h2>
              <Link href="/contact" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary-500 hover:text-primary-400">
                {copy.footerContactValue}
                <MaterialIcon name="arrow_forward" className="text-[16px]" />
              </Link>
            </div>
          </div>
          <div className="mx-auto mt-8 max-w-7xl px-4 text-xs text-[var(--premium-text-soft)] sm:px-6 lg:px-8">
            © {new Date().getFullYear()} Aureus Prime. {copy.rights}
          </div>
        </footer>
      </div>
    </main>
  );
}

export function PublicContentPage({ page }: { page: PublicPageId }) {
  const { locale } = useI18n();
  const copy = staticPages[locale][page];
  const ctaHref = page === "help" ? "/login" : "/register";

  return (
    <PublicShell>
      <section className="relative overflow-hidden py-16 sm:py-20">
        <div className="absolute left-1/2 top-[-10rem] -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-primary-500/4 blur-[100px]" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.24em] text-primary-500">{copy.eyebrow}</p>
              <h1 className="max-w-3xl text-4xl font-black tracking-tight text-[var(--premium-text)] sm:text-5xl">{copy.title}</h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--premium-text-muted)]">{copy.subtitle}</p>
            </div>
            <div className="grid gap-4">
              {copy.highlights.map((item) => (
                <div key={item.label} className="premium-card-surface flex items-center gap-4 rounded-2xl border p-5 shadow-[var(--shadow-card)]">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary-500/12 text-primary-500">
                    <MaterialIcon name={item.icon} className="text-2xl" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[var(--premium-text)]">{item.label}</p>
                    <p className="mt-1 text-sm text-[var(--premium-text-muted)]">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="premium-section-surface border-y border-[var(--premium-card-border)] py-14">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          {copy.sections.map((section) => (
            <article key={section.title} className="premium-card-surface rounded-2xl border p-6 shadow-[var(--shadow-card)]">
              <h2 className="text-xl font-bold text-[var(--premium-text)]">{section.title}</h2>
              <p className="mt-3 leading-relaxed text-[var(--premium-text-muted)]">{section.body}</p>
              <ul className="mt-5 grid gap-3">
                {section.points.map((point) => (
                  <li key={point} className="flex gap-3 text-sm font-medium text-[var(--premium-text-muted)]">
                    <MaterialIcon name="check_circle" className="mt-0.5 text-[18px] text-primary-500" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black text-[var(--premium-text)]">{copy.ctaTitle}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-[var(--premium-text-muted)]">{copy.ctaText}</p>
          <Link href={ctaHref} className="premium-primary-cta mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-bold">
            {copy.ctaLabel}
            <MaterialIcon name="arrow_forward" className="text-[18px]" />
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}

export function PublicContactPage() {
  const { locale } = useI18n();
  const copy = contactCopy[locale];

  const toneClassName = {
    gold: "bg-primary-500/12 text-primary-500 border-primary-400/25",
    green: "bg-[var(--trust-green-soft)] text-[var(--trust-green)] border-[rgba(15,118,110,0.22)]",
    graphite: "bg-[var(--premium-panel)] text-[var(--premium-text)] border-[var(--premium-card-border)]",
  } satisfies Record<ContactChannel["tone"], string>;

  return (
    <PublicShell>
      <section className="relative overflow-hidden py-16 sm:py-20">
        <div className="absolute left-1/2 top-[-10rem] -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-primary-500/4 blur-[100px]" />
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.24em] text-primary-500">{copy.eyebrow}</p>
          <h1 className="mx-auto max-w-3xl text-4xl font-black tracking-tight text-[var(--premium-text)] sm:text-5xl">
            {copy.title}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-[var(--premium-text-muted)]">
            {copy.subtitle}
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {copy.channels.map((channel) => (
              <article
                key={channel.title}
                className={`premium-card-surface rounded-3xl border p-6 text-left shadow-[var(--shadow-card)] ${
                  channel.tone === "green" ? "border-[rgba(15,118,110,0.26)]" : ""
                }`}
              >
                <div className={`mb-5 inline-flex size-12 items-center justify-center rounded-2xl border ${toneClassName[channel.tone]}`}>
                  <MaterialIcon name={channel.icon} className="text-[24px]" />
                </div>
                <h2 className="text-xl font-black text-[var(--premium-text)]">{channel.title}</h2>
                <p className="mt-2 min-h-12 text-sm leading-relaxed text-[var(--premium-text-muted)]">{channel.description}</p>
                <p className="mt-4 text-sm font-black text-[var(--premium-text)]">{channel.value}</p>
                <Link
                  href={channel.href}
                  className={`mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-bold ${
                    channel.tone === "graphite" ? "premium-secondary-cta" : "premium-primary-cta"
                  }`}
                  target={channel.href.startsWith("http") ? "_blank" : undefined}
                  rel={channel.href.startsWith("http") ? "noreferrer" : undefined}
                >
                  {channel.cta}
                  <MaterialIcon name={channel.tone === "green" ? "chat" : channel.tone === "gold" ? "arrow_forward" : "mail"} className="text-[17px]" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="premium-section-surface border-y border-[var(--premium-card-border)] py-14">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <article className="premium-card-surface rounded-3xl border p-6 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-primary-500/12 text-primary-500">
                <MaterialIcon name="schedule" className="text-[22px]" />
              </div>
              <h2 className="text-xl font-black text-[var(--premium-text)]">{copy.hoursTitle}</h2>
            </div>
            <p className="mt-4 leading-relaxed text-[var(--premium-text-muted)]">{copy.hoursText}</p>
            <div className="mt-6 grid gap-3">
              {copy.hours.map((item) => (
                <div key={item} className="flex items-center justify-between rounded-2xl border border-[var(--premium-card-border)] bg-[var(--premium-panel)] px-4 py-3 text-sm font-bold text-[var(--premium-text)]">
                  <span>{item}</span>
                  <MaterialIcon name="check_circle" className="text-[18px] text-[var(--trust-green)]" />
                </div>
              ))}
            </div>
          </article>

          <article className="premium-card-surface rounded-3xl border p-6 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-[var(--trust-green-soft)] text-[var(--trust-green)]">
                <MaterialIcon name="support_agent" className="text-[22px]" />
              </div>
              <h2 className="text-xl font-black text-[var(--premium-text)]">{copy.serviceTitle}</h2>
            </div>
            <p className="mt-4 leading-relaxed text-[var(--premium-text-muted)]">{copy.serviceText}</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {copy.servicePoints.map((point) => (
                <li key={point} className="flex items-center gap-2 text-sm font-bold text-[var(--premium-text-muted)]">
                  <MaterialIcon name="check_circle" className="text-[18px] text-primary-500" />
                  {point}
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="premium-card-surface rounded-3xl border p-8 shadow-[var(--shadow-card)]">
            <h2 className="text-2xl font-black text-[var(--premium-text)]">{copy.faqTitle}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-[var(--premium-text-muted)]">{copy.faqText}</p>
            <Link href="/aide" className="premium-secondary-cta mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold">
              {copy.faqCta}
              <MaterialIcon name="arrow_forward" className="text-[17px]" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}

export function PublicOffersPage({
  initialServices = [],
  initialError = false,
}: {
  initialServices?: CatalogProduct[];
  initialError?: boolean;
} = {}) {
  const { locale } = useI18n();
  const copy = offersCopy[locale];
  const [services, setServices] = useState<CatalogProduct[]>(initialServices);
  const [isLoading, setIsLoading] = useState(initialServices.length === 0 && !initialError);
  const [error, setError] = useState(initialError ? copy.unavailable : "");
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const categoryScrollRefs = useRef<Record<string, HTMLDivElement | null>>({});

  function scrollCategory(category: string, direction: "previous" | "next") {
    const container = categoryScrollRefs.current[category];

    if (!container) {
      return;
    }

    const cardWidth = container.querySelector("a")?.getBoundingClientRect().width ?? 320;
    container.scrollBy({
      left: direction === "next" ? cardWidth + 20 : -(cardWidth + 20),
      behavior: "smooth",
    });
  }

  useEffect(() => {
    if (initialServices.length > 0) {
      return;
    }

    let isActive = true;

    fetchCatalogProducts(60)
      .then((catalogServices) => {
        if (!isActive) return;
        setServices(catalogServices);
        setError("");
      })
      .catch((err) => {
        console.error("Failed to load public offers:", err);
        if (isActive) setError(copy.unavailable);
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copy.unavailable]);

  const categories = useMemo(
    () => Array.from(new Set(services.map((service) => service.category))).sort((a, b) => a.localeCompare(b)),
    [services],
  );

  const filteredServices = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return services.filter((service) => {
      const matchesCategory = selectedCategory === "all" || service.category === selectedCategory;
      const searchable = `${service.title} ${service.category} ${service.shortDescription}`.toLowerCase();
      return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [query, selectedCategory, services]);

  const groupedServices = useMemo(
    () =>
      filteredServices.reduce<Record<string, CatalogProduct[]>>((acc, service) => {
        if (!acc[service.category]) acc[service.category] = [];
        acc[service.category].push(service);
        return acc;
      }, {}),
    [filteredServices],
  );

  const resultLabel = copy.result
    .replace("{count}", String(filteredServices.length))
    .replace("{plural}", locale === "fr" ? (filteredServices.length > 1 ? "s" : "") : filteredServices.length === 1 ? "" : "s");

  return (
    <PublicShell>
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.24em] text-primary-500">{copy.eyebrow}</p>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h1 className="text-4xl font-black tracking-tight text-[var(--premium-text)] sm:text-5xl">{copy.title}</h1>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--premium-text-muted)]">{copy.subtitle}</p>
            </div>
            <Link href="/register" className="premium-primary-cta inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-bold">
              {copy.start}
              <MaterialIcon name="arrow_forward" className="text-[18px]" />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 rounded-3xl border border-[var(--premium-card-border)] bg-[var(--premium-panel)] p-4 shadow-[var(--shadow-card)] lg:grid-cols-[1fr_auto_auto] lg:items-center">
            <label className="flex h-12 items-center gap-3 rounded-2xl border border-[var(--premium-card-border)] bg-[var(--premium-card-deep)] px-4">
              <MaterialIcon name="search" className="text-[20px] text-[var(--premium-text-soft)]" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={copy.search}
                className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-[var(--premium-text)] outline-none placeholder:text-[var(--premium-text-soft)]"
                type="search"
              />
            </label>
            <select
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="h-12 rounded-2xl border border-[var(--premium-card-border)] bg-[var(--premium-card-deep)] px-4 text-sm font-bold text-[var(--premium-text)] outline-none"
            >
              <option value="all">{copy.allCategories}</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-primary-400/25 bg-primary-500/10 px-4 py-3 text-sm font-bold text-[var(--premium-text)]">
              <span>{resultLabel}</span>
              <span className="text-primary-500">{copy.auriRate}</span>
            </div>
          </div>
          <p className="mt-3 text-sm text-[var(--premium-text-muted)]">{copy.walletHint}</p>
        </div>
      </section>

      <section className="premium-section-surface border-y border-[var(--premium-card-border)] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="flex gap-5 overflow-x-auto pb-3 no-scrollbar snap-x snap-mandatory">
              {[0, 1, 2, 3, 4, 5].map((item) => (
                <div key={item} className="premium-card-surface w-[280px] shrink-0 snap-start rounded-2xl border p-5 sm:w-[320px] lg:w-[340px]">
                  <div className="aspect-video rounded-2xl bg-[var(--premium-progress-bg)]" />
                  <div className="mt-5 h-4 w-24 rounded bg-[var(--premium-progress-bg)]" />
                  <div className="mt-3 h-6 w-40 rounded bg-[var(--premium-progress-bg)]" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="premium-card-surface rounded-2xl border p-8 text-center">
              <MaterialIcon name="cloud_off" className="text-4xl text-primary-500" />
              <p className="mt-4 font-bold text-[var(--premium-text)]">{error}</p>
              <button type="button" onClick={() => window.location.reload()} className="premium-primary-cta mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold">
                {copy.retry}
                <MaterialIcon name="refresh" className="text-[17px]" />
              </button>
            </div>
          ) : services.length === 0 ? (
            <div className="premium-card-surface rounded-2xl border p-8 text-center text-[var(--premium-text-muted)]">{copy.empty}</div>
          ) : filteredServices.length === 0 ? (
            <div className="premium-card-surface rounded-2xl border p-8 text-center">
              <MaterialIcon name="search_off" className="text-4xl text-primary-500" />
              <p className="mt-4 font-bold text-[var(--premium-text)]">{copy.noResult}</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory("all");
                }}
                className="premium-secondary-cta mt-5 rounded-full px-5 py-2 text-sm font-bold"
              >
                {copy.reset}
              </button>
            </div>
          ) : (
            <div className="grid min-w-0 gap-12 overflow-hidden">
              {Object.entries(groupedServices).map(([category, categoryServices]) => (
                <div key={category} className="min-w-0 overflow-hidden">
                  <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-[var(--premium-text)]">{category}</h2>
                      <p className="mt-1 text-sm font-semibold text-[var(--premium-text-muted)]">
                        {copy.result
                          .replace("{count}", String(categoryServices.length))
                          .replace(
                            "{plural}",
                            locale === "fr"
                              ? categoryServices.length > 1
                                ? "s"
                                : ""
                              : categoryServices.length === 1
                                ? ""
                                : "s",
                        )}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {selectedCategory === "all" ? (
                        <button
                          type="button"
                          onClick={() => setSelectedCategory(category)}
                          className="premium-secondary-cta inline-flex h-10 items-center justify-center rounded-full px-4 text-xs font-black"
                        >
                          {locale === "fr" ? "Voir tout" : "See all"}
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <div className="relative w-full min-w-0 max-w-full overflow-hidden">
                    <button
                      type="button"
                      onClick={() => scrollCategory(category, "previous")}
                      aria-label={`${copy.previous} - ${category}`}
                      className="absolute left-2 top-1/2 z-20 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--premium-card-border)] bg-[var(--premium-card-deep)] text-[var(--premium-text)] shadow-[0_18px_45px_rgba(31,41,55,0.2)] transition-transform hover:scale-105"
                    >
                      <MaterialIcon name="chevron_left" className="text-[26px]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollCategory(category, "next")}
                      aria-label={`${copy.next} - ${category}`}
                      className="absolute right-2 top-1/2 z-20 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-primary-500 text-[var(--premium-contrast)] shadow-[0_18px_45px_rgba(31,41,55,0.18)] transition-transform hover:scale-105"
                    >
                      <MaterialIcon name="chevron_right" className="text-[26px]" />
                    </button>
                    <div
                      ref={(node) => {
                        categoryScrollRefs.current[category] = node;
                      }}
                      className="flex w-full max-w-full gap-5 overflow-x-auto pb-3 no-scrollbar snap-x snap-mandatory scroll-smooth scroll-px-0"
                    >
                      {categoryServices.map((service) => (
                        <Link
                          key={service.slug}
                          href={`/catalogue/${service.slug}`}
                          className={`group premium-card-surface w-[280px] shrink-0 snap-start overflow-hidden rounded-2xl border shadow-[var(--shadow-card)] sm:w-[320px] lg:w-[340px] ${
                            isWaveIllustration(service)
                              ? "hover:border-primary-400/45"
                              : "transition-all hover:-translate-y-1 hover:border-primary-400/45"
                          }`}
                        >
                          <div className="relative aspect-video overflow-hidden bg-[var(--premium-panel)]">
                            <ServiceIllustration
                              service={service}
                              className={isWaveIllustration(service) ? "" : "transition-transform duration-500 group-hover:scale-[1.03]"}
                            />
                            <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold text-[#F7F8F8] ${service.badgeClassName}`}>
                              {service.badgeLabel}
                            </span>
                          </div>
                          <div className="p-5">
                            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--premium-text-soft)]">{service.category}</p>
                            <h3 className="mt-2 text-lg font-black text-[var(--premium-text)]">{service.title}</h3>
                            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--premium-text-muted)]">{service.shortDescription}</p>
                            <div className="mt-5 flex items-end justify-between gap-4">
                              <div>
                                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--premium-text-soft)]">{service.blackFridayOption ? service.priceHint : copy.from}</p>
                                {service.blackFridayOption && (
                                  <p className="mt-1 text-xs text-[var(--premium-text-muted)]">{service.priceContextLabel}</p>
                                )}
                                <p className="text-xl font-black text-primary-500">{service.currentPriceFormatted}</p>
                              </div>
                              {service.optionCount > 1 ? (
                                <span className="rounded-full bg-primary-500/10 px-2.5 py-1 text-[11px] font-bold text-primary-500">
                                  {copy.plans
                                    .replace("{count}", String(service.optionCount))
                                    .replace("{plural}", locale === "fr" ? (service.optionCount > 1 ? "s" : "") : service.optionCount === 1 ? "" : "s")}
                                </span>
                              ) : null}
                              <span className="flex size-10 items-center justify-center rounded-full bg-primary-500 text-[var(--premium-contrast)]">
                                <MaterialIcon name="arrow_forward" />
                              </span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicShell>
  );
}

export function PublicBlogPage() {
  const { locale } = useI18n();
  const copy = blogCopy[locale];

  return (
    <PublicShell>
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.24em] text-primary-500">{copy.eyebrow}</p>
          <h1 className="max-w-3xl text-4xl font-black tracking-tight text-[var(--premium-text)] sm:text-5xl">{copy.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--premium-text-muted)]">{copy.subtitle}</p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {copy.articles.map((article) => (
              <article key={article.title} className="premium-card-surface rounded-2xl border p-6 shadow-[var(--shadow-card)]">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-primary-500/12 text-primary-500">
                  <MaterialIcon name={article.icon} className="text-2xl" />
                </div>
                <h2 className="mt-5 text-xl font-black text-[var(--premium-text)]">{article.title}</h2>
                <p className="mt-3 leading-relaxed text-[var(--premium-text-muted)]">{article.description}</p>
                <Link href="/aide" className="mt-6 inline-flex items-center text-sm font-bold text-primary-500 hover:text-primary-400">
                  {copy.read}
                  <MaterialIcon name="arrow_forward" className="ml-1 text-sm" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}

const serviceDetailCopy = {
  fr: {
    back: "Retour au catalogue",
    formulasTitle: "Formules disponibles",
    from: "À partir de",
    descriptionTitle: "À propos de ce service",
    walletFlow: "Le paiement se fait depuis le wallet Auri (1 Auri = 1 XAF), rechargeable par Mobile Money.",
    cta: "Créer un compte pour commander",
    secureTitle: "Paiement sécurisé",
    secureText: "Livraison suivie et support disponible après commande.",
    plansLabel: (count: number) => `${count} formule${count > 1 ? "s" : ""}`,
  },
  en: {
    back: "Back to catalog",
    formulasTitle: "Available plans",
    from: "Starting at",
    descriptionTitle: "About this service",
    walletFlow: "Payment is made from the Auri wallet (1 Auri = 1 XAF), rechargeable via Mobile Money.",
    cta: "Create an account to order",
    secureTitle: "Secure checkout",
    secureText: "Tracked delivery and support available after your order.",
    plansLabel: (count: number) => `${count} plan${count > 1 ? "s" : ""}`,
  },
} as const;

export function PublicServicePage({ service }: { service: CatalogProduct }) {
  const { locale } = useI18n();
  const copy = serviceDetailCopy[locale];
  const [expandedConstraints, setExpandedConstraints] = useState<Set<string>>(new Set());

  const toggleConstraintExpanded = (code: string) => {
    setExpandedConstraints((current) => {
      const next = new Set(current);
      if (next.has(code)) {
        next.delete(code);
      } else {
        next.add(code);
      }
      return next;
    });
  };

  return (
    <PublicShell>
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link href="/catalogue" className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--premium-text-muted)] hover:text-primary-500">
            <MaterialIcon name="arrow_back" className="text-[16px]" />
            {copy.back}
          </Link>

          <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-start">
            <div>
              <div className="relative aspect-video overflow-hidden rounded-3xl border border-[var(--premium-card-border)] bg-[var(--premium-panel)]">
                <ServiceIllustration service={service} variant="hero" />
                <span className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-sm font-bold text-[#F7F8F8] ${service.badgeClassName}`}>
                  {service.badgeLabel}
                </span>
              </div>

              <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--premium-text-soft)]">{service.category}</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-[var(--premium-text)] sm:text-4xl">{service.title}</h1>

              <div className="mt-6 flex items-baseline justify-end gap-3 border-b border-[var(--premium-card-border)] pb-6">
                <div className="ml-auto text-right">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--premium-text-soft)]">{service.blackFridayOption ? service.priceHint : copy.from}</p>
                  {service.blackFridayOption && (
                    <p className="mt-1 text-xs text-[var(--premium-text-muted)]">{service.priceContextLabel}</p>
                  )}
                  <p className="text-3xl font-black text-primary-500">{service.currentPriceFormatted}</p>
                  {service.originalPriceFormatted ? (
                    <span className="mt-1 block text-sm font-bold text-red-500 line-through">{service.originalPriceFormatted}</span>
                  ) : null}
                </div>
              </div>

              <h2 className="mt-8 text-lg font-black text-[var(--premium-text)]">{copy.descriptionTitle}</h2>
              <p className="mt-3 leading-relaxed text-[var(--premium-text-muted)]">{service.description || service.shortDescription}</p>
              <p className="mt-4 text-sm leading-relaxed text-[var(--premium-text-soft)]">{copy.walletFlow}</p>
            </div>

            <div className="premium-card-surface rounded-3xl border p-6 shadow-[var(--shadow-card)] lg:sticky lg:top-24">
              {service.options.length > 0 ? (
                <>
                  <h2 className="text-sm font-black uppercase tracking-[0.18em] text-[var(--premium-text-soft)]">
                    {copy.formulasTitle} · {copy.plansLabel(service.options.length)}
                  </h2>
                  <div className="mt-4 flex flex-col gap-5">
                    {groupCatalogOptionsByBadge(service.options).map((group) => (
                      <div key={group.key} className="flex flex-col gap-2">
                        {group.badgeLabel && (
                          <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-500/12 px-2.5 py-1 text-[11px] font-bold text-primary-500">
                            <MaterialIcon name={resolveOwnershipBadgeIcon(group.deliveryType)} className="text-[13px]" />
                            {group.badgeLabel}
                          </div>
                        )}
                        <ul className="flex flex-col gap-3">
                          {group.options.map((option: CatalogOption) => (
                            <li
                              key={option.id}
                              className="flex flex-col gap-3 rounded-2xl border border-[var(--premium-card-border)] bg-[var(--premium-card-deep)] px-4 py-3"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex min-w-0 flex-col">
                                  <span className="truncate font-bold text-[var(--premium-text)]">{option.name}</span>
                                  <span className="text-xs text-[var(--premium-text-soft)]">{option.billingSummary}</span>
                                  <BlackFridayFormulaBadge endsAt={option.blackFridayDiscountEndsAt} />
                                </div>
                                <span className="shrink-0 font-black text-[var(--premium-text)]">{option.priceFormatted}</span>
                              </div>
                              {option.constraints.length > 0 && (
                                <ul className="flex flex-col gap-1.5 border-t border-[var(--premium-card-border)] pt-3">
                                  {option.constraints.map((constraint) => {
                                    const hasShortLabel = Boolean(constraint.short_label);
                                    const isExpanded = expandedConstraints.has(constraint.code);

                                    return (
                                    <li key={constraint.code} className="flex items-start gap-2">
                                      <MaterialIcon
                                        name={constraint.severity === "to_accept" ? "gavel" : constraint.severity === "blocking" ? "block" : "info"}
                                        className={`mt-0.5 shrink-0 text-[13px] ${
                                          constraint.severity === "to_accept"
                                            ? "text-amber-500"
                                            : constraint.severity === "blocking"
                                              ? "text-red-500"
                                              : "text-[var(--premium-text-soft)]"
                                        }`}
                                      />
                                      <div className="flex flex-col">
                                        {hasShortLabel ? (
                                          <button
                                            type="button"
                                            onClick={() => toggleConstraintExpanded(constraint.code)}
                                            className="flex items-center gap-1 text-left text-xs leading-relaxed text-[var(--premium-text-muted)] underline decoration-dotted underline-offset-2 hover:text-[var(--premium-text)]"
                                          >
                                            {constraint.short_label}
                                            <MaterialIcon name={isExpanded ? "expand_less" : "expand_more"} className="text-[14px] text-[var(--premium-text-soft)]" />
                                          </button>
                                        ) : (
                                          <span className="text-xs leading-relaxed text-[var(--premium-text-muted)]">{constraint.label}</span>
                                        )}
                                        {hasShortLabel && isExpanded && (
                                          <span className="mt-1 text-[11px] leading-relaxed text-[var(--premium-text-soft)]">{constraint.label}</span>
                                        )}
                                      </div>
                                    </li>
                                    );
                                  })}
                                </ul>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}

              <Link
                href="/register"
                className="premium-primary-cta mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-bold"
              >
                {copy.cta}
                <MaterialIcon name="arrow_forward" className="text-[18px]" />
              </Link>

              <div className="mt-5 flex items-start gap-3 rounded-2xl bg-[var(--trust-green-soft)] p-4 text-[var(--trust-green)]">
                <MaterialIcon name="verified" className="mt-0.5 text-[20px]" />
                <div>
                  <p className="text-sm font-bold">{copy.secureTitle}</p>
                  <p className="mt-1 text-xs leading-relaxed opacity-90">{copy.secureText}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
