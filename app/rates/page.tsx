'use client';

import React, { useMemo, useState } from 'react';
import {
  Activity,
  Calculator,
  Check,
  Lock,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Save,
  SlidersHorizontal,
} from 'lucide-react';
import { useSolgiStore } from '@/src/context/SolgiStoreContext';
import {
  calculateWholesaleLine,
  CATEGORY_LABELS,
  formatGrams,
  formatPercent,
  formatToman,
  mazannehTo18kGram,
  TIER_LABELS,
  toPersianDigits,
} from '@/src/lib/pricing';
import type { PricingTier } from '@/src/types/solgi';

export default function RatesAndWagesPage() {
  const {
    activeUser,
    currentMazanneh,
    currentGram18k,
    rateSource,
    isMarketFrozen,
    rateHistory,
    overrideGoldRate,
    resumeAutoApiFeed,
    toggleMarketFreeze,
    wageRules,
    updateWageRule,
    products,
  } = useSolgiStore();

  const isManager = activeUser.role === 'SALES_MANAGER' || activeUser.role === 'SUPER_ADMIN';

  // Manual override form
  const [manualMazanneh, setManualMazanneh] = useState<string>(String(currentMazanneh));
  const [overrideNote, setOverrideNote] = useState<string>('');
  const [freezeReason, setFreezeReason] = useState<string>('');

  // Wage Rule inline editing state
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [draftAdj, setDraftAdj] = useState<string>('0');
  const [draftCom, setDraftCom] = useState<string>('0.8');
  const [draftMinGrams, setDraftMinGrams] = useState<string>('15');

  // Formula simulator state
  const [simProductId, setSimProductId] = useState<string>(products[0]?.id ?? '');
  const [simTier, setSimTier] = useState<PricingTier>('VIP_JEWELER');
  const [simGrams, setSimGrams] = useState<string>('50');

  const simProduct = useMemo(
    () => products.find((p) => p.id === simProductId) ?? products[0],
    [products, simProductId]
  );

  const simResult = useMemo(() => {
    if (!simProduct) return null;
    const g = Math.max(1, parseFloat(simGrams) || 10);
    return calculateWholesaleLine({
      product: simProduct,
      netWeightGrams: g,
      gram18kPrice: currentGram18k,
      pricingTier: simTier,
      wageRules,
    });
  }, [currentGram18k, simGrams, simProduct, simTier, wageRules]);

  const previewManual18k = mazannehTo18kGram(parseInt(manualMazanneh, 10) || currentMazanneh);

  const handleApplyOverride = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseInt(manualMazanneh, 10);
    if (!Number.isFinite(numeric) || numeric < 10_000_000) return;
    overrideGoldRate(numeric, overrideNote);
    setOverrideNote('');
  };

  const beginEditRule = (ruleId: string) => {
    const rule = wageRules.find((r) => r.id === ruleId);
    if (!rule) return;
    setEditingRuleId(rule.id);
    setDraftAdj(String(rule.wageAdjustmentPercent));
    setDraftCom(String(rule.marketerCommissionPercent));
    setDraftMinGrams(String(rule.minOrderGrams));
  };

  const saveEditRule = (ruleId: string) => {
    updateWageRule(ruleId, {
      wageAdjustmentPercent: parseFloat(draftAdj) || 0,
      marketerCommissionPercent: Math.max(0, parseFloat(draftCom) || 0),
      minOrderGrams: Math.max(1, parseFloat(draftMinGrams) || 10),
    });
    setEditingRuleId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111318]">مزنه لحظه‌ای آبشده و موتور اجرت پلکانی</h1>
          <p className="mt-1 text-xs text-[#6E675F]">
            همگام‌سازی نرخ مثقال و گرم ۱۸ عیار، کنترل اضطراری بازار (Circuit Breaker) و ماتریس اجرت ۳ گروه کاربری
          </p>
        </div>

        {isManager && (
          <button
            type="button"
            onClick={() => toggleMarketFreeze(freezeReason)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white transition-colors whitespace-nowrap ${
              isMarketFrozen
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            {isMarketFrozen ? (
              <>
                <PlayCircle className="h-4 w-4" />
                بازگشایی مجدد معاملات
              </>
            ) : (
              <>
                <PauseCircle className="h-4 w-4" />
                توقف اضطراری بازار (Circuit Breaker)
              </>
            )}
          </button>
        )}
      </div>

      {/* Live Rate Hero Strip + Manual Override Control */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Live Ticker Card */}
        <div className="lg:col-span-7 rounded-2xl border border-[#EAE3D5] bg-white p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBF6E8] text-[#AA771C]">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#111318]">تابلوی زنده نرخ طلای آبشده</h2>
                <p className="text-[11px] text-[#6E675F]">
                  منبع فعلی:{' '}
                  <strong className="text-[#111318]">
                    {rateSource === 'API_AUTO'
                      ? 'وب‌سرویس خودکار آبشده‌فروش (API)'
                      : 'نرخ دستی مدیریت فروش (Override)'}
                  </strong>
                </p>
              </div>
            </div>

            {isManager && rateSource === 'MANUAL_OVERRIDE' && (
              <button
                type="button"
                onClick={resumeAutoApiFeed}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-1.5 text-xs font-bold text-[#111318] hover:border-[#AA771C]"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#AA771C]" />
                بازگشت به API خودکار
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 tabular-nums">
            <div className="rounded-2xl border border-[#EAE3D5] bg-[#FAF8F5] p-4">
              <span className="text-xs text-[#6E675F] block">مظنه مثقال آبشده (عیار ۷۰۵)</span>
              <span className="mt-2 block text-2xl font-bold text-[#111318]">
                {formatToman(currentMazanneh, false)}
              </span>
              <span className="text-[11px] text-[#6E675F]">تومان · مبنای تبدیل ۴.۳۳۱۸</span>
            </div>

            <div className="rounded-2xl border border-[#D4AF37] bg-[#FBF6E8] p-4">
              <span className="text-xs text-[#9A722C] block">قیمت هر گرم طلای ۱۸ عیار (۷۵۰)</span>
              <span className="mt-2 block text-2xl font-bold text-[#9A722C]">
                {formatToman(currentGram18k, false)}
              </span>
              <span className="text-[11px] text-[#9A722C]/80">
                تومان · اعمال خودکار در کل کاتالوگ
              </span>
            </div>
          </div>

          {/* Recent Rate History */}
          <div>
            <h3 className="text-xs font-bold text-[#6E675F] mb-2">تاریخچه تغییرات اخیر مظنه</h3>
            <div className="divide-y divide-[#F3EEE4] rounded-xl border border-[#EAE3D5]">
              {rateHistory.slice(0, 4).map((snap) => (
                <div
                  key={snap.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs tabular-nums"
                >
                  <div>
                    <span className="font-bold text-[#111318]">
                      {formatToman(snap.mazannehMesghal)}
                    </span>
                    <span className="mx-2 text-[#CBD5E1]">·</span>
                    <span className="text-[#6E675F]">
                      ۱۸ عیار: {formatToman(snap.gram18kPrice)}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#6E675F]">
                    {snap.actorName} · {snap.recordedShamsiTime}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Manual Override & Circuit-Breaker Panel */}
        <div className="lg:col-span-5 rounded-2xl border border-[#EAE3D5] bg-white p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <SlidersHorizontal className="h-4 w-4 text-[#AA771C]" />
              <h2 className="text-sm font-bold text-[#111318]">کنترل دستی نرخ و قفل اضطراری</h2>
            </div>

            {isManager ? (
              <form onSubmit={handleApplyOverride} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-[#111318] mb-1.5">
                    مظنه مثقال دستی (تومان)
                  </label>
                  <input
                    type="number"
                    step={5000}
                    value={manualMazanneh}
                    onChange={(e) => setManualMazanneh(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3.5 py-2.5 font-bold text-[#111318] tabular-nums focus:border-[#AA771C] focus:bg-white focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-[#6E675F] tabular-nums">
                    معادل هر گرم ۱۸ عیار: <strong className="text-[#AA771C]">{formatToman(previewManual18k)}</strong>
                  </p>
                </div>

                <div>
                  <label className="block font-bold text-[#111318] mb-1.5">
                    علت تغییر دستی (ثبت در لاگ امنیتی)
                  </label>
                  <input
                    type="text"
                    value={overrideNote}
                    onChange={(e) => setOverrideNote(e.target.value)}
                    placeholder="مثال: تعدیل حاشیه ریسک نوسان بعدازظهر..."
                    className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3.5 py-2 text-[#111318] focus:border-[#AA771C] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#111318] px-4 py-2.5 font-bold text-white hover:bg-[#1E293B] transition-colors"
                >
                  <Save className="h-4 w-4 text-[#D9B773]" />
                  اعمال نرخ دستی مظنه در سامانه
                </button>

                <div className="border-t border-[#F3EEE4] pt-4">
                  <label className="block font-bold text-[#111318] mb-1.5">
                    توضیح توقف اضطراری (اختیاری)
                  </label>
                  <input
                    type="text"
                    value={freezeReason}
                    onChange={(e) => setFreezeReason(e.target.value)}
                    placeholder="مثال: نوسان شدید انس جهانی و بسته شدن تالار آبشده"
                    className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3.5 py-2 text-[#111318] focus:border-[#AA771C] focus:bg-white focus:outline-none"
                  />
                </div>
              </form>
            ) : (
              <div className="rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] p-5 text-center space-y-2">
                <Lock className="mx-auto h-6 w-6 text-[#94A3B8]" />
                <p className="text-xs font-bold text-[#111318]">
                  تغییر دستی مظنه و توقف معاملات فقط در پورتال «مدیریت فروش» فعال است
                </p>
                <p className="text-[11px] text-[#6E675F]">
                  نرخ‌های نمایش‌داده‌شده در سبد سفارش شما هنگام قفل ۳ دقیقه‌ای به صورت خودکار ثابت می‌مانند.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3-Tier Dynamic Wage & Commission Matrix */}
      <section className="rounded-2xl border border-[#EAE3D5] bg-white overflow-hidden">
        <div className="border-b border-[#EAE3D5] px-5 py-4">
          <h2 className="text-[15px] font-bold text-[#111318]">
            ماتریس اجرت پلکانی و پورسانت ۳ گروه کاربری
          </h2>
          <p className="mt-0.5 text-xs text-[#6E675F]">
            فرمول خودکار: نرخ ۱۸ عیار + (اجرت پایه محصول + تعدیل سطح خریدار) · محاسبه هم‌زمان پورسانت کیفی
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-[#FAF8F5] text-[#6E675F] border-b border-[#EAE3D5]">
              <tr>
                <th className="px-5 py-3 text-start font-medium">سطح کاربری</th>
                <th className="px-4 py-3 text-start font-medium">دسته محصول</th>
                <th className="px-4 py-3 text-start font-medium">تعدیل اجرت (٪)</th>
                <th className="px-4 py-3 text-start font-medium">پورسانت بازاریاب (٪)</th>
                <th className="px-4 py-3 text-start font-medium">حداقل وزن سفارش</th>
                <th className="px-5 py-3 text-start font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EEE4] tabular-nums">
              {wageRules.map((rule) => {
                const isEditing = editingRuleId === rule.id;
                return (
                  <tr key={rule.id} className="hover:bg-[#FAF8F5]/60">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-[#111318]">{TIER_LABELS[rule.pricingTier]}</div>
                      <div className="text-[11px] text-[#6E675F]">{rule.label}</div>
                    </td>
                    <td className="px-4 py-3.5 text-[#111318]">
                      {rule.category === 'ALL' ? 'همه دسته‌بندی‌ها' : CATEGORY_LABELS[rule.category]}
                    </td>
                    <td className="px-4 py-3.5">
                      {isEditing ? (
                        <input
                          type="number"
                          step="0.1"
                          value={draftAdj}
                          onChange={(e) => setDraftAdj(e.target.value)}
                          className="w-20 rounded-lg border border-[#AA771C] px-2 py-1 text-center font-bold"
                        />
                      ) : (
                        <span
                          className={`font-bold ${
                            rule.wageAdjustmentPercent < 0 ? 'text-emerald-700' : 'text-[#111318]'
                          }`}
                        >
                          {rule.wageAdjustmentPercent > 0 ? '+' : ''}
                          {formatPercent(rule.wageAdjustmentPercent)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {isEditing ? (
                        <input
                          type="number"
                          step="0.05"
                          value={draftCom}
                          onChange={(e) => setDraftCom(e.target.value)}
                          className="w-20 rounded-lg border border-[#AA771C] px-2 py-1 text-center font-bold"
                        />
                      ) : (
                        <span className="font-bold text-[#AA771C]">
                          {formatPercent(rule.marketerCommissionPercent, 2)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {isEditing ? (
                        <input
                          type="number"
                          value={draftMinGrams}
                          onChange={(e) => setDraftMinGrams(e.target.value)}
                          className="w-20 rounded-lg border border-[#AA771C] px-2 py-1 text-center font-bold"
                        />
                      ) : (
                        <span>{formatGrams(rule.minOrderGrams, 0)}</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {isManager ? (
                        isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => saveEditRule(rule.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
                            >
                              <Check className="h-3.5 w-3.5" />
                              ذخیره
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingRuleId(null)}
                              className="rounded-lg border border-[#EAE3D5] px-2 py-1 text-[11px] text-[#6E675F]"
                            >
                              لغو
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => beginEditRule(rule.id)}
                            className="rounded-lg border border-[#EAE3D5] bg-white px-2.5 py-1 text-[11px] font-bold text-[#111318] hover:border-[#AA771C]"
                          >
                            ویرایش درصد
                          </button>
                        )
                      ) : (
                        <span className="text-[11px] text-[#94A3B8]">فقط خواندنی</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Formula Simulator */}
      {simProduct && simResult && (
        <section className="rounded-2xl border border-[#EAE3D5] bg-white p-5">
          <div className="flex items-center gap-2 mb-4">
            <Calculator className="h-4 w-4 text-[#AA771C]" />
            <h2 className="text-[15px] font-bold text-[#111318]">شبیه‌ساز زنده محاسبه فاکتور و پورسانت</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
            <div>
              <label className="block font-bold text-[#111318] mb-1.5">انتخاب محصول کاتالوگ</label>
              <select
                value={simProduct.id}
                onChange={(e) => setSimProductId(e.target.value)}
                className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2.5 focus:border-[#AA771C] focus:outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} (اجرت پایه {toPersianDigits(p.baseWagePercent)}٪)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#111318] mb-1.5">گروه خریدار / سطح اجرت</label>
              <select
                value={simTier}
                onChange={(e) => setSimTier(e.target.value as PricingTier)}
                className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2.5 focus:border-[#AA771C] focus:outline-none"
              >
                <option value="STANDARD_JEWELER">{TIER_LABELS.STANDARD_JEWELER}</option>
                <option value="VIP_JEWELER">{TIER_LABELS.VIP_JEWELER}</option>
                <option value="FIELD_MARKETER">{TIER_LABELS.FIELD_MARKETER}</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#111318] mb-1.5">وزن خالص سفارش (گرم)</label>
              <input
                type="number"
                min={1}
                step={5}
                value={simGrams}
                onChange={(e) => setSimGrams(e.target.value)}
                className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2.5 font-bold tabular-nums focus:border-[#AA771C] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4 rounded-xl border border-[#D4AF37] bg-[#FBF6E8] p-4 text-xs tabular-nums">
            <div>
              <span className="text-[#6E675F] block">اجرت موثر نهایی</span>
              <span className="mt-1 block text-base font-bold text-[#111318]">
                {formatPercent(simResult.effectiveWagePercent)}
              </span>
            </div>
            <div>
              <span className="text-[#6E675F] block">وزن تمام‌شده (حساب طلایی)</span>
              <span className="mt-1 block text-base font-bold text-[#9A722C]">
                {formatGrams(simResult.goldEquivGrams)}
              </span>
            </div>
            <div>
              <span className="text-[#6E675F] block">مبلغ کل فاکتور (تومانی)</span>
              <span className="mt-1 block text-base font-bold text-[#111318]">
                {formatToman(simResult.tomanTotal)}
              </span>
            </div>
            <div>
              <span className="text-[#6E675F] block">پورسانت بازاریاب ({formatPercent(simResult.commissionPercent, 2)})</span>
              <span className="mt-1 block text-base font-bold text-emerald-700">
                {formatGrams(simResult.commissionGoldGrams, 3)}
              </span>
              <span className="text-[10px] text-emerald-700/80">
                {formatToman(simResult.commissionToman)}
              </span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
