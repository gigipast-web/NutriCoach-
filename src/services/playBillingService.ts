export const PLAY_BILLING_METHOD = 'https://play.google.com/billing';
export const PLAY_PACKAGE_NAME = 'com.nutricoach.nutrition.coach';

export type PlayPlanCycle = 'monthly' | 'yearly';

export interface DigitalGoodsPrice {
  currency: string;
  value: string;
}

export interface DigitalGoodsItemDetails {
  itemId: string;
  title?: string;
  description?: string;
  price?: DigitalGoodsPrice;
  type?: 'subs' | 'inapp';
  subscriptionPeriod?: string;
  freeTrialPeriod?: string;
  introductoryPrice?: DigitalGoodsPrice;
  introductoryPricePeriod?: string;
}

export interface DigitalGoodsPurchaseDetails {
  itemId: string;
  purchaseToken: string;
}

export interface DigitalGoodsService {
  getDetails(itemIds: string[]): Promise<DigitalGoodsItemDetails[]>;
  listPurchases(): Promise<DigitalGoodsPurchaseDetails[]>;
  listPurchaseHistory?: () => Promise<DigitalGoodsPurchaseDetails[]>;
  consume?: (purchaseToken: string) => Promise<void>;
}

interface RelatedInstalledApp {
  id?: string;
  platform?: string;
  url?: string;
  version?: string;
}

declare global {
  interface Window {
    getDigitalGoodsService?: (serviceProvider: string) => Promise<DigitalGoodsService | null>;
  }
  interface Navigator {
    getInstalledRelatedApps?: () => Promise<RelatedInstalledApp[]>;
  }
}

export interface PlayBillingEnvironment {
  available: boolean;
  isAndroidTwa: boolean;
  unavailableReason?: 'not_twa' | 'no_api' | 'service_unavailable';
  skus: {
    monthly: string;
    yearly: string;
  };
  details: Partial<Record<PlayPlanCycle, DigitalGoodsItemDetails>>;
  formattedPrices: Partial<Record<PlayPlanCycle, string>>;
}

export interface PlayVerifyResult {
  configured?: boolean;
  verified: boolean;
  isPremium: boolean;
  provider: 'google_play';
  sku?: string;
  subscriptionState?: string;
  expiryTime?: string;
  autoRenewing?: boolean;
  acknowledged?: boolean;
  message?: string;
  error?: string;
}

let cachedSkus: { monthly: string; yearly: string } | null = null;

export function getDefaultPlaySkus(): { monthly: string; yearly: string } {
  const envMonthly = (import.meta.env?.VITE_PLAY_PRODUCT_MONTHLY || '').trim();
  const envYearly = (import.meta.env?.VITE_PLAY_PRODUCT_YEARLY || '').trim();
  return {
    monthly: envMonthly || 'nutricoach_premium_monthly',
    yearly: envYearly || 'nutricoach_premium_yearly',
  };
}

export async function resolvePlaySkus(): Promise<{ monthly: string; yearly: string }> {
  if (cachedSkus) return cachedSkus;
  const defaults = getDefaultPlaySkus();
  try {
    const res = await fetch('/api/play-billing/config');
    if (res.ok) {
      const data = await res.json();
      if (data?.skus?.monthly && data?.skus?.yearly) {
        cachedSkus = {
          monthly: String(data.skus.monthly),
          yearly: String(data.skus.yearly),
        };
        return cachedSkus;
      }
    }
  } catch {
    // Use client defaults if config endpoint is temporarily unreachable
  }
  cachedSkus = defaults;
  return defaults;
}

const TWA_SESSION_KEY = 'nutricoach_android_twa';

