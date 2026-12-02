'use client';

import React, { useMemo, useState } from 'react';
import { Download, ShieldCheck } from 'lucide-react';
import { useSolgiStore } from '@/src/context/SolgiStoreContext';
import { ROLE_LABELS, toPersianDigits } from '@/src/lib/pricing';
import type { AuditAction } from '@/src/types/solgi';

const ACTION_LABELS: Record<AuditAction, string> = {
  RATE_OVERRIDE: 'تغییر دستی مظنه طلا',
  CIRCUIT_BREAKER_TOGGLE: 'توقف / بازگشایی اضطراری بازار',
  WAGE_RULE_UPDATED: 'ویرایش ماتریس اجرت پلکانی',
  KYC_STATUS_CHANGED: 'تغییر وضعیت احراز هویت (KYC)',
  ORDER_STATUS_CHANGED: 'ثبت / تغییر وضعیت سفارش',
  COMMISSION_SETTLED: 'تسویه پورسانت کیفی',
  PRODUCT_CREATED: 'افزودن محصول کاتالوگ',
};

export default function AuditLogsPage() {
  const { auditLogs, pushToast } = useSolgiStore();
  const [actionFilter, setActionFilter] = useState<AuditAction | 'ALL'>('ALL');

  const filteredLogs = useMemo(() => {
    if (actionFilter === 'ALL') return auditLogs;
    return auditLogs.filter((l) => l.action === actionFilter);
  }, [actionFilter, auditLogs]);

  const handleExportAuditCsv = () => {
    const headers = ['زمان', 'کاربر مجری', 'نوع رویداد', 'شرح', 'مقدار قبلی', 'مقدار جدید'];
    const rows = filteredLogs.map((l) => [
      l.shamsiTimestamp,
      l.actorName,
      ACTION_LABELS[l.action],
      l.summary,
      l.beforeValue ?? '-',
      l.afterValue ?? '-',
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'solgiprime-audit-logs.csv';
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ title: 'گزارش کامل لاگ‌های امنیتی دانلود شد', tone: 'success' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111318]">گزارشات و لاگ امنیتی (Audit Trail)</h1>
          <p className="mt-1 text-xs text-[#6E675F]">
            ثبت غیرقابل‌تغییر تمام ویرایش‌های مظنه طلا، درصد اجرت، تسویه پورسانت و تاییدهای KYC
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportAuditCsv}
          className="inline-flex items-center gap-2 rounded-xl border border-[#EAE3D5] bg-white px-4 py-2.5 text-xs font-bold text-[#111318] hover:border-[#AA771C] transition-colors whitespace-nowrap"
        >
          <Download className="h-4 w-4 text-[#AA771C]" />
          خروجی CSV امنیتی
        </button>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE3D5] bg-white p-3.5">
        <div className="flex items-center gap-2 text-xs text-[#6E675F]">
          <ShieldCheck className="h-4 w-4 text-[#AA771C]" />
          <span>مجموع رویدادهای ثبت‌شده:</span>
          <strong className="text-[#111318] tabular-nums">
            {toPersianDigits(filteredLogs.length)} رکورد
          </strong>
        </div>

        <select
          aria-label="فیلتر نوع رویداد امنیتی"
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value as AuditAction | 'ALL')}
          className="rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2 text-xs text-[#111318] focus:border-[#AA771C] focus:outline-none"
        >
          <option value="ALL">همه رویدادهای امنیتی</option>
          {Object.entries(ACTION_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* Audit Log Table */}
      <section className="rounded-2xl border border-[#EAE3D5] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-[#FAF8F5] text-[#6E675F] border-b border-[#EAE3D5]">
              <tr>
                <th className="px-5 py-3.5 text-start font-medium">زمان ثبت (شمسی)</th>
                <th className="px-4 py-3.5 text-start font-medium">مجری عملیات</th>
                <th className="px-4 py-3.5 text-start font-medium">نوع رویداد</th>
                <th className="px-4 py-3.5 text-start font-medium">شرح دقیق</th>
                <th className="px-5 py-3.5 text-start font-medium">تغییر مقدار (قبل ← بعد)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EEE4]">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#FAF8F5]/70">
                  <td className="px-5 py-3.5 text-[#6E675F] tabular-nums whitespace-nowrap">
                    {log.shamsiTimestamp}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="font-bold text-[#111318]">{log.actorName}</div>
                    <div className="text-[10px] text-[#6E675F]">{ROLE_LABELS[log.actorRole]}</div>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[#AA771C] whitespace-nowrap">
                    {ACTION_LABELS[log.action]}
                  </td>
                  <td className="px-4 py-3.5 text-[#111318]">{log.summary}</td>
                  <td className="px-5 py-3.5 tabular-nums whitespace-nowrap">
                    {log.beforeValue || log.afterValue ? (
                      <div className="flex items-center gap-1.5 text-[11px]">
                        {log.beforeValue && (
                          <span className="text-[#94A3B8] line-through">{log.beforeValue}</span>
                        )}
                        {log.beforeValue && log.afterValue && (
                          <span className="text-[#6E675F]">←</span>
                        )}
                        {log.afterValue && (
                          <span className="font-bold text-[#111318]">{log.afterValue}</span>
                        )}
                      </div>
                    ) : (
                      <span className="text-[#94A3B8]">—</span>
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
