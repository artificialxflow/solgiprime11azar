'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Eye,
  FileSpreadsheet,
  Plus,
  Printer,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useSolgiStore } from '@/src/context/SolgiStoreContext';
import {
  formatGrams,
  formatPercent,
  formatToman,
  ORDER_STATUS_LABELS,
  toPersianDigits,
} from '@/src/lib/pricing';
import type { Order, OrderStatus } from '@/src/types/solgi';
import { BrandLogo } from '@/components/BrandLogo';

const STATUS_TABS: Array<{ id: OrderStatus | 'ALL'; label: string }> = [
  { id: 'ALL', label: 'همه سفارشات' },
  { id: 'PENDING_APPROVAL', label: 'در انتظار تایید' },
  { id: 'IN_PRODUCTION', label: 'در خط تولید' },
  { id: 'READY_FOR_DISPATCH', label: 'آماده تحویل' },
  { id: 'DELIVERED', label: 'تحویل‌شده' },
];

export default function OrdersPage() {
  const {
    activeUser,
    orders,
    cart,
    setCartDrawerOpen,
    advanceOrderStatus,
    pushToast,
  } = useSolgiStore();

  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const visibleOrders = useMemo(() => {
    let base = orders;
    if (activeUser.role === 'JEWELER') {
      base = orders.filter((o) => o.buyerId === activeUser.id);
    } else if (activeUser.role === 'MARKETER') {
      base = orders.filter((o) => o.marketerId === activeUser.id);
    }
    if (statusFilter === 'ALL') return base;
    return base.filter((o) => o.status === statusFilter);
  }, [activeUser.id, activeUser.role, orders, statusFilter]);

  const activeOrderDetail = useMemo(
    () => (selectedOrder ? orders.find((o) => o.id === selectedOrder.id) ?? selectedOrder : null),
    [orders, selectedOrder]
  );

  const isManager = activeUser.role === 'SALES_MANAGER' || activeUser.role === 'SUPER_ADMIN';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111318]">سفارشات و فاکتورهای عمده</h1>
          <p className="mt-1 text-xs text-[#6E675F]">
            پیگیری فاکتورهای قفل‌شده با نمایش دوگانه وزن طلای ۱۸ عیار و مبلغ تومانی
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {cart.length > 0 && (
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#AA771C] bg-[#FBF6E8] px-4 py-2.5 text-xs font-bold text-[#9A722C] whitespace-nowrap"
            >
              <ShoppingBag className="h-4 w-4" />
              ادامه فاکتور قفل‌شده ({toPersianDigits(cart.length)})
            </button>
          )}
          <Link
            href="/catalog"
            prefetch
            className="inline-flex items-center gap-2 rounded-xl bg-gold-gradient px-4 py-2.5 text-xs font-bold text-white hover:bg-[#9A722C] transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            سفارش جدید از کاتالوگ
          </Link>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#EAE3D5] bg-white p-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              statusFilter === tab.id
                ? 'bg-[#111318] text-white'
                : 'text-[#6E675F] hover:bg-[#FAF8F5] hover:text-[#111318]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl border border-[#EAE3D5] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-[#FAF8F5] text-[#6E675F] border-b border-[#EAE3D5]">
              <tr>
                <th className="px-5 py-3.5 text-start font-medium">کد سفارش</th>
                <th className="px-4 py-3.5 text-start font-medium">خریدار / طلافروشی</th>
                <th className="px-4 py-3.5 text-start font-medium">نرخ ۱۸ عیار قفل‌شده</th>
                <th className="px-4 py-3.5 text-start font-medium">وزن تمام‌شده طلا</th>
                <th className="px-4 py-3.5 text-start font-medium">مبلغ کل تومانی</th>
                <th className="px-4 py-3.5 text-start font-medium">پیشرفت تولید</th>
                <th className="px-4 py-3.5 text-start font-medium">وضعیت</th>
                <th className="px-5 py-3.5 text-start font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EEE4]">
              {visibleOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-[#6E675F]">
                    <FileSpreadsheet className="mx-auto h-8 w-8 text-[#CBD5E1] mb-2" />
                    سفارشی در این وضعیت ثبت نشده است.
                  </td>
                </tr>
              ) : (
                visibleOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                    <td className="px-5 py-3.5 tabular-nums whitespace-nowrap">
                      <div className="font-bold text-[#111318]">{ord.orderCode}</div>
                      <div className="text-[11px] text-[#6E675F]">{ord.createdShamsiDate}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-[#111318]">{ord.buyerShopName}</div>
                      <div className="text-[11px] text-[#6E675F]">
                        {ord.buyerName} {ord.marketerName ? `· کیفی: ${ord.marketerName}` : ''}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 tabular-nums text-[#6E675F] whitespace-nowrap">
                      {formatToman(ord.lockedGram18kPrice)}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#AA771C] tabular-nums whitespace-nowrap">
                      {formatGrams(ord.totalGoldEquivGrams)}
                      <div className="text-[10px] font-normal text-[#6E675F]">
                        خالص {formatGrams(ord.netGoldGrams)} · اجرت {formatPercent(ord.effectiveAvgWagePct)}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#111318] tabular-nums whitespace-nowrap">
                      {formatToman(ord.totalTomanAmount)}
                    </td>
                    <td className="px-4 py-3.5 w-32">
                      <div className="flex items-center gap-2 tabular-nums">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F3EEE4]">
                          <div
                            className="h-full rounded-full bg-gold-gradient"
                            style={{ width: `${ord.productionProgressPct}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-[#6E675F]">
                          {toPersianDigits(ord.productionProgressPct)}٪
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`font-bold ${
                          ord.status === 'DELIVERED'
                            ? 'text-emerald-700'
                            : ord.status === 'CANCELLED'
                            ? 'text-rose-600'
                            : ord.status === 'PENDING_APPROVAL'
                            ? 'text-amber-700'
                            : 'text-[#111318]'
                        }`}
                      >
                        {ORDER_STATUS_LABELS[ord.status]}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(ord)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#EAE3D5] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#111318] hover:border-[#AA771C]"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#AA771C]" />
                        فاکتور
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Wholesale Dual Gold + Toman Invoice Detail Modal */}
      {activeOrderDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/45 p-4 backdrop-blur-[2px]">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EAE3D5] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#EAE3D5] pb-4">
              <div className="space-y-1">
                <BrandLogo variant="light" size="sm" />
                <p className="text-xs text-[#6E675F] pt-1">
                  فاکتور رسمی سفارش عمده طلای ۱۸ عیار (۷۵۰) — شماره{' '}
                  <strong className="text-[#111318] tabular-nums">{activeOrderDetail.orderCode}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1.5 text-[#6E675F] hover:bg-[#FAF8F5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Metadata Grid */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-xl bg-[#FAF8F5] p-4 text-xs">
              <div>
                <span className="text-[#6E675F] block">خریدار / گالری</span>
                <span className="font-bold text-[#111318] mt-0.5 block">
                  {activeOrderDetail.buyerShopName}
                </span>
                <span className="text-[11px] text-[#6E675F]">{activeOrderDetail.buyerName}</span>
              </div>
              <div>
                <span className="text-[#6E675F] block">نرخ قفل‌شده زمان ثبت</span>
                <span className="font-bold text-[#111318] mt-0.5 block tabular-nums">
                  ۱۸ عیار: {formatToman(activeOrderDetail.lockedGram18kPrice)}
                </span>
                <span className="text-[11px] text-[#6E675F] tabular-nums">
                  مظنه: {formatToman(activeOrderDetail.lockedMazanneh)}
                </span>
              </div>
              <div>
                <span className="text-[#6E675F] block">وضعیت و تاریخ</span>
                <span className="font-bold text-[#AA771C] mt-0.5 block">
                  {ORDER_STATUS_LABELS[activeOrderDetail.status]}
                </span>
                <span className="text-[11px] text-[#6E675F] tabular-nums">
                  {activeOrderDetail.createdShamsiDate}
                </span>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="mt-4 overflow-x-auto rounded-xl border border-[#EAE3D5]">
              <table className="w-full text-start text-xs">
                <thead className="bg-[#FAF8F5] text-[#6E675F] border-b border-[#EAE3D5]">
                  <tr>
                    <th className="px-3.5 py-2.5 text-start font-medium">شرح کالا</th>
                    <th className="px-3 py-2.5 text-start font-medium">وزن خالص</th>
                    <th className="px-3 py-2.5 text-start font-medium">اجرت</th>
                    <th className="px-3 py-2.5 text-start font-medium">وزن تمام‌شده</th>
                    <th className="px-3.5 py-2.5 text-start font-medium">جمع تومانی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EEE4] tabular-nums">
                  {activeOrderDetail.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3.5 py-2.5">
                        <div className="font-bold text-[#111318]">{item.productTitle}</div>
                        <div className="text-[10px] text-[#6E675F]">
                          {item.productSku} · {toPersianDigits(item.quantityPieces)} عدد
                        </div>
                      </td>
                      <td className="px-3 py-2.5">{formatGrams(item.netWeightGrams)}</td>
                      <td className="px-3 py-2.5 text-[#AA771C] font-bold">
                        {formatPercent(item.appliedWagePercent)}
                      </td>
                      <td className="px-3 py-2.5 font-bold text-[#111318]">
                        {formatGrams(item.goldEquivGrams)}
                      </td>
                      <td className="px-3.5 py-2.5 font-bold text-[#111318]">
                        {formatToman(item.lineTomanTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Dual Grand Totals */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-[#D4AF37] bg-[#FBF6E8] p-4 tabular-nums">
              <div>
                <span className="text-xs text-[#6E675F] block">جمع کل حساب طلایی (وزن ۱۸ عیار با اجرت)</span>
                <span className="text-lg font-bold text-[#9A722C]">
                  {formatGrams(activeOrderDetail.totalGoldEquivGrams)}
                </span>
              </div>
              <div className="sm:border-s sm:border-[#D4AF37] sm:ps-4">
                <span className="text-xs text-[#6E675F] block">جمع کل حساب ریالی / تومانی</span>
                <span className="text-lg font-bold text-[#111318]">
                  {formatToman(activeOrderDetail.totalTomanAmount)}
                </span>
              </div>
            </div>

            {activeOrderDetail.notes && (
              <p className="mt-3 text-xs text-[#6E675F]">
                <strong className="text-[#111318]">توضیحات سفارش:</strong> {activeOrderDetail.notes}
              </p>
            )}

            {/* Manager Workflow Actions & Print */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE3D5] pt-4">
              <button
                type="button"
                onClick={() => {
                  window.print();
                  pushToast({ title: 'پنجره چاپ فاکتور باز شد', tone: 'info' });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE3D5] px-3.5 py-2 text-xs font-bold text-[#111318] hover:bg-[#FAF8F5]"
              >
                <Printer className="h-4 w-4 text-[#6E675F]" />
                چاپ فاکتور رسمی
              </button>

              {isManager && activeOrderDetail.status !== 'DELIVERED' && activeOrderDetail.status !== 'CANCELLED' && (
                <div className="flex flex-wrap items-center gap-2">
                  {activeOrderDetail.status === 'PENDING_APPROVAL' && (
                    <button
                      type="button"
                      onClick={() => advanceOrderStatus(activeOrderDetail.id, 'IN_PRODUCTION')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gold-gradient px-3.5 py-2 text-xs font-bold text-white hover:bg-[#9A722C]"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      تایید و ارسال به خط تولید
                    </button>
                  )}
                  {activeOrderDetail.status === 'IN_PRODUCTION' && (
                    <button
                      type="button"
                      onClick={() => advanceOrderStatus(activeOrderDetail.id, 'READY_FOR_DISPATCH')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#111318] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E293B]"
                    >
                      تکمیل تولید و آماده تحویل
                    </button>
                  )}
                  {activeOrderDetail.status === 'READY_FOR_DISPATCH' && (
                    <button
                      type="button"
                      onClick={() => advanceOrderStatus(activeOrderDetail.id, 'DELIVERED')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      ثبت تحویل نهایی به خریدار
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => advanceOrderStatus(activeOrderDetail.id, 'CANCELLED')}
                    className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    لغو
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
