'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lock,
  RefreshCw,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useSolgiStore } from '@/src/context/SolgiStoreContext';
import {
  calculateWholesaleLine,
  formatCountdown,
  formatGrams,
  formatPercent,
  formatToman,
  toPersianDigits,
} from '@/src/lib/pricing';
import type { PricingTier } from '@/src/types/solgi';

export function CartCheckoutDrawer() {
  const {
    activeUser,
    users,
    products,
    wageRules,
    cart,
    isCartDrawerOpen,
    setCartDrawerOpen,
    quoteLockSeconds,
    lockedMazannehQuote,
    lockedGram18kQuote,
    currentMazanneh,
    currentGram18k,
    isMarketFrozen,
    removeFromCart,
    clearCart,
    refreshQuoteLock,
    submitLockedOrder,
  } = useSolgiStore();

  const verifiedJewelers = useMemo(
    () => users.filter((u) => u.role === 'JEWELER' && u.kycStatus === 'VERIFIED'),
    [users]
  );

  const [selectedBuyerId, setSelectedBuyerId] = useState<string>(
    verifiedJewelers[0]?.id ?? ''
  );
  const [settlementMode, setSettlementMode] = useState<'DUAL' | 'GOLD_WEIGHT' | 'TOMAN'>('DUAL');
  const [notes, setNotes] = useState<string>('');

  if (!isCartDrawerOpen) return null;

  const effectiveGramPrice = lockedGram18kQuote ?? currentGram18k;
  const effectiveMazanneh = lockedMazannehQuote ?? currentMazanneh;

  const targetBuyer =
    activeUser.role === 'JEWELER'
      ? activeUser
      : verifiedJewelers.find((j) => j.id === selectedBuyerId) ?? verifiedJewelers[0];

  const effectiveTier: PricingTier =
    activeUser.role === 'MARKETER'
      ? 'FIELD_MARKETER'
      : targetBuyer?.pricingTier ?? activeUser.pricingTier;

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const calc = calculateWholesaleLine({
        product,
        netWeightGrams: item.netWeightGrams,
        gram18kPrice: effectiveGramPrice,
        pricingTier: effectiveTier,
        wageRules,
      });
      return { item, product, calc };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const totals = detailedItems.reduce(
    (acc, row) => ({
      netGrams: acc.netGrams + row.item.netWeightGrams,
      goldEquivGrams: acc.goldEquivGrams + row.calc.goldEquivGrams,
      tomanTotal: acc.tomanTotal + row.calc.tomanTotal,
      commissionGold: acc.commissionGold + row.calc.commissionGoldGrams,
      commissionToman: acc.commissionToman + row.calc.commissionToman,
    }),
    { netGrams: 0, goldEquivGrams: 0, tomanTotal: 0, commissionGold: 0, commissionToman: 0 }
  );

  const isQuoteExpired = cart.length > 0 && quoteLockSeconds <= 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isQuoteExpired) {
      refreshQuoteLock();
      return;
    }
    const created = submitLockedOrder({
      buyerId: activeUser.role === 'JEWELER' ? activeUser.id : targetBuyer?.id,
      settlementMode,
      notes,
    });
    if (created) {
      setNotes('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/45 backdrop-blur-[2px]">
      <div
        className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
        role="dialog"
        aria-label="سبد سفارش و قفل قیمت ۳ دقیقه‌ای"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FBF7EE] text-[#B48A3E]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">سبد سفارش عمده و ثبت فاکتور</h2>
              <p className="text-xs text-[#64748B]">
                محاسبه هم‌زمان وزن طلای ۱۸ عیار و مبلغ تومانی
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            className="rounded-lg p-2 text-[#64748B] hover:bg-[#F8F9FB] hover:text-[#0F172A]"
            aria-label="بستن سبد سفارش"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quote Lock Timer Banner */}
        {cart.length > 0 && (
          <div
            className={`flex items-center justify-between gap-3 border-b px-5 py-3 text-xs ${
              isMarketFrozen
                ? 'border-red-200 bg-red-50 text-red-700'
                : isQuoteExpired
                ? 'border-amber-200 bg-amber-50 text-amber-800'
                : 'border-[#E9DFC9] bg-[#FBF7EE] text-[#0F172A]'
            }`}
          >
            <div className="flex items-center gap-2">
              {isMarketFrozen ? (
                <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
              ) : (
                <Lock className="h-4 w-4 shrink-0 text-[#B48A3E]" />
              )}
              <div>
                <div className="font-bold">
                  {isMarketFrozen
                    ? 'معاملات در وضعیت قفل اضطراری قرار دارد'
                    : isQuoteExpired
                    ? 'زمان ۳ دقیقه‌ای قفل نرخ به پایان رسید'
                    : `نرخ ۱۸ عیار قفل‌شده: ${formatToman(effectiveGramPrice)}`}
                </div>
                <div className="text-[11px] text-[#64748B] tabular-nums">
                  مظنه مبنا: {formatToman(effectiveMazanneh)}
                </div>
              </div>
            </div>

            {!isMarketFrozen && (
              <div className="flex items-center gap-2 shrink-0">
                {quoteLockSeconds > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] px-2.5 py-1 font-bold text-white tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-[#D9B773]" />
                    {formatCountdown(quoteLockSeconds)}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={refreshQuoteLock}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#B48A3E] px-2.5 py-1 font-medium text-white hover:bg-[#9A722C]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    تمدید قفل
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {detailedItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8F9FB] text-[#94A3B8]">
                  <ShoppingBag className="h-7 w-7" />
                </div>
                <p className="mt-4 text-sm font-bold text-[#0F172A]">سبد سفارش شما خالی است</p>
                <p className="mt-1 max-w-xs text-xs text-[#64748B]">
                  از کاتالوگ عمده طلا، اقلام موردنظر را به صورت وزنی (گرمی) یا تعدادی اضافه کنید تا نرخ لحظه‌ای به مدت ۳ دقیقه قفل شود.
                </p>
              </div>
            ) : (
              <>
                {/* Buyer selector for Marketers & Managers */}
                {activeUser.role !== 'JEWELER' && (
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8F9FB] p-3.5">
                    <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                      ثبت سفارش به نام مشتری (طلافروشی تاییدشده)
                    </label>
                    <select
                      value={targetBuyer?.id ?? ''}
                      onChange={(e) => setSelectedBuyerId(e.target.value)}
                      className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#B48A3E] focus:outline-none"
                    >
                      {verifiedJewelers.map((j) => (
                        <option key={j.id} value={j.id}>
                          {j.shopName} ({j.fullName} — {j.city})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Items List */}
                <div className="space-y-2.5">
                  {detailedItems.map(({ item, product, calc }) => (
                    <div
                      key={product.id}
                      className="rounded-xl border border-[#E2E8F0] bg-white p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-[#0F172A]">{product.title}</p>
                          <p className="mt-0.5 text-[11px] text-[#64748B] tabular-nums">
                            {product.sku} · وزن خالص {formatGrams(item.netWeightGrams)} ·{' '}
                            {toPersianDigits(item.quantityPieces)} عدد · اجرت موثر{' '}
                            {formatPercent(calc.effectiveWagePercent)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-red-50 hover:text-red-600"
                          aria-label="حذف قلم"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-[#F1F5F9] pt-2 text-xs tabular-nums">
                        <span className="font-bold text-[#B48A3E]">
                          تمام‌شده طلا: {formatGrams(calc.goldEquivGrams)}
                        </span>
                        <span className="font-bold text-[#0F172A]">
                          {formatToman(calc.tomanTotal)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Settlement Preference */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#0F172A]">نحوه تسویه فاکتور</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'DUAL', label: 'ترکیبی (طلا + ریال)' },
                      { id: 'GOLD_WEIGHT', label: 'حساب طلایی (گرم)' },
                      { id: 'TOMAN', label: 'تسویه تومانی' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSettlementMode(opt.id as 'DUAL' | 'GOLD_WEIGHT' | 'TOMAN')}
                        className={`rounded-lg border px-2 py-2 text-[11px] font-medium transition-colors ${
                          settlementMode === opt.id
                            ? 'border-[#B48A3E] bg-[#FBF7EE] text-[#0F172A]'
                            : 'border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#CBD5E1]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                    توضیحات کارگاه یا سایزبندی (اختیاری)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="مثال: تحویل در دفتر بازار یا ارسال با کیفی منطقه..."
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8F9FB] px-3 py-2 text-xs text-[#0F172A] focus:border-[#B48A3E] focus:bg-white focus:outline-none"
                  />
                </div>
              </>
            )}
          </div>

          {/* Drawer Footer Totals */}
          {detailedItems.length > 0 && (
            <div className="border-t border-[#EAE3D5] bg-[#FAF8F5] px-5 py-4 space-y-3">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#EAE3D5] bg-white p-3 tabular-nums">
                <div>
                  <span className="block text-[11px] text-[#6E675F]">جمع وزن طلایی (با اجرت)</span>
                  <span className="mt-0.5 block text-sm font-bold text-[#AA771C]">
                    {formatGrams(totals.goldEquivGrams)}
                  </span>
                </div>
                <div className="border-s border-[#EAE3D5] ps-3">
                  <span className="block text-[11px] text-[#6E675F]">جمع کل ریالی / تومانی</span>
                  <span className="mt-0.5 block text-sm font-bold text-[#111318]">
                    {formatToman(totals.tomanTotal)}
                  </span>
                </div>
              </div>

              {(activeUser.role === 'MARKETER' || activeUser.role === 'SALES_MANAGER') && (
                <div className="flex items-center justify-between text-[11px] text-[#6E675F] tabular-nums px-1">
                  <span>پورسانت خودکار بازاریاب بابت این فاکتور:</span>
                  <span className="font-bold text-emerald-700">
                    {formatGrams(totals.commissionGold, 3)} · {formatToman(totals.commissionToman)}
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={isMarketFrozen}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gold-gradient px-4 py-2.5 text-sm font-bold text-white shadow-[0_4px_12px_rgba(170,119,28,0.25)] transition-all disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isQuoteExpired ? 'تمدید نرخ و قفل مجدد' : 'تایید و ثبت نهایی سفارش'}
                </button>
                <button
                  type="button"
                  onClick={clearCart}
                  className="rounded-xl border border-[#EAE3D5] bg-white px-3.5 py-2.5 text-xs font-medium text-[#6E675F] hover:text-red-600"
                >
                  پاک‌سازی
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
