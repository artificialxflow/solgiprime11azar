'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import type { GoldCategory, StockStatus } from '@/src/types/solgi';
import { CATEGORY_LABELS, STOCK_STATUS_LABELS, toPersianDigits } from '@/src/lib/pricing';

interface WatermarkedProductImageProps {
  src: string;
  alt: string;
  sku: string;
  category: GoldCategory;
  stockStatus: StockStatus;
  viewerName: string;
  viewerPhone: string;
  className?: string;
}

export function WatermarkedProductImage({
  src,
  alt,
  sku,
  category,
  stockStatus,
  viewerName,
  viewerPhone,
  className = '',
}: WatermarkedProductImageProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const stockBadgeLabel =
    stockStatus === 'IN_VAULT'
      ? 'موجود در گاوصندوق'
      : stockStatus === 'LOW_STOCK'
      ? 'موجودی محدود گاوصندوق'
      : 'سفارش ساخت ۳ روزه';

  return (
    <div
      className={`relative overflow-hidden select-none bg-gradient-to-br from-[#1B1F27] via-[#26221B] to-[#111318] ${className}`}
      onContextMenu={(e) => e.preventDefault()}
    >
      {!imgFailed ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          draggable={false}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#231F18] via-[#17191F] to-[#111318]">
          <div className="h-14 w-14 rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 flex items-center justify-center text-[#E5C35B] font-bold text-sm">
            ۷۵۰
          </div>
          <span className="mt-3 text-xs font-bold text-[#FBF6E8]">
            {CATEGORY_LABELS[category]}
          </span>
          <span className="mt-0.5 text-[10px] text-[#D4AF37]/80 tabular-nums">
            {sku} · {STOCK_STATUS_LABELS[stockStatus]}
          </span>
        </div>
      )}

      {/* Subtle warm vignette scrim to preserve contrast for top/bottom badges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111318]/65 via-transparent to-[#111318]/35"
      />

      {/* Delicate, Non-Obstructive Diagonal Confidentiality Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden opacity-[0.22]"
      >
        <div className="-rotate-[24deg] flex flex-col gap-7 select-none">
          {[0, 1].map((row) => (
            <div
              key={row}
              className="flex items-center justify-center gap-8 whitespace-nowrap text-[11px] font-bold tracking-wide text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]"
            >
              <span>سلگی پرایم • محرمانه</span>
              <span>سلگی پرایم • محرمانه</span>
            </div>
          ))}
        </div>
      </div>

      {/* Top Overlay: SKU Badge + Stock Status Badge */}
      <div className="pointer-events-none absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-2">
        <span className="rounded-lg bg-[#111318]/80 border border-[#D4AF37]/35 px-2.5 py-1 text-[10px] font-bold text-[#F3D97E] backdrop-blur-xs tabular-nums">
          {sku}
        </span>

        <span
          className={`rounded-lg px-2.5 py-1 text-[10px] font-bold backdrop-blur-xs ${
            stockStatus === 'IN_VAULT'
              ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/35'
              : stockStatus === 'LOW_STOCK'
              ? 'bg-amber-950/85 text-amber-200 border border-amber-500/40'
              : 'bg-[#111318]/80 text-[#FAF8F5] border border-white/20'
          }`}
        >
          {stockBadgeLabel}
        </span>
      </div>

      {/* Subtle Bottom Confidentiality Viewer Signature */}
      <div className="pointer-events-none absolute bottom-2 inset-x-2.5 flex items-center justify-between text-[10px] text-white/80 tabular-nums">
        <span className="truncate max-w-[65%]">
          مشاهده‌کننده: {viewerName} ({toPersianDigits(viewerPhone)})
        </span>
        <span className="font-bold text-[#F3D97E]">۱۸ عیار · ۷۵۰</span>
      </div>
    </div>
  );
}