function captureAndroidTwaReferrer(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const fromAndroidReferrer = document.referrer.startsWith('android-app://');
  const hasDigitalGoodsApi = typeof window.getDigitalGoodsService === 'function';
  if (fromAndroidReferrer || hasDigitalGoodsApi) {
    try {
      window.sessionStorage?.setItem(TWA_SESSION_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
    return true;
  }
  try {
    return window.sessionStorage?.getItem(TWA_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

// Capture android-app:// referrer immediately on boot before client-side navigations or reloads
captureAndroidTwaReferrer();

export function isAndroidTwaEnvironment(): boolean {
  return captureAndroidTwaReferrer();
}

function isAndroidStandaloneDisplay(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const isAndroid = /Android/i.test(navigator.userAgent || '');
  if (!isAndroid || typeof window.matchMedia !== 'function') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches
  );
}

async function isPlayStoreAppContext(): Promise<boolean> {
  if (captureAndroidTwaReferrer()) return true;
  if (!isAndroidStandaloneDisplay()) return false;
  if (typeof navigator !== 'undefined' && typeof navigator.getInstalledRelatedApps === 'function') {
    try {
      const related = await navigator.getInstalledRelatedApps();
      if (
        Array.isArray(related) &&
        related.some(
          (app) => app?.id === PLAY_PACKAGE_NAME || app?.platform === 'play'
        )
      ) {
        try {
          window.sessionStorage?.setItem(TWA_SESSION_KEY, '1');
        } catch {
          // Ignore storage restrictions
        }
        return true;
      }
    } catch {
      // Ignore unsupported related apps check
    }
  }
  return false;
}

export async function getPlayBillingService(): Promise<DigitalGoodsService | null> {
  if (typeof window === 'undefined' || typeof window.getDigitalGoodsService !== 'function') {
    return null;
  }
  try {
    const service = await window.getDigitalGoodsService(PLAY_BILLING_METHOD);
    return service || null;
  } catch {
    return null;
  }
}

export function formatPlayPrice(price?: DigitalGoodsPrice, locale = 'fr-FR'): string | undefined {
  if (!price || !price.value || !price.currency) return undefined;
  const numeric = Number(price.value);
  if (!Number.isFinite(numeric)) return undefined;
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: price.currency,
    }).format(numeric);
  } catch {
    return `${price.value} ${price.currency}`;
  }
}

export async function detectPlayBillingEnvironment(locale = 'fr-FR'): Promise<PlayBillingEnvironment> {
  const skus = await resolvePlaySkus();
  const isAndroidTwa = await isPlayStoreAppContext();
  const service = await getPlayBillingService();

  if (!service) {
    const unavailableReason = !isAndroidTwa
      ? 'not_twa'
      : typeof window.getDigitalGoodsService !== 'function'
      ? 'no_api'
      : 'service_unavailable';
    return {
      available: false,
      isAndroidTwa,
      unavailableReason,
      skus,
      details: {},
      formattedPrices: {},
    };
  }

  const details: Partial<Record<PlayPlanCycle, DigitalGoodsItemDetails>> = {};
  const formattedPrices: Partial<Record<PlayPlanCycle, string>> = {};

  try {
    const items = await service.getDetails([skus.monthly, skus.yearly]);
    for (const item of items) {
      if (item.itemId === skus.monthly) {
        details.monthly = item;
        const formatted = formatPlayPrice(item.price, locale);
        if (formatted) formattedPrices.monthly = formatted;
      } else if (item.itemId === skus.yearly) {
        details.yearly = item;
        const formatted = formatPlayPrice(item.price, locale);
        if (formatted) formattedPrices.yearly = formatted;
      }
    }
  } catch (err) {
    console.warn('[PlayBilling] getDetails skipped/unavailable:', err);
  }

  return {
    available: true,
    isAndroidTwa: true,
    skus,
    details,
    formattedPrices,
  };
}

function extractPurchaseToken(responseDetails: unknown): string {
  if (!responseDetails) return '';
  if (typeof responseDetails === 'string') {
    try {
      const parsed = JSON.parse(responseDetails);
      return typeof parsed?.purchaseToken === 'string' ? parsed.purchaseToken.trim() : '';
    } catch {
      return '';
    }
  }
  if (typeof responseDetails === 'object' && 'purchaseToken' in responseDetails) {
    const token = (responseDetails as { purchaseToken?: unknown }).purchaseToken;
    return typeof token === 'string' ? token.trim() : '';
  }
  return '';
}

export async function verifyPlayPurchaseOnServer(params: {
  purchaseToken: string;
  sku?: string;
  userEmail?: string;
}): Promise<PlayVerifyResult> {
  const res = await fetch('/api/play-billing/verify-purchase', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      purchaseToken: params.purchaseToken,
      sku: params.sku,
      userEmail: params.userEmail || '',
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      verified: false,
      isPremium: false,
      provider: 'google_play',
      error: data?.error || data?.message || 'Google Play verification failed',
    };
  }
  return data as PlayVerifyResult;
}

