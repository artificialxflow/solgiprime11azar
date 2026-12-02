import type {
  GoldCategory,
  KycStatus,
  OrderStatus,
  PricingTier,
  Product,
  SettlementStatus,
  StockStatus,
  UserRole,
  WageRule,
} from '@/src/types/solgi';

export const MESGHAL_TO_18K_DIVISOR = 4.3318;

export function mazannehTo18kGram(mazannehMesghal: number): number {
  return Math.round(mazannehMesghal / MESGHAL_TO_18K_DIVISOR);
}

export function gram18kToMazanneh(gram18k: number): number {
  return Math.round(gram18k * MESGHAL_TO_18K_DIVISOR);
}

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function formatToman(amount: number, showUnit = true): string {
  const abs = Math.round(Math.abs(amount));
  const sign = amount < 0 ? '−' : '';
  const formatted = abs.toLocaleString('en-US');
  return showUnit
    ? `${sign}${toPersianDigits(formatted)} تومان`
    : `${sign}${toPersianDigits(formatted)}`;
}

export function formatGrams(grams: number, decimals = 2, showUnit = true): string {
  const abs = Math.abs(grams);
  const sign = grams < 0 ? '−' : '';
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return showUnit
    ? `${sign}${toPersianDigits(formatted)} گرم`
    : `${sign}${toPersianDigits(formatted)}`;
}

export function formatPercent(value: number, decimals = 1): string {
  const formatted = value.toFixed(decimals);
  return `${toPersianDigits(formatted)}٪`;
}

export function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return toPersianDigits(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
}

export function resolveWageRule(
  wageRules: WageRule[],
  tier: PricingTier,
  category: GoldCategory
): WageRule {
  const categorySpecific = wageRules.find(
    (rule) => rule.pricingTier === tier && rule.category === category
  );
  if (categorySpecific) return categorySpecific;

  const tierDefault = wageRules.find(
    (rule) => rule.pricingTier === tier && rule.category === 'ALL'
  );
  if (tierDefault) return tierDefault;

  return {
    id: 'fallback',
    pricingTier: tier,
    category: 'ALL',
    label: 'نرخ پایه استاندارد',
    wageAdjustmentPercent: 0,
    marketerCommissionPercent: 0.75,
    taxAndProfitPercent: 0,
    minOrderGrams: 10,
    updatedShamsiDate: '۱۴۰۵/۰۹/۱۱',
  };
}

export interface CalculatedLinePrice {
  effectiveWagePercent: number;
  goldEquivGrams: number;
  tomanTotal: number;
  commissionPercent: number;
  commissionGoldGrams: number;
  commissionToman: number;
  taxAndProfitPercent: number;
}

export function calculateWholesaleLine(params: {
  product: Product;
  netWeightGrams: number;
  gram18kPrice: number;
  pricingTier: PricingTier;
  wageRules: WageRule[];
}): CalculatedLinePrice {
  const { product, netWeightGrams, gram18kPrice, pricingTier, wageRules } = params;
  const rule = resolveWageRule(wageRules, pricingTier, product.category);

  const effectiveWagePercent = Math.max(
    1.5,
    Number((product.baseWagePercent + rule.wageAdjustmentPercent).toFixed(2))
  );

  const goldEquivGrams = Number(
    (netWeightGrams * (1 + effectiveWagePercent / 100)).toFixed(3)
  );

  const tomanTotal = Math.round(
    netWeightGrams *
      gram18kPrice *
      (1 + effectiveWagePercent / 100 + rule.taxAndProfitPercent / 100)
  );

  const commissionPercent = rule.marketerCommissionPercent;
  const commissionGoldGrams = Number(
    (netWeightGrams * (commissionPercent / 100)).toFixed(3)
  );
  const commissionToman = Math.round(commissionGoldGrams * gram18kPrice);

  return {
    effectiveWagePercent,
    goldEquivGrams,
    tomanTotal,
    commissionPercent,
    commissionGoldGrams,
    commissionToman,
    taxAndProfitPercent: rule.taxAndProfitPercent,
  };
}

export const CATEGORY_LABELS: Record<GoldCategory, string> = {
  SERVICE: 'سرویس کامل',
  BANGLE: 'النگو',
  CHAIN: 'زنجیر',
  RING: 'انگشتر',
  BRACELET: 'دستبند',
  HALF_SET: 'نیم‌ست',
  EARRING: 'گوشواره',
};

export const STOCK_STATUS_LABELS: Record<StockStatus, string> = {
  IN_VAULT: 'موجود در گاوصندوق',
  LOW_STOCK: 'موجودی محدود',
  MADE_TO_ORDER: 'سفارشی تولید',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  LOCKED: 'قیمت قفل‌شده',
  PENDING_APPROVAL: 'در انتظار تایید مدیریت',
  IN_PRODUCTION: 'در خط تولید کارگاه',
  READY_FOR_DISPATCH: 'آماده تحویل و ارسال',
  DELIVERED: 'تحویل‌شده',
  CANCELLED: 'لغوشده',
};

export const TIER_LABELS: Record<PricingTier, string> = {
  STANDARD_JEWELER: 'کسبه و مغازه‌دار (سطح ۱)',
  VIP_JEWELER: 'خریدار عمده ویژه VIP (سطح ۲)',
  FIELD_MARKETER: 'بازاریاب و کیفی مجموعه (سطح ۳)',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  JEWELER: 'کسبه / مغازه‌دار طلافروشی',
  MARKETER: 'بازاریاب و کیفی مجموعه',
  SALES_MANAGER: 'مدیر فروش و عملیات',
  SUPER_ADMIN: 'مدیریت کل سلگی پرایم',
};

export const KYC_LABELS: Record<KycStatus, string> = {
  VERIFIED: 'احراز هویت تاییدشده',
  PENDING: 'در انتظار تایید جواز کسب',
  REJECTED: 'رد شده',
};

export const SETTLEMENT_LABELS: Record<SettlementStatus, string> = {
  ACCRUED: 'محاسبه‌شده (قابل برداشت)',
  REQUESTED: 'درخواست تسویه ثبت‌شده',
  SETTLED: 'تسویه‌شده',
};

export function getCurrentShamsiTime(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return toPersianDigits(`۱۴۰۵/۰۹/۱۱ — ${hh}:${mm}:${ss}`);
}
