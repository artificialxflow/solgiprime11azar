'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDownLeft,
  ArrowUpLeft,
  Award,
  Briefcase,
  Download,
  Eye,
  EyeOff,
  Gem,
  Lock,
  Plus,
  Scale,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { useSolgiStore } from '@/src/context/SolgiStoreContext';
import { SALES_SERIES_BY_RANGE } from '@/src/data/seed';
import { SalesAnalyticsChart } from '@/components/SalesAnalyticsChart';
import {
  formatGrams,
  formatPercent,
  formatToman,
  ORDER_STATUS_LABELS,
  TIER_LABELS,
  toPersianDigits,
} from '@/src/lib/pricing';
import type { OrderStatus } from '@/src/types/solgi';

interface KpiCardConfig {
  id: string;
  label: string;
  value: string;
  subtext: string;
  trendText: string;
  trendDirection: 'up' | 'down' | 'live';
  iconBg: string;
  iconColor: string;
  icon: React.ComponentType<{ className?: string }>;
  highlight?: boolean;
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  LOCKED: 'text-amber-700',
  PENDING_APPROVAL: 'text-amber-700',
  IN_PRODUCTION: 'text-[#AA771C]',
  READY_FOR_DISPATCH: 'text-sky-700',
  DELIVERED: 'text-emerald-700',
  CANCELLED: 'text-rose-600',
};