export async function purchaseWithPlayBilling(params: {
  plan: PlayPlanCycle;
  userEmail?: string;
}): Promise<{ status: 'success' | 'cancelled' | 'unavailable' | 'unverified'; verifyResult?: PlayVerifyResult; errorMessage?: string }> {
  const isAndroidTwa = await isPlayStoreAppContext();
  const service = await getPlayBillingService();
  if (typeof window === 'undefined' || typeof window.PaymentRequest !== 'function') {
    return { status: 'unavailable' };
  }
  if (!service && !isAndroidTwa) {
    return { status: 'unavailable' };
  }

  const skus = await resolvePlaySkus();
  const sku = params.plan === 'yearly' ? skus.yearly : skus.monthly;

  let itemDetails: DigitalGoodsItemDetails | undefined;
  if (service) {
    try {
      const found = await service.getDetails([sku]);
      itemDetails = found?.[0];
    } catch {
      // Allow PaymentRequest even if details metadata call returned empty
    }
  }

  const methodData: PaymentMethodData[] = [
    {
      supportedMethods: PLAY_BILLING_METHOD,
      data: { sku },
    },
  ];

  const details: PaymentDetailsInit = {
    total: {
      label:
        itemDetails?.title ||
        (params.plan === 'yearly'
          ? 'NutriCoach Premium Annuel'
          : 'NutriCoach Premium Mensuel'),
      amount: {
        currency: itemDetails?.price?.currency || 'EUR',
        value: itemDetails?.price?.value || (params.plan === 'yearly' ? '39.99' : '4.99'),
      },
    },
  };

  let paymentResponse: PaymentResponse | null = null;
  try {
    const request = new PaymentRequest(methodData, details);
    if (!service && typeof request.canMakePayment === 'function') {
      const canPay = await request.canMakePayment().catch(() => false);
      if (!canPay) {
        return { status: 'unavailable' };
      }
    }
    paymentResponse = await request.show();
    const purchaseToken = extractPurchaseToken(paymentResponse.details);

    if (!purchaseToken) {
      await paymentResponse.complete('fail');
      return {
        status: 'unverified',
        errorMessage: 'Jeton d’achat Google Play manquant.',
      };
    }

    const verifyResult = await verifyPlayPurchaseOnServer({
      purchaseToken,
      sku,
      userEmail: params.userEmail,
    });

    if (verifyResult.verified && verifyResult.isPremium) {
      await paymentResponse.complete('success');
      return { status: 'success', verifyResult };
    }

    await paymentResponse.complete('fail');
    return {
      status: 'unverified',
      verifyResult,
      errorMessage: verifyResult.message || verifyResult.error,
    };
  } catch (err: any) {
    if (paymentResponse) {
      try {
        await paymentResponse.complete('fail');
      } catch {
        // Ignore already-completed response
      }
    }
    if (err?.name === 'AbortError') {
      return { status: 'cancelled' };
    }
    if (err?.name === 'NotSupportedError' || (!service && err?.name === 'InvalidAccessError')) {
      return { status: 'unavailable' };
    }
    return {
      status: 'unverified',
      errorMessage: err?.message || 'Google Play Billing error',
    };
  }
}

export async function restorePlayBillingPurchases(userEmail?: string): Promise<{
  found: boolean;
  isPremium: boolean;
  sku?: string;
  verifyResult?: PlayVerifyResult;
}> {
  const service = await getPlayBillingService();
  if (!service) {
    return { found: false, isPremium: false };
  }

  const skus = await resolvePlaySkus();
  try {
    const purchases = await service.listPurchases();
    if (!Array.isArray(purchases) || purchases.length === 0) {
      return { found: false, isPremium: false };
    }

    const preferredPurchase =
      purchases.find((p) => p.itemId === skus.yearly || p.itemId === skus.monthly) ||
      purchases[0];

    if (!preferredPurchase?.purchaseToken) {
      return { found: false, isPremium: false };
    }

    const verifyResult = await verifyPlayPurchaseOnServer({
      purchaseToken: preferredPurchase.purchaseToken,
      sku: preferredPurchase.itemId,
      userEmail,
    });

    return {
      found: true,
      isPremium: Boolean(verifyResult.verified && verifyResult.isPremium),
      sku: verifyResult.sku || preferredPurchase.itemId,
      verifyResult,
    };
  } catch (err) {
    console.warn('[PlayBilling] listPurchases failed:', err);
    return { found: false, isPremium: false };
  }
}

export function getPlaySubscriptionManageUrl(sku?: string): string {
  const base = 'https://play.google.com/store/account/subscriptions';
  const params = new URLSearchParams({ package: PLAY_PACKAGE_NAME });
  if (sku) {
    params.set('sku', sku);
  }
  return `${base}?${params.toString()}`;
}
