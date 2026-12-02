'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, ShieldAlert, ShieldCheck, UserCheck, XCircle } from 'lucide-react';
import { useSolgiStore } from '@/src/context/SolgiStoreContext';
import {
  formatGrams,
  KYC_LABELS,
  TIER_LABELS,
  toPersianDigits,
} from '@/src/lib/pricing';
import type { PricingTier } from '@/src/types/solgi';

export default function ClientsKycPage() {
  const {
    activeUser,
    users,
    updateUserKyc,
    updateUserTier,
    assignMarketer,
  } = useSolgiStore();

  const isManager = activeUser.role === 'SALES_MANAGER' || activeUser.role === 'SUPER_ADMIN';
  const [tab, setTab] = useState<'KYC' | 'JEWELERS' | 'MARKETERS'>('KYC');

  const marketers = useMemo(
    () => users.filter((u) => u.role === 'MARKETER'),
    [users]
  );

  const pendingKycUsers = useMemo(
    () => users.filter((u) => u.role === 'JEWELER' && u.kycStatus === 'PENDING'),
    [users]
  );

  const jewelers = useMemo(() => {
    const all = users.filter((u) => u.role === 'JEWELER');
    if (activeUser.role === 'MARKETER') {
      return all.filter((u) => u.assignedMarketerId === activeUser.id);
    }
    return all;
  }, [activeUser.id, activeUser.role, users]);

  const displayedUsers =
    tab === 'KYC' ? pendingKycUsers : tab === 'JEWELERS' ? jewelers : marketers;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111318]">مدیریت مشتریان، کیفی‌ها و احراز هویت (KYC)</h1>
          <p className="mt-1 text-xs text-[#6E675F]">
            بررسی جواز کسب طلافروشی‌ها، بازکردن دسترسی مشاهده اجرت ساخت و تعیین سطح تعرفه خریداران
          </p>
        </div>
      </div>

      {/* Segmented Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#EAE3D5] bg-white p-2">
        <button
          type="button"
          onClick={() => setTab('KYC')}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
            tab === 'KYC'
              ? 'bg-[#111318] text-white'
              : 'text-[#6E675F] hover:bg-[#FAF8F5] hover:text-[#111318]'
          }`}
        >
          صف تایید جواز کسب ({toPersianDigits(pendingKycUsers.length)})
        </button>
        <button
          type="button"
          onClick={() => setTab('JEWELERS')}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
            tab === 'JEWELERS'
              ? 'bg-[#111318] text-white'
              : 'text-[#6E675F] hover:bg-[#FAF8F5] hover:text-[#111318]'
          }`}
        >
          کسبه و طلافروشی‌ها ({toPersianDigits(jewelers.length)})
        </button>
        <button
          type="button"
          onClick={() => setTab('MARKETERS')}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
            tab === 'MARKETERS'
              ? 'bg-[#111318] text-white'
              : 'text-[#6E675F] hover:bg-[#FAF8F5] hover:text-[#111318]'
          }`}
        >
          کیفی‌ها و بازاریاب‌ها ({toPersianDigits(marketers.length)})
        </button>
      </div>

      {/* Directory Table */}
      <section className="rounded-2xl border border-[#EAE3D5] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-[#FAF8F5] text-[#6E675F] border-b border-[#EAE3D5]">
              <tr>
                <th className="px-5 py-3.5 text-start font-medium">نام فروشگاه و مالک</th>
                <th className="px-4 py-3.5 text-start font-medium">شماره جواز کسب / تماس</th>
                <th className="px-4 py-3.5 text-start font-medium">وضعیت احراز هویت</th>
                <th className="px-4 py-3.5 text-start font-medium">سطح تعرفه اجرت</th>
                {tab !== 'MARKETERS' && (
                  <th className="px-4 py-3.5 text-start font-medium">کیفی مسئول</th>
                )}
                <th className="px-4 py-3.5 text-start font-medium">
                  {tab === 'MARKETERS' ? 'موجودی کیف نمونه' : 'تراز طلایی'}
                </th>
                <th className="px-5 py-3.5 text-start font-medium">اقدام</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EEE4]">
              {displayedUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-[#6E675F]">
                    <UserCheck className="mx-auto h-8 w-8 text-emerald-500 mb-2" />
                    درخواست احراز هویت بررسی‌نشده‌ای در صف وجود ندارد.
                  </td>
                </tr>
              ) : (
                displayedUsers.map((client) => (
                  <tr key={client.id} className="hover:bg-[#FAF8F5]/70">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-[#111318]">{client.shopName}</div>
                      <div className="text-[11px] text-[#6E675F]">
                        {client.fullName} · {client.city}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 tabular-nums whitespace-nowrap">
                      <div className="font-bold text-[#111318]">
                        {client.tradeLicenseNumber ?? '—'}
                      </div>
                      <div className="text-[11px] text-[#6E675F]">
                        {toPersianDigits(client.phone)}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 font-bold ${
                          client.kycStatus === 'VERIFIED'
                            ? 'text-emerald-700'
                            : client.kycStatus === 'PENDING'
                            ? 'text-amber-700'
                            : 'text-rose-600'
                        }`}
                      >
                        {client.kycStatus === 'VERIFIED' ? (
                          <ShieldCheck className="h-3.5 w-3.5" />
                        ) : (
                          <ShieldAlert className="h-3.5 w-3.5" />
                        )}
                        {KYC_LABELS[client.kycStatus]}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {isManager && client.role === 'JEWELER' ? (
                        <select
                          aria-label="تغییر سطح اجرت مشتری"
                          value={client.pricingTier}
                          onChange={(e) =>
                            updateUserTier(client.id, e.target.value as PricingTier)
                          }
                          className="rounded-lg border border-[#EAE3D5] bg-[#FAF8F5] px-2.5 py-1.5 text-[11px] font-medium text-[#111318] focus:border-[#AA771C] focus:outline-none"
                        >
                          <option value="STANDARD_JEWELER">کسبه عادی (سطح ۱)</option>
                          <option value="VIP_JEWELER">عمده VIP (سطح ۲)</option>
                        </select>
                      ) : (
                        <span className="text-[#6E675F]">
                          {TIER_LABELS[client.pricingTier].split('(')[0]}
                        </span>
                      )}
                    </td>
                    {tab !== 'MARKETERS' && (
                      <td className="px-4 py-3.5">
                        {isManager ? (
                          <select
                            aria-label="تخصیص کیفی مسئول"
                            value={client.assignedMarketerId ?? ''}
                            onChange={(e) => assignMarketer(client.id, e.target.value)}
                            className="rounded-lg border border-[#EAE3D5] bg-[#FAF8F5] px-2.5 py-1.5 text-[11px] text-[#111318] focus:border-[#AA771C] focus:outline-none"
                          >
                            <option value="">خرید مستقیم (بدون کیفی)</option>
                            {marketers.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.fullName}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-[#6E675F]">
                            {marketers.find((m) => m.id === client.assignedMarketerId)?.fullName ??
                              'مستقیم'}
                          </span>
                        )}
                      </td>
                    )}
                    <td className="px-4 py-3.5 font-bold text-[#AA771C] tabular-nums whitespace-nowrap">
                      {tab === 'MARKETERS'
                        ? formatGrams(client.sampleBagGrams, 1)
                        : formatGrams(client.goldBalanceGrams, 2)}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {isManager && client.role === 'JEWELER' ? (
                        <div className="flex items-center gap-1.5">
                          {client.kycStatus !== 'VERIFIED' && (
                            <button
                              type="button"
                              onClick={() => updateUserKyc(client.id, 'VERIFIED')}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              تایید جواز و بازکردن اجرت
                            </button>
                          )}
                          {client.kycStatus === 'PENDING' && (
                            <button
                              type="button"
                              onClick={() => updateUserKyc(client.id, 'REJECTED')}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] font-medium text-rose-600 hover:bg-rose-50"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              رد
                            </button>
                          )}
                          {client.kycStatus === 'VERIFIED' && (
                            <button
                              type="button"
                              onClick={() => updateUserKyc(client.id, 'PENDING')}
                              className="rounded-lg border border-[#EAE3D5] px-2.5 py-1.5 text-[11px] text-[#6E675F] hover:border-amber-300 hover:text-amber-700"
                            >
                              تعلیق نمایش اجرت
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#94A3B8]">فعال</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