export default function DashboardPage() {
  const {
    activeUser,
    users,
    orders,
    commissions,
    wageRules,
    currentGram18k,
    currentMazanneh,
    isMarketFrozen,
    canViewWages,
    pushToast,
  } = useSolgiStore();

  const [widgetSearch, setWidgetSearch] = useState('');
  const [compactMode, setCompactMode] = useState(false);
  const [hiddenWidgets, setHiddenWidgets] = useState<string[]>([]);

  const roleOrders = useMemo(() => {
    if (activeUser.role === 'JEWELER') {
      return orders.filter((o) => o.buyerId === activeUser.id);
    }
    if (activeUser.role === 'MARKETER') {
      return orders.filter((o) => o.marketerId === activeUser.id);
    }
    return orders;
  }, [activeUser.id, activeUser.role, orders]);

  const totalGoldGramsSold = useMemo(
    () => roleOrders.reduce((acc, o) => acc + o.totalGoldEquivGrams, 0),
    [roleOrders]
  );

  const totalTomanVolume = useMemo(
    () => roleOrders.reduce((acc, o) => acc + o.totalTomanAmount, 0),
    [roleOrders]
  );

  const inProductionCount = useMemo(
    () =>
      roleOrders.filter(
        (o) => o.status === 'IN_PRODUCTION' || o.status === 'PENDING_APPROVAL'
      ).length,
    [roleOrders]
  );

  const verifiedClientsCount = useMemo(
    () => users.filter((u) => u.role === 'JEWELER' && u.kycStatus === 'VERIFIED').length,
    [users]
  );

  const pendingKycCount = useMemo(
    () => users.filter((u) => u.role === 'JEWELER' && u.kycStatus === 'PENDING').length,
    [users]
  );

  const marketerCommissions = useMemo(
    () =>
      activeUser.role === 'MARKETER'
        ? commissions.filter((c) => c.marketerId === activeUser.id)
        : commissions,
    [activeUser.id, activeUser.role, commissions]
  );

  const totalCommissionGold = useMemo(
    () => marketerCommissions.reduce((acc, c) => acc + c.commissionGoldGrams, 0),
    [marketerCommissions]
  );

  const totalCommissionToman = useMemo(
    () => marketerCommissions.reduce((acc, c) => acc + c.commissionToman, 0),
    [marketerCommissions]
  );

  const kpiCards: KpiCardConfig[] = useMemo(() => {
    // PORTAL 2: Field Marketer / Bagman (کیفی و بازاریاب)
    if (activeUser.role === 'MARKETER') {
      const assignedClients = users.filter((u) => u.assignedMarketerId === activeUser.id).length;
      return [
        {
          id: 'commission-month',
          label: 'مجموع پورسانت این ماه',
          value: formatGrams(totalCommissionGold, 3),
          subtext: formatToman(totalCommissionToman),
          trendText: '+۱۴٪ نسبت به ماه قبل',
          trendDirection: 'up',
          iconBg: 'bg-gold-gradient',
          iconColor: 'text-white',
          icon: Award,
          highlight: true,
        },
        {
          id: 'sample-bag',
          label: 'مانده کیف نمونه کیفی',
          value: formatGrams(activeUser.sampleBagGrams, 1),
          subtext: 'طلای ۱۸ عیار امانی کارگاه · بیمه کامل',
          trendText: 'فعال در بازار',
          trendDirection: 'live',
          iconBg: 'bg-[#111318]',
          iconColor: 'text-[#F3D97E]',
          icon: Briefcase,
        },
        {
          id: 'assigned-clients',
          label: 'طلافروشی‌های تحت پوشش',
          value: toPersianDigits(assignedClients),
          subtext: `${toPersianDigits(roleOrders.length)} فاکتور ثبت‌شده این هفته`,
          trendText: 'تخصیص فعال',
          trendDirection: 'up',
          iconBg: 'bg-[#FBF6E8]',
          iconColor: 'text-[#AA771C]',
          icon: Users,
        },
        {
          id: 'live-rate',
          label: 'نرخ لحظه‌ای گرم ۱۸ عیار',
          value: formatToman(currentGram18k, false),
          subtext: `مظنه: ${formatToman(currentMazanneh)}`,
          trendText: isMarketFrozen ? 'قفل بازار' : 'مبنای پورسانت',
          trendDirection: isMarketFrozen ? 'down' : 'live',
          iconBg: 'bg-emerald-50',
          iconColor: 'text-emerald-700',
          icon: TrendingUp,
        },
      ];
    }

    // PORTAL 1: Retail Jeweler / Shopkeeper (کسبه و طلافروش)
    if (activeUser.role === 'JEWELER') {
      return [
        {
          id: 'gold-balance',
          label: 'مانده حساب طلایی (گرم)',
          value: formatGrams(activeUser.goldBalanceGrams, 2),
          subtext:
            activeUser.goldBalanceGrams < 0
              ? 'بدهکار به مجموعه سلگی پرایم'
              : 'بستانکار / تراز مثبت طلایی',
          trendText: `سقف اعتبار ${formatGrams(activeUser.goldCreditLimitGr, 0)}`,
          trendDirection: activeUser.goldBalanceGrams < 0 ? 'down' : 'up',
          iconBg: 'bg-gold-gradient',
          iconColor: 'text-white',
          icon: Scale,
          highlight: true,
        },
        {
          id: 'orders-production',
          label: 'سفارشات در خط تولید',
          value: toPersianDigits(inProductionCount),
          subtext: `جمع وزن فعال: ${formatGrams(totalGoldGramsSold, 1)}`,
          trendText: canViewWages ? 'اجرت مغازه‌دار فعال' : 'در انتظار KYC',
          trendDirection: canViewWages ? 'up' : 'down',
          iconBg: 'bg-[#111318]',
          iconColor: 'text-[#F3D97E]',
          icon: Gem,
        },
        {
          id: 'toman-balance',
          label: 'مانده حساب ریالی / تومانی',
          value: formatToman(activeUser.tomanBalance, false),
          subtext: 'تومان · هم‌ارز روز طلای ۱۸ عیار',
          trendText: TIER_LABELS[activeUser.pricingTier].split('(')[0].trim(),
          trendDirection: 'live',
          iconBg: 'bg-[#FBF6E8]',
          iconColor: 'text-[#AA771C]',
          icon: Wallet,
        },
        {
          id: 'live-rate',
          label: 'نرخ لحظه‌ای گرم ۱۸ عیار',
          value: formatToman(currentGram18k, false),
          subtext: `مظنه: ${formatToman(currentMazanneh)}`,
          trendText: isMarketFrozen ? 'متوقف' : 'قابل قفل ۳ دقیقه‌ای',
          trendDirection: isMarketFrozen ? 'down' : 'live',
          iconBg: 'bg-emerald-50',
          iconColor: 'text-emerald-700',
          icon: TrendingUp,
        },
      ];
    }

    // PORTAL 3: Sales Manager / Super Admin (مدیریت فروش و مدیریت کل)
    return [
      {
        id: 'today-gold-sales',
        label: 'فروش کل امروز (گرم)',
        value: formatGrams(totalGoldGramsSold, 2),
        subtext: `ارزش ریالی: ${formatToman(totalTomanVolume)}`,
        trendText: '+۱۲.۴٪ رشد وزنی',
        trendDirection: 'up',
        iconBg: 'bg-gold-gradient',
        iconColor: 'text-white',
        icon: Scale,
        highlight: true,
      },
      {
        id: 'wage-tiers-ctrl',
        label: 'مدیریت ضرایب اجرت',
        value: `${toPersianDigits(wageRules.length)} قانون فعال`,
        subtext: `${toPersianDigits(verifiedClientsCount)} مغازه تاییدشده · ${toPersianDigits(pendingKycCount)} صف KYC`,
        trendText: '۳ پورتال همگام',
        trendDirection: 'live',
        iconBg: 'bg-[#111318]',
        iconColor: 'text-[#F3D97E]',
        icon: SlidersHorizontal,
      },
      {
        id: 'live-18k',
        label: 'نرخ لحظه‌ای گرم ۱۸ عیار',
        value: formatToman(currentGram18k, false),
        subtext: `مظنه مثقال: ${formatToman(currentMazanneh)}`,
        trendText: isMarketFrozen ? 'متوقف' : 'API زنده',
        trendDirection: isMarketFrozen ? 'down' : 'live',
        iconBg: 'bg-[#FBF6E8]',
        iconColor: 'text-[#AA771C]',
        icon: TrendingUp,
      },
      {
        id: 'commissions-pool',
        label: 'پورسانت کیفی‌های مجموعه',
        value: formatGrams(totalCommissionGold, 3),
        subtext: formatToman(totalCommissionToman),
        trendText: `${toPersianDigits(commissions.length)} سند پورسانت`,
        trendDirection: 'up',
        iconBg: 'bg-emerald-50',
        iconColor: 'text-emerald-700',
        icon: Award,
      },
    ];
  }, [
    activeUser,
    canViewWages,
    commissions.length,
    currentGram18k,
    currentMazanneh,
    inProductionCount,
    isMarketFrozen,
    pendingKycCount,
    roleOrders.length,
    totalCommissionGold,
    totalCommissionToman,
    totalGoldGramsSold,
    totalTomanVolume,
    users,
    verifiedClientsCount,
    wageRules.length,
  ]);

  const visibleKpis = useMemo(() => {
    const q = widgetSearch.trim().toLowerCase();
    return kpiCards.filter((card) => {
      if (hiddenWidgets.includes(card.id)) return false;
      if (!q) return true;
      return (
        card.label.toLowerCase().includes(q) || card.subtext.toLowerCase().includes(q)
      );
    });
  }, [hiddenWidgets, kpiCards, widgetSearch]);

  const productionOrders = useMemo(
    () =>
      roleOrders.filter(
        (o) =>
          o.status === 'IN_PRODUCTION' ||
          o.status === 'PENDING_APPROVAL' ||
          o.status === 'READY_FOR_DISPATCH'
      ),
    [roleOrders]
  );

  const avgProductionPct = useMemo(() => {
    if (productionOrders.length === 0) return 0;
    const sum = productionOrders.reduce((acc, o) => acc + o.productionProgressPct, 0);
    return Math.round(sum / productionOrders.length);
  }, [productionOrders]);

  const handleExportReport = () => {
    const headers = ['شماره سفارش', 'مشتری', 'وزن تمام‌شده (گرم)', 'مبلغ (تومان)', 'وضعیت', 'تاریخ'];
    const rows = roleOrders.map((o) => [
      o.orderCode,
      o.buyerShopName,
      o.totalGoldEquivGrams,
      o.totalTomanAmount,
      ORDER_STATUS_LABELS[o.status],
      o.createdShamsiDate,
    ]);
    const csv =
      '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `solgiprime-report-1405.csv`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: 'خروجی گزارش اکسل (CSV) دانلود شد',
      tone: 'success',
    });
  };

  const portalMeta =
    activeUser.role === 'SALES_MANAGER'
      ? {
          title: 'داشبورد مدیریت فروش و عملیات کل',
          badge: 'پورتال مدیریت · کنترل کامل ضرایب اجرت و API',
          primaryCta: { label: 'مدیریت ضرایب اجرت و نرخ', href: '/rates' },
        }
      : activeUser.role === 'MARKETER'
      ? {
          title: 'داشبورد بازاریاب و کیفی مجموعه',
          badge: 'پورتال کیفی · پیگیری پورسانت لحظه‌ای و کیف نمونه',
          primaryCta: { label: 'ثبت سفارش برای مشتری', href: '/catalog' },
        }
      : {
          title: 'داشبورد خریدار عمده (طلافروشی)',
          badge: 'پورتال کسبه · کاتالوگ با اجرت اختصاصی و حساب طلایی',
          primaryCta: { label: 'مشاهده کاتالوگ و ثبت سفارش', href: '/catalog' },
        };

  return (
    <div className="space-y-6">
      {/* Page Title & Action Buttons Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#AA771C]">{portalMeta.badge}</span>
          <h1 className="mt-0.5 text-2xl font-bold text-[#111318]">{portalMeta.title}</h1>
          <p className="mt-1 text-xs text-[#6E675F]">
            {activeUser.shopName} · امروز چهارشنبه ۱۱ آذر ۱۴۰۵
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-2 rounded-xl border border-[#EAE3D5] bg-white px-4 py-2.5 text-xs font-bold text-[#111318] hover:border-[#C59B27] transition-colors whitespace-nowrap shadow-xs"
          >
            <Download className="h-4 w-4 text-[#AA771C]" />
            خروجی گزارش
          </button>

          <Link
            href={portalMeta.primaryCta.href}
            prefetch
            className="inline-flex items-center gap-2 rounded-xl bg-gold-gradient px-4 py-2.5 text-xs font-bold text-white shadow-[0_4px_14px_rgba(170,119,28,0.28)] transition-all whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            {portalMeta.primaryCta.label}
          </Link>
        </div>
      </div>

      {/* Unverified Jeweler KYC Callout */}
      {!canViewWages && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/70 bg-amber-50 px-5 py-3.5 text-xs text-amber-950">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <p className="font-bold">جواز کسب شما در صف تایید احراز هویت (KYC) قرار دارد</p>
              <p className="mt-0.5 text-amber-900/80">
                تا زمان تایید مدیریت، درصد اجرت ساخت و قیمت نهایی کاتالوگ عمده مخفی می‌ماند.
              </p>
            </div>
          </div>
          <Link
            href="/catalog"
            className="rounded-xl bg-[#111318] px-3.5 py-2 font-bold text-[#F3D97E] hover:bg-[#1B1F27] whitespace-nowrap"
          >
            مشاهده کاتالوگ
          </Link>
        </div>
      )}

      {/* Widget Filter & Compact View Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B9287]" />
          <input
            type="text"
            value={widgetSearch}
            onChange={(e) => setWidgetSearch(e.target.value)}
            placeholder="فیلتر ویجت‌های داشبورد..."
            className="w-full rounded-xl border border-[#EAE3D5] bg-white py-2 ps-9 pe-3.5 text-xs text-[#111318] placeholder:text-[#9B9287] focus:border-[#C59B27] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          {hiddenWidgets.length > 0 && (
            <button
              type="button"
              onClick={() => setHiddenWidgets([])}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/45 bg-[#FBF6E8] px-3 py-2 text-xs font-bold text-[#AA771C] hover:bg-[#F5EBD0] transition-colors whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5" />
              بازگردانی {toPersianDigits(hiddenWidgets.length)} ویجت مخفی
            </button>
          )}

          <button
            type="button"
            onClick={() => setCompactMode((c) => !c)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
              compactMode
                ? 'border-[#111318] bg-[#111318] text-[#F3D97E]'
                : 'border-[#EAE3D5] bg-white text-[#111318] hover:border-[#C59B27]'
            }`}
          >
            {compactMode ? 'نمایش استاندارد' : 'نمایش فشرده'}
          </button>
        </div>
      </div>

      {/* 4-Column Hideable KPI Cards Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {visibleKpis.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className={`rounded-2xl border bg-white shadow-warm-card transition-all flex flex-col justify-between ${
                card.highlight ? 'border-[#D4AF37]/50' : 'border-[#EAE3D5]'
              } ${compactMode ? 'p-4' : 'p-5'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.iconBg} ${card.iconColor}`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-bold tabular-nums ${
                    card.trendDirection === 'down'
                      ? 'text-rose-600'
                      : 'text-emerald-700'
                  }`}
                >
                  {card.trendDirection === 'down' ? (
                    <ArrowDownLeft className="h-3.5 w-3.5" />
                  ) : (
                    <ArrowUpLeft className="h-3.5 w-3.5" />
                  )}
                  {card.trendText}
                </span>
              </div>

              <div className={compactMode ? 'mt-3' : 'mt-5'}>
                <p className="text-xs font-medium text-[#6E675F]">{card.label}</p>
                <p
                  className={`mt-1.5 font-bold text-[#111318] tabular-nums tracking-tight ${
                    compactMode ? 'text-xl' : 'text-2xl'
                  }`}
                >
                  {card.value}
                </p>
                <p className="mt-1 text-[11px] text-[#6E675F] tabular-nums truncate">
                  {card.subtext}
                </p>
              </div>

              <div className="mt-4 border-t border-[#F3EEE4] pt-2.5 flex justify-center">
                <button
                  type="button"
                  onClick={() => setHiddenWidgets((prev) => [...prev, card.id])}
                  className="inline-flex items-center gap-1 text-[11px] text-[#9B9287] hover:text-[#6E675F] transition-colors"
                >
                  <EyeOff className="h-3 w-3" />
                  مخفی کردن ویجت
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Asymmetric 2-Column Analytical Section */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-8">
          <SalesAnalyticsChart dataByRange={SALES_SERIES_BY_RANGE} />
        </div>

        {/* Side Operational Card: Workshop Production & Order Pipeline */}
        <div className="lg:col-span-4 rounded-2xl border border-[#EAE3D5] bg-white p-5 shadow-warm-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold text-[#111318]">وضعیت تولید کارگاه</h2>
              <span className="text-xs font-bold text-[#AA771C] tabular-nums">
                {formatPercent(avgProductionPct, 0)}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#6E675F]">
              پیشرفت سفارش‌های فعال ریخته‌گری، تراش و تحویل گاوصندوق
            </p>

            {/* Overall Progress Bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-[11px] text-[#6E675F] mb-1.5 tabular-nums">
                <span>{toPersianDigits(productionOrders.length)} سفارش در جریان</span>
                <span>میانگین تکمیل {toPersianDigits(avgProductionPct)}٪</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3EEE4]">
                <div
                  className="h-full rounded-full bg-gold-gradient transition-all duration-300"
                  style={{ width: `${avgProductionPct}%` }}
                />
              </div>
            </div>

            {/* Active Jobs List */}
            <div className="mt-5 space-y-3">
              {productionOrders.length === 0 ? (
                <div className="rounded-xl bg-[#FAF8F5] p-4 text-center text-xs text-[#6E675F]">
                  در حال حاضر سفارش باز در خط تولید ندارید.
                </div>
              ) : (
                productionOrders.slice(0, 3).map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-xl border border-[#EAE3D5]/80 bg-[#FAF8F5] p-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#111318] truncate">
                        {ord.buyerShopName}
                      </span>
                      <span className="font-bold text-[#AA771C] tabular-nums shrink-0">
                        {formatGrams(ord.totalGoldEquivGrams, 1)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-[#6E675F]">
                      <span>
                        {ord.orderCode} · {ORDER_STATUS_LABELS[ord.status]}
                      </span>
                      <span className="tabular-nums">{toPersianDigits(ord.productionProgressPct)}٪</span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full bg-[#111318]"
                        style={{ width: `${ord.productionProgressPct}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-5 border-t border-[#F3EEE4] pt-3.5 text-center">
            <Link
              href="/orders"
              prefetch
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#AA771C] hover:text-[#111318] transition-colors"
            >
              مشاهده جزئیات کامل سفارشات و تولید ←
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Orders High-Density Enterprise Table */}
      <section className="rounded-2xl border border-[#EAE3D5] bg-white shadow-warm-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE3D5] px-5 py-4">
          <div>
            <h2 className="text-[15px] font-bold text-[#111318]">آخرین فاکتورها و سفارشات عمده</h2>
            <p className="mt-0.5 text-xs text-[#6E675F]">
              نمایش هم‌زمان وزن طلای ۱۸ عیار (با اجرت) و ارزش تومانی قفل‌شده
            </p>
          </div>
          <Link
            href="/orders"
            prefetch
            className="text-xs font-bold text-[#AA771C] hover:underline"
          >
            همه سفارشات ({toPersianDigits(roleOrders.length)})
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-[#FAF8F5] text-[#6E675F] border-b border-[#EAE3D5]">
              <tr>
                <th className="px-5 py-3 font-medium text-start">شماره فاکتور</th>
                <th className="px-4 py-3 font-medium text-start">مشتری / طلافروشی</th>
                <th className="px-4 py-3 font-medium text-start">کیفی / معرف</th>
                <th className="px-4 py-3 font-medium text-start">وزن تمام‌شده (۱۸ عیار)</th>
                <th className="px-4 py-3 font-medium text-start">مبلغ تومانی</th>
                <th className="px-4 py-3 font-medium text-start">اجرت میانگین</th>
                <th className="px-5 py-3 font-medium text-start">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EEE4]">
              {roleOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[#6E675F]">
                    هنوز سفارشی ثبت نشده است.
                  </td>
                </tr>
              ) : (
                roleOrders.slice(0, 6).map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-[#111318] tabular-nums whitespace-nowrap">
                      {ord.orderCode}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-[#111318]">{ord.buyerShopName}</div>
                      <div className="text-[11px] text-[#6E675F]">{ord.buyerName}</div>
                    </td>
                    <td className="px-4 py-3.5 text-[#6E675F] whitespace-nowrap">
                      {ord.marketerName ?? 'خرید مستقیم'}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#AA771C] tabular-nums whitespace-nowrap">
                      {formatGrams(ord.totalGoldEquivGrams)}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#111318] tabular-nums whitespace-nowrap">
                      {formatToman(ord.totalTomanAmount)}
                    </td>
                    <td className="px-4 py-3.5 text-[#6E675F] tabular-nums whitespace-nowrap">
                      {formatPercent(ord.effectiveAvgWagePct)}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className={`font-bold ${STATUS_STYLE[ord.status]}`}>
                        {ORDER_STATUS_LABELS[ord.status]}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quick Admin Alert Bar if KYC pending */}
      {activeUser.role === 'SALES_MANAGER' && pendingKycCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/40 bg-[#FBF6E8] px-5 py-3.5 text-xs">
          <div className="flex items-center gap-2.5 text-[#111318]">
            <ShieldAlert className="h-4 w-4 text-[#AA771C]" />
            <span>
              <strong>{toPersianDigits(pendingKycCount)} فروشگاه جدید</strong> منتظر بررسی جواز کسب و تایید احراز هویت برای مشاهده نرخ اجرت هستند.
            </span>
          </div>
          <Link
            href="/clients"
            prefetch
            className="font-bold text-[#AA771C] hover:underline whitespace-nowrap"
          >
            بررسی صف احراز هویت ←
          </Link>
        </div>
      )}
    </div>
  );
}
