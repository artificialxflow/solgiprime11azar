'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Award, Briefcase, CheckCircle2, Send, Users } from 'lucide-react';
import { useSolgiStore } from '@/src/context/SolgiStoreContext';
import {
  formatGrams,
  formatPercent,
  formatToman,
  SETTLEMENT_LABELS,
  toPersianDigits,
} from '@/src/lib/pricing';

export default function CommissionsPage() {
  const {
    activeUser,
    users,
    commissions,
    updateCommissionStatus,
  } = useSolgiStore();

  const isManager = activeUser.role === 'SALES_MANAGER' || activeUser.role === 'SUPER_ADMIN';

  const marketers = useMemo(
    () =>
      activeUser.role === 'MARKETER'
        ? users.filter((u) => u.id === activeUser.id)
        : users.filter((u) => u.role === 'MARKETER'),
    [activeUser.id, activeUser.role, users]
  );

  const visibleCommissions = useMemo(
    () =>
      activeUser.role === 'MARKETER'
        ? commissions.filter((c) => c.marketerId === activeUser.id)
        : commissions,
    [activeUser.id, activeUser.role, commissions]
  );

  const summary = useMemo(() => {
    return visibleCommissions.reduce(
      (acc, c) => {
        if (c.settlementStatus === 'SETTLED') {
          acc.settledGold += c.commissionGoldGrams;
          acc.settledToman += c.commissionToman;
        } else {
          acc.pendingGold += c.commissionGoldGrams;
          acc.pendingToman += c.commissionToman;
        }
        return acc;
      },
      { pendingGold: 0, pendingToman: 0, settledGold: 0, settledToman: 0 }
    );
  }, [visibleCommissions]);

  const totalBagGrams = marketers.reduce((acc, m) => acc + m.sampleBagGrams, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111318]">پورتال کیفی‌ها، کیف نمونه و پورسانت</h1>
          <p className="mt-1 text-xs text-[#6E675F]">
            محاسبه خودکار و لحظه‌ای پورسانت بر اساس هر فاکتور عمده به صورت دوگانه (گرم ۱۸ عیار + تومان)
          </p>
        </div>

        <Link
          href="/catalog"
          prefetch
          className="inline-flex items-center gap-2 rounded-xl bg-gold-gradient px-4 py-2.5 text-xs font-bold text-white hover:bg-[#9A722C] transition-colors whitespace-nowrap"
        >
          ثبت سفارش به نمایندگی از مشتری
        </Link>
      </div>

      {/* Top 3 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 tabular-nums">
        <div className="rounded-2xl border border-[#EAE3D5] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6E675F]">پورسانت قابل برداشت / در جریان</span>
            <Award className="h-5 w-5 text-[#AA771C]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#AA771C]">
            {formatGrams(summary.pendingGold, 3)}
          </p>
          <p className="mt-1 text-xs text-[#111318] font-medium">
            {formatToman(summary.pendingToman)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE3D5] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6E675F]">پورسانت تسویه‌شده</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#111318]">
            {formatGrams(summary.settledGold, 3)}
          </p>
          <p className="mt-1 text-xs text-emerald-700 font-medium">
            {formatToman(summary.settledToman)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE3D5] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6E675F]">جمع موجودی کیف نمونه (امانت کارگاه)</span>
            <Briefcase className="h-5 w-5 text-[#111318]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#111318]">
            {formatGrams(totalBagGrams, 1)}
          </p>
          <p className="mt-1 text-xs text-[#6E675F]">
            در اختیار {toPersianDigits(marketers.length)} کیفی فعال مجموعه
          </p>
        </div>
      </div>

      {/* Marketers & Assigned Jewelers Overview */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {marketers.map((mkt) => {
          const assigned = users.filter((u) => u.assignedMarketerId === mkt.id);
          return (
            <div
              key={mkt.id}
              className="rounded-2xl border border-[#EAE3D5] bg-white p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-[#111318]">{mkt.fullName}</h2>
                  <p className="text-xs text-[#6E675F] mt-0.5">
                    {mkt.shopName} · {toPersianDigits(mkt.phone)}
                  </p>
                </div>
                <div className="text-end tabular-nums">
                  <span className="text-[11px] text-[#6E675F] block">وزن کیف نمونه</span>
                  <span className="text-sm font-bold text-[#AA771C]">
                    {formatGrams(mkt.sampleBagGrams, 1)}
                  </span>
                </div>
              </div>

              <div className="border-t border-[#F3EEE4] pt-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#111318] mb-2">
                  <Users className="h-3.5 w-3.5 text-[#AA771C]" />
                  طلافروشی‌های تحت پوشش ({toPersianDigits(assigned.length)})
                </div>
                <div className="space-y-2">
                  {assigned.map((client) => (
                    <div
                      key={client.id}
                      className="flex items-center justify-between rounded-xl bg-[#FAF8F5] px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-bold text-[#111318]">{client.shopName}</span>
                        <span className="ms-2 text-[11px] text-[#6E675F]">({client.city})</span>
                      </div>
                      <span
                        className={`text-[11px] font-bold ${
                          client.kycStatus === 'VERIFIED' ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {client.kycStatus === 'VERIFIED' ? 'تاییدشده' : 'در انتظار KYC'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Commissions Ledger Table */}
      <section className="rounded-2xl border border-[#EAE3D5] bg-white overflow-hidden">
        <div className="border-b border-[#EAE3D5] px-5 py-4">
          <h2 className="text-[15px] font-bold text-[#111318]">ریز پورسانت سفارش‌های ثبت‌شده</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-[#FAF8F5] text-[#6E675F] border-b border-[#EAE3D5]">
              <tr>
                <th className="px-5 py-3 text-start font-medium">کد سفارش</th>
                <th className="px-4 py-3 text-start font-medium">کیفی / بازاریاب</th>
                <th className="px-4 py-3 text-start font-medium">مشتری خریدار</th>
                <th className="px-4 py-3 text-start font-medium">وزن سفارش / درصد</th>
                <th className="px-4 py-3 text-start font-medium">پورسانت طلایی</th>
                <th className="px-4 py-3 text-start font-medium">پورسانت تومانی</th>
                <th className="px-4 py-3 text-start font-medium">وضعیت</th>
                <th className="px-5 py-3 text-start font-medium">اقدام</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EEE4] tabular-nums">
              {visibleCommissions.map((rec) => (
                <tr key={rec.id} className="hover:bg-[#FAF8F5]/70">
                  <td className="px-5 py-3.5 font-bold text-[#111318] whitespace-nowrap">
                    {rec.orderCode}
                    <div className="text-[10px] font-normal text-[#6E675F]">{rec.createdShamsiDate}</div>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#111318] whitespace-nowrap">
                    {rec.marketerName}
                  </td>
                  <td className="px-4 py-3.5 text-[#6E675F]">{rec.buyerShopName}</td>
                  <td className="px-4 py-3.5 text-[#6E675F] whitespace-nowrap">
                    {formatGrams(rec.orderNetGrams, 1)} · {formatPercent(rec.commissionPercent, 2)}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[#AA771C] whitespace-nowrap">
                    {formatGrams(rec.commissionGoldGrams, 3)}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[#111318] whitespace-nowrap">
                    {formatToman(rec.commissionToman)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`font-bold ${
                        rec.settlementStatus === 'SETTLED'
                          ? 'text-emerald-700'
                          : rec.settlementStatus === 'REQUESTED'
                          ? 'text-amber-700'
                          : 'text-[#111318]'
                      }`}
                    >
                      {SETTLEMENT_LABELS[rec.settlementStatus]}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    {rec.settlementStatus === 'ACCRUED' && (
                      <button
                        type="button"
                        onClick={() => updateCommissionStatus(rec.id, 'REQUESTED')}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#AA771C] bg-[#FBF6E8] px-2.5 py-1 text-[11px] font-bold text-[#9A722C] hover:bg-[#F3E6CA]"
                      >
                        <Send className="h-3 w-3" />
                        درخواست تسویه
                      </button>
                    )}
                    {rec.settlementStatus === 'REQUESTED' && isManager && (
                      <button
                        type="button"
                        onClick={() => updateCommissionStatus(rec.id, 'SETTLED')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        تایید و پرداخت
                      </button>
                    )}
                    {rec.settlementStatus === 'SETTLED' && (
                      <span className="text-[11px] text-emerald-700">
                        تسویه {rec.settledShamsiDate ?? 'انجام شد'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
