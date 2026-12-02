'use client';

import React, { useState } from 'react';
import type { SalesSeriesPoint } from '@/src/types/solgi';
import { toPersianDigits } from '@/src/lib/pricing';

interface SalesAnalyticsChartProps {
  dataByRange: Record<'7d' | '30d' | 'quarter', SalesSeriesPoint[]>;
}

export function SalesAnalyticsChart({ dataByRange }: SalesAnalyticsChartProps) {
  const [range, setRange] = useState<'7d' | '30d' | 'quarter'>('7d');
  const [metric, setMetric] = useState<'goldGrams' | 'tomanBillions'>('goldGrams');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const series = dataByRange[range];
  const values = series.map((d) => (metric === 'goldGrams' ? d.goldGrams : d.tomanBillions));
  const maxVal = Math.max(...values, 1);
  const niceMax = Math.ceil(maxVal * 1.15);

  const chartWidth = 680;
  const chartHeight = 235;
  const padTop = 18;
  const padBottom = 34;
  const padX = 36;
  const innerWidth = chartWidth - padX * 2;
  const innerHeight = chartHeight - padTop - padBottom;

  const points = series.map((item, index) => {
    const x =
      series.length === 1
        ? padX + innerWidth / 2
        : padX + (index / (series.length - 1)) * innerWidth;
    const rawVal = metric === 'goldGrams' ? item.goldGrams : item.tomanBillions;
    const y = padTop + innerHeight - (rawVal / niceMax) * innerHeight;
    return { x, y, item, rawVal };
  });

  const linePath = points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
          padTop + innerHeight
        ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + innerHeight).toFixed(1)} Z`
      : '';

  const gridLevels = [0, 0.25, 0.5, 0.75, 1];
  const activePoint = hoveredIndex !== null ? points[hoveredIndex] : points[points.length - 1];

  return (
    <div className="rounded-2xl border border-[#EAE3D5] bg-white p-5 shadow-warm-card">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-[16px] font-bold text-[#111318]">تحلیل فروش عمده و حجم طلا</h2>
          <p className="mt-0.5 text-xs text-[#6E675F]">
            روند سفارش‌های قفل‌شده بر اساس وزن طلای ۱۸ عیار و ارزش ریالی
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg bg-[#FAF8F5] p-1 border border-[#EAE3D5]">
            <button
              type="button"
              onClick={() => setMetric('goldGrams')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                metric === 'goldGrams'
                  ? 'bg-white text-[#111318] shadow-xs font-bold'
                  : 'text-[#6E675F] hover:text-[#111318]'
              }`}
            >
              وزن طلا (گرم)
            </button>
            <button
              type="button"
              onClick={() => setMetric('tomanBillions')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                metric === 'tomanBillions'
                  ? 'bg-white text-[#111318] shadow-xs font-bold'
                  : 'text-[#6E675F] hover:text-[#111318]'
              }`}
            >
              ارزش (میلیارد تومان)
            </button>
          </div>

          <select
            aria-label="بازه زمانی نمودار"
            value={range}
            onChange={(e) => {
              setRange(e.target.value as '7d' | '30d' | 'quarter');
              setHoveredIndex(null);
            }}
            className="rounded-lg border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#111318] focus:border-[#C59B27] focus:outline-none"
          >
            <option value="7d">۷ روز اخیر</option>
            <option value="30d">۳۰ روز اخیر</option>
            <option value="quarter">گزارش شش‌ماهه</option>
          </select>
        </div>
      </div>

      {/* Live readout strip */}
      {activePoint && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EAE3D5]/70 bg-[#FAF8F5] px-3.5 py-2 text-xs">
          <div className="flex items-center gap-2 text-[#6E675F]">
            <span className="font-bold text-[#111318]">{activePoint.item.label}</span>
            <span aria-hidden="true">·</span>
            <span>{toPersianDigits(activePoint.item.ordersCount)} فاکتور ثبت‌شده</span>
          </div>
          <div className="flex items-center gap-4 tabular-nums">
            <span className="font-bold text-[#AA771C]">
              {toPersianDigits(activePoint.item.goldGrams.toLocaleString('en-US'))} گرم ۱۸ عیار
            </span>
            <span aria-hidden="true" className="text-[#D8CEBC]">|</span>
            <span className="font-medium text-[#111318]">
              {toPersianDigits(activePoint.item.tomanBillions.toFixed(2))} میلیارد تومان
            </span>
          </div>
        </div>
      )}

      {/* Responsive Crisp SVG Area Chart */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-[230px] min-w-[460px]"
          role="img"
          aria-label="نمودار روند فروش طلا"
        >
          <defs>
            <linearGradient id="solgiGoldArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines & Y-Axis Labels */}
          {gridLevels.map((lvl) => {
            const y = padTop + innerHeight - lvl * innerHeight;
            const labelVal = niceMax * lvl;
            return (
              <g key={lvl}>
                <line
                  x1={padX}
                  y1={y}
                  x2={chartWidth - padX}
                  y2={y}
                  stroke="#EAE3D5"
                  strokeDasharray={lvl === 0 ? undefined : '4 4'}
                  strokeWidth="1"
                />
                <text
                  x={chartWidth - padX + 8}
                  y={y + 4}
                  textAnchor="start"
                  className="fill-[#9B9287] text-[10px] tabular-nums"
                >
                  {toPersianDigits(
                    metric === 'goldGrams' ? Math.round(labelVal) : labelVal.toFixed(1)
                  )}
                </text>
              </g>
            );
          })}

          {/* Area Fill & Stroke Line */}
          <path d={areaPath} fill="url(#solgiGoldArea)" />
          <path
            d={linePath}
            fill="none"
            stroke="#C59B27"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Data Points */}
          {points.map((pt, idx) => {
            const isHovered = hoveredIndex === idx;
            return (
              <g
                key={pt.item.label}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="cursor-pointer"
              >
                {isHovered && (
                  <line
                    x1={pt.x}
                    y1={padTop}
                    x2={pt.x}
                    y2={padTop + innerHeight}
                    stroke="#B48A3E"
                    strokeOpacity="0.35"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 6 : 4}
                  fill="#FFFFFF"
                  stroke="#B48A3E"
                  strokeWidth={isHovered ? 3 : 2.4}
                />
                <circle cx={pt.x} cy={pt.y} r="18" fill="transparent" />
                <text
                  x={pt.x}
                  y={chartHeight - 10}
                  textAnchor="middle"
                  className={`text-[11px] ${
                    isHovered ? 'fill-[#0F172A] font-bold' : 'fill-[#64748B]'
                  }`}
                >
                  {pt.item.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
