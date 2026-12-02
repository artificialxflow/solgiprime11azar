'use client';

import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Plus, Scale, Wallet, X } from 'lucide-react';
import { useSolgiStore } from '@/src/context/SolgiStoreContext';
import { formatGrams, formatToman, toPersianDigits } from '@/src/lib/pricing';
import type { LedgerEntryType } from '@/src/types/solgi';

const ENTRY_TYPE_LABELS: Record<LedgerEntryType, string> = {
  ORDER_DEBIT: 'بدهکار فاکتور سفارش',
  GOLD_SETTLEMENT: 'تسویه طلایی (آبشده / شمش)',
  RIAL_SETTLEMENT: 'تسویه ریالی (ساتنا / پایا)',
  COMMISSION_CREDIT: 'واریز پورسانت کیفی',
  ADJUSTMENT: 'سند تعدیل حسابداری',
};

export default function LedgerPage() {
  const {
    activeUser,
    users,
    ledgerEntries,
    currentGram18k,
    recordSettlement,
  } = useSolgiStore();

  const isManager = activeUser.role === 'SALES_MANAGER' || activeUser.role === 'SUPER_ADMIN';

  const selectableAccounts = useMemo(() => {
    if (activeUser.role === 'JEWELER') return [activeUser];
    if (activeUser.role === 'MARKETER') {
      return users.filter(
        (u) => u.id === activeUser.id || u.assignedMarketerId === activeUser.id
      );
    }
    return users.filter((u) => u.role === 'JEWELER' || u.role === 'MARKETER');
  }, [activeUser, users]);

  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    activeUser.role === 'JEWELER' ? activeUser.id : 'ALL'
  );
  const [modalOpen, setModalOpen] = useState(false);

  // Settlement Form state
  const [formUserId, setFormUserId] = useState<string>(
    selectableAccounts[0]?.id ?? activeUser.id
  );
  const [formType, setFormType] = useState<'GOLD_SETTLEMENT' | 'RIAL_SETTLEMENT'>(
    'GOLD_SETTLEMENT'
  );
  const [formGrams, setFormGrams] = useState<string>('25');
  const [formRef, setFormRef] = useState<string>('STL-750-519');
  const [formDesc, setFormDesc] = useState<string>('');

  const focusedUser = useMemo(() => {
    if (selectedAccountId === 'ALL') return null;
    return users.find((u) => u.id === selectedAccountId) ?? null;
  }, [selectedAccountId, users]);

  const visibleEntries = useMemo(() => {
    const allowedIds = new Set(selectableAccounts.map((u) => u.id));
    return ledgerEntries.filter((entry) => {
      if (!allowedIds.has(entry.userId)) return false;
      if (selectedAccountId !== 'ALL' && entry.userId !== selectedAccountId) return false;
      return true;
    });
  }, [ledgerEntries, selectableAccounts, selectedAccountId]);

  const aggregateGoldBalance = useMemo(() => {
    if (focusedUser) return focusedUser.goldBalanceGrams;
    return selectableAccounts.reduce((acc, u) => acc + u.goldBalanceGrams, 0);
  }, [focusedUser, selectableAccounts]);

  const aggregateTomanBalance = useMemo(() => {
    if (focusedUser) return focusedUser.tomanBalance;
    return selectableAccounts.reduce((acc, u) => acc + u.tomanBalance, 0);
  }, [focusedUser, selectableAccounts]);

  const handleRecordSettlement = (e: React.FormEvent) => {
    e.preventDefault();
    const grams = Math.max(0.5, parseFloat(formGrams) || 0);
    const toman = Math.round(grams * currentGram18k);
    recordSettlement({
      userId: formUserId,
      entryType: formType,
      goldGramsDelta: grams,
      tomanDelta: toman,
      referenceCode: formRef.trim() || `STL-${Date.now().toString().slice(-4)}`,
      description:
        formDesc.trim() ||
        (formType === 'GOLD_SETTLEMENT'
          ? `دریافت ${toPersianDigits(grams)} گرم طلای آبشده ۷۵۰ با انگ معتبر`
          : `واریز وجه ریالی معادل ${toPersianDigits(grams)} گرم طلای ۱۸ عیار`),
    });
    setFormDesc('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111318]">دفتر حساب طلایی و ریالی</h1>
          <p className="mt-1 text-xs text-[#6E675F]">
            ثبت دقیق گردش بدهکاری و بستانکاری مشتریان به صورت موازی بر حسب گرم طلای ۱۸ عیار و تومان
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {selectableAccounts.length > 1 && (
            <select
              aria-label="فیلتر حساب مشتری"
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="rounded-xl border border-[#EAE3D5] bg-white px-3.5 py-2.5 text-xs font-medium text-[#111318] focus:border-[#AA771C] focus:outline-none"
            >
              <option value="ALL">همه حساب‌های زیرمجموعه</option>
              {selectableAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.shopName} ({acc.fullName})
                </option>
              ))}
            </select>
          )}

          {isManager && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-gold-gradient px-4 py-2.5 text-xs font-bold text-white hover:bg-[#9A722C] transition-colors whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              ثبت سند تسویه طلایی / ریالی
            </button>
          )}
        </div>
      </div>

      {/* Dual Gold & Toman Balance Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 tabular-nums">
        <div className="rounded-2xl border border-[#D4AF37] bg-[#FBF6E8] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#9A722C]">تراز حساب طلایی (۱۸ عیار / ۷۵۰)</span>
            <Scale className="h-5 w-5 text-[#AA771C]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#111318]">
            {formatGrams(aggregateGoldBalance, 2)}
          </p>
          <p className="mt-1 text-xs text-[#6E675F]">
            {aggregateGoldBalance < 0
              ? 'بدهکار به مجموعه سلگی پرایم (نیازمند تحویل آبشده یا تسویه)'
              : 'بستانکار / تراز مثبت طلایی'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE3D5] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6E675F]">تراز حساب ریالی / تومانی</span>
            <Wallet className="h-5 w-5 text-[#111318]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#111318]">
            {formatToman(aggregateTomanBalance)}
          </p>
          <p className="mt-1 text-xs text-[#6E675F]">
            مبنای تسویه روز: هر گرم ۱۸ عیار {formatToman(currentGram18k)}
          </p>
        </div>
      </div>

      {/* Ledger Entries Table */}
      <section className="rounded-2xl border border-[#EAE3D5] bg-white overflow-hidden">
        <div className="border-b border-[#EAE3D5] px-5 py-4 flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-[#111318]">گردش اسناد مالی و وزنی</h2>
          <span className="text-xs text-[#6E675F] tabular-nums">
            {toPersianDigits(visibleEntries.length)} سند ثبت‌شده
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-[#FAF8F5] text-[#6E675F] border-b border-[#EAE3D5]">
              <tr>
                <th className="px-5 py-3 text-start font-medium">کد مرجع / تاریخ</th>
                <th className="px-4 py-3 text-start font-medium">طرف حساب</th>
                <th className="px-4 py-3 text-start font-medium">نوع سند و شرح</th>
                <th className="px-4 py-3 text-start font-medium">تغییر طلایی (گرم)</th>
                <th className="px-4 py-3 text-start font-medium">تغییر ریالی (تومان)</th>
                <th className="px-5 py-3 text-start font-medium">مانده پس از سند</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EEE4] tabular-nums">
              {visibleEntries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-[#6E675F]">
                    <BookOpen className="mx-auto h-7 w-7 text-[#CBD5E1] mb-2" />
                    سندی برای این حساب ثبت نشده است.
                  </td>
                </tr>
              ) : (
                visibleEntries.map((entry) => {
                  const isPositive = entry.goldGramsDelta >= 0;
                  return (
                    <tr key={entry.id} className="hover:bg-[#FAF8F5]/70">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="font-bold text-[#111318]">{entry.referenceCode}</div>
                        <div className="text-[11px] text-[#6E675F]">{entry.shamsiDate}</div>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[#111318]">
                        {entry.userName}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-[#111318]">
                          {ENTRY_TYPE_LABELS[entry.entryType]}
                        </div>
                        <div className="text-[11px] text-[#6E675F]">{entry.description}</div>
                      </td>
                      <td
                        className={`px-4 py-3.5 font-bold whitespace-nowrap ${
                          isPositive ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {isPositive ? '+' : ''}
                        {formatGrams(entry.goldGramsDelta)}
                      </td>
                      <td
                        className={`px-4 py-3.5 font-bold whitespace-nowrap ${
                          isPositive ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {isPositive ? '+' : ''}
                        {formatToman(entry.tomanDelta)}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="font-bold text-[#AA771C]">
                          {formatGrams(entry.runningGoldGrams)}
                        </div>
                        <div className="text-[10px] text-[#6E675F]">
                          {formatToman(entry.runningTomanBalance)}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Settlement Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/45 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl border border-[#EAE3D5] bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#F3EEE4] pb-3">
              <h2 className="text-base font-bold text-[#111318]">ثبت سند تسویه طلایی یا ریالی</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[#6E675F] hover:bg-[#FAF8F5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleRecordSettlement} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-[#111318] mb-1">طرف حساب (طلافروشی)</label>
                <select
                  value={formUserId}
                  onChange={(e) => setFormUserId(e.target.value)}
                  className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2 focus:border-[#AA771C] focus:outline-none"
                >
                  {selectableAccounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.shopName} ({acc.fullName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormType('GOLD_SETTLEMENT')}
                  className={`rounded-xl border py-2.5 font-bold ${
                    formType === 'GOLD_SETTLEMENT'
                      ? 'border-[#AA771C] bg-[#FBF6E8] text-[#9A722C]'
                      : 'border-[#EAE3D5] text-[#6E675F]'
                  }`}
                >
                  تحویل طلای آبشده (گرمی)
                </button>
                <button
                  type="button"
                  onClick={() => setFormType('RIAL_SETTLEMENT')}
                  className={`rounded-xl border py-2.5 font-bold ${
                    formType === 'RIAL_SETTLEMENT'
                      ? 'border-[#AA771C] bg-[#FBF6E8] text-[#9A722C]'
                      : 'border-[#EAE3D5] text-[#6E675F]'
                  }`}
                >
                  واریز ریالی (ساتنا / پایا)
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#111318] mb-1">وزن معادل ۱۸ عیار (گرم)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    value={formGrams}
                    onChange={(e) => setFormGrams(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2 font-bold tabular-nums focus:border-[#AA771C] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#111318] mb-1">شماره قبض / انگ</label>
                  <input
                    type="text"
                    value={formRef}
                    onChange={(e) => setFormRef(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2 tabular-nums focus:border-[#AA771C] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-xl bg-[#FAF8F5] p-3 text-[11px] text-[#6E675F] tabular-nums">
                معادل تومانی لحظه‌ای:{' '}
                <strong className="text-[#111318]">
                  {formatToman(Math.round((parseFloat(formGrams) || 0) * currentGram18k))}
                </strong>
              </div>

              <div>
                <label className="block font-bold text-[#111318] mb-1">شرح سند</label>
                <input
                  type="text"
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="مثال: تحویل شمش آبشده با برگه ری‌گیری بازار بزرگ"
                  className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2 focus:border-[#AA771C] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#EAE3D5] px-4 py-2 font-medium text-[#6E675F]"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gold-gradient px-4 py-2 font-bold text-white hover:bg-[#9A722C]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  ثبت سند در دفتر
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
