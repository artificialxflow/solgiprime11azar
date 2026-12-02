'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Filter,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useSolgiStore } from '@/src/context/SolgiStoreContext';
import { DEMO_PERSONA_IDS } from '@/src/data/seed';
import { WatermarkedProductImage } from '@/components/WatermarkedProductImage';
import {
  calculateWholesaleLine,
  CATEGORY_LABELS,
  formatGrams,
  formatPercent,
  formatToman,
  TIER_LABELS,
  toPersianDigits,
} from '@/src/lib/pricing';
import type { GoldCategory, OrderUnit, Product, StockStatus } from '@/src/types/solgi';

const CATEGORIES: Array<{ id: GoldCategory | 'ALL'; label: string }> = [
  { id: 'ALL', label: 'همه دسته‌ها' },
  { id: 'BANGLE', label: 'النگو' },
  { id: 'SERVICE', label: 'سرویس کامل' },
  { id: 'CHAIN', label: 'زنجیر' },
  { id: 'RING', label: 'انگشتر' },
  { id: 'BRACELET', label: 'دستبند' },
  { id: 'HALF_SET', label: 'نیم‌ست' },
  { id: 'EARRING', label: 'گوشواره' },
];

export default function CatalogPage() {
  const {
    activeUser,
    canViewWages,
    switchPersona,
    products,
    wageRules,
    currentGram18k,
    isMarketFrozen,
    addToCart,
    addProduct,
  } = useSolgiStore();

  const [selectedCategory, setSelectedCategory] = useState<GoldCategory | 'ALL'>('ALL');
  const [stockFilter, setStockFilter] = useState<StockStatus | 'ALL'>('ALL');
  const [weightClassFilter, setWeightClassFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  const [qtyByProduct, setQtyByProduct] = useState<Record<string, number>>({});
  const [unitByProduct, setUnitByProduct] = useState<Record<string, OrderUnit>>({});

  // Manager "Add Product" Modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSku, setNewSku] = useState('SP-NEW-8100');
  const [newCategory, setNewCategory] = useState<GoldCategory>('SERVICE');
  const [newWeight, setNewWeight] = useState('24.5');
  const [newWage, setNewWage] = useState('7.4');
  const [newStock, setNewStock] = useState<StockStatus>('IN_VAULT');
  const [newVaultQty, setNewVaultQty] = useState('10');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== 'ALL' && p.category !== selectedCategory) return false;
      if (stockFilter !== 'ALL' && p.stockStatus !== stockFilter) return false;
      if (weightClassFilter !== 'ALL' && p.weightClass !== weightClassFilter) return false;
      if (q && !p.title.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [products, search, selectedCategory, stockFilter, weightClassFilter]);

  const roleWageHeading =
    activeUser.role === 'SALES_MANAGER'
      ? 'اجرت کارخانه + حاشیه سود'
      : activeUser.role === 'MARKETER'
      ? 'نرخ پایه بازاریاب'
      : 'اجرت مغازه‌دار (شما)';

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const weightNum = Math.max(1, parseFloat(newWeight) || 10);
    const wageNum = Math.max(1.5, parseFloat(newWage) || 6);
    const qtyNum = Math.max(0, parseInt(newVaultQty, 10) || 0);

    addProduct({
      sku: newSku.trim() || `SP-CUS-${Date.now().toString().slice(-4)}`,
      title: newTitle.trim(),
      category: newCategory,
      karat: 750,
      approxWeightGrams: weightNum,
      weightClass: weightNum < 12 ? 'سبک' : weightNum < 30 ? 'متوسط' : 'سنگین',
      orderUnit: 'GRAM',
      baseWagePercent: wageNum,
      stockStatus: newStock,
      vaultQuantity: newStock === 'MADE_TO_ORDER' ? 0 : qtyNum,
      vaultWeightGrams: newStock === 'MADE_TO_ORDER' ? 0 : Number((qtyNum * weightNum).toFixed(2)),
      imagePath: '/images/products/royal-service-750.jpg',
      description: 'محصول جدید اضافه‌شده توسط مدیریت فروش سلگی پرایم — استاندارد عیار ۷۵۰.',
      isFeatured: false,
    });

    setNewTitle('');
    setAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#AA771C]">
            کاتالوگ محرمانه بنکداری · نمایش ویژه {TIER_LABELS[activeUser.pricingTier]}
          </span>
          <h1 className="mt-0.5 text-2xl font-bold text-[#111318]">کاتالوگ عمده طلای ۱۸ عیار</h1>
          <p className="mt-1 text-xs text-[#6E675F]">
            حالت نمایش اجرت فعال:{' '}
            <strong className="text-[#111318]">{roleWageHeading}</strong> · نرخ لحظه‌ای هر گرم:{' '}
            <strong className="text-[#AA771C] tabular-nums">{formatToman(currentGram18k)}</strong>
          </p>
        </div>

        {activeUser.role === 'SALES_MANAGER' && (
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-gold-gradient px-4 py-2.5 text-xs font-bold text-white shadow-[0_4px_14px_rgba(170,119,28,0.28)] transition-all whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            افزودن محصول جدید به کاتالوگ
          </button>
        )}
      </div>

      {/* KYC Gate Banner when Jeweler is Unverified */}
      {!canViewWages && (
        <div className="rounded-2xl border border-amber-300/70 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-amber-950">
                نمایش اجرت ساخت و ثبت سفارش پس از تایید احراز هویت (KYC) فعال می‌شود
              </h2>
              <p className="mt-0.5 text-xs text-amber-900/80">
                به منظور محرمانگی نرخ‌های عمده‌فروشی سلگی پرایم، درصد اجرت ساخت فقط برای طلافروشان دارای جواز کسب تاییدشده نمایش داده می‌شود.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => switchPersona(DEMO_PERSONA_IDS.JEWELER_VERIFIED)}
            className="rounded-xl bg-[#111318] px-3.5 py-2 text-xs font-bold text-[#F3D97E] hover:bg-[#1B1F27] whitespace-nowrap"
          >
            ورود به نمای طلافروش تاییدشده (دمو)
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="rounded-2xl border border-[#EAE3D5] bg-white p-4 shadow-warm-card space-y-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                selectedCategory === cat.id
                  ? 'bg-[#111318] text-[#F3D97E]'
                  : 'bg-[#FAF8F5] text-[#6E675F] hover:text-[#111318] hover:bg-[#F3EEE4]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#F3EEE4]">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B9287]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو بر اساس عنوان یا کد SKU محصول..."
              className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] py-2 ps-9 pe-3 text-xs text-[#111318] focus:border-[#C59B27] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-[#AA771C]" />
            <select
              aria-label="فیلتر وضعیت موجودی"
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value as StockStatus | 'ALL')}
              className="rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2 text-xs text-[#111318] focus:border-[#C59B27] focus:outline-none"
            >
              <option value="ALL">همه وضعیت‌های موجودی</option>
              <option value="IN_VAULT">موجود در گاوصندوق</option>
              <option value="LOW_STOCK">موجودی محدود</option>
              <option value="MADE_TO_ORDER">سفارش ساخت ۳ روزه</option>
            </select>

            <select
              aria-label="فیلتر رده وزنی"
              value={weightClassFilter}
              onChange={(e) => setWeightClassFilter(e.target.value)}
              className="rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2 text-xs text-[#111318] focus:border-[#C59B27] focus:outline-none"
            >
              <option value="ALL">همه وزن‌ها</option>
              <option value="سبک">کارهای سبک</option>
              <option value="متوسط">وزن متوسط</option>
              <option value="سنگین">کارهای سنگین</option>
            </select>
          </div>
        </div>
      </div>

      {/* Luxury 18k Gold Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE3D5] bg-white py-16 text-center shadow-warm-card">
          <p className="text-sm font-bold text-[#111318]">محصولی با این فیلترها یافت نشد</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('ALL');
              setStockFilter('ALL');
              setWeightClassFilter('ALL');
              setSearch('');
            }}
            className="mt-3 text-xs font-bold text-[#AA771C] hover:underline"
          >
            پاک کردن فیلترها
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((product: Product) => {
            const unit = unitByProduct[product.id] ?? product.orderUnit;
            const qtyOrGrams =
              qtyByProduct[product.id] ??
              (unit === 'PIECE' ? 1 : product.approxWeightGrams);

            const netWeight =
              unit === 'PIECE'
                ? Number((qtyOrGrams * product.approxWeightGrams).toFixed(2))
                : Number(qtyOrGrams);

            const piecesCount =
              unit === 'PIECE'
                ? Math.max(1, Math.round(qtyOrGrams))
                : Math.max(1, Math.round(netWeight / product.approxWeightGrams));

            const pricing = calculateWholesaleLine({
              product,
              netWeightGrams: netWeight,
              gram18kPrice: currentGram18k,
              pricingTier: activeUser.pricingTier,
              wageRules,
            });

            // Role-specific factory/margin insight for Sales Manager
            const factoryBaseWage = Math.max(2.0, Number((product.baseWagePercent - 2.1).toFixed(1)));
            const wholesaleMargin = Number((product.baseWagePercent - factoryBaseWage).toFixed(1));

            return (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAE3D5] bg-white shadow-warm-card hover:border-[#C59B27] hover:shadow-[0_10px_28px_rgba(170,119,28,0.12)] transition-all duration-200"
              >
                {/* Realistic 18k Gold Studio Photo + Subtle Watermark + SKU & Stock Badges */}
                <WatermarkedProductImage
                  src={product.imagePath}
                  alt={product.title}
                  sku={product.sku}
                  category={product.category}
                  stockStatus={product.stockStatus}
                  viewerName={activeUser.fullName}
                  viewerPhone={activeUser.phone}
                  className="aspect-[4/3] w-full border-b border-[#EAE3D5]"
                />

                <div className="flex flex-1 flex-col p-4">
                  {/* Category & Weight Class */}
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#6E675F]">
                    <span>
                      {CATEGORY_LABELS[product.category]} · رده {product.weightClass}
                    </span>
                    <span className="tabular-nums font-medium text-[#AA771C]">
                      موجودی: {product.vaultQuantity > 0 ? `${toPersianDigits(product.vaultQuantity)} واحد` : 'تولید سفارشی'}
                    </span>
                  </div>

                  {/* Product Title */}
                  <h3 className="mt-1.5 text-[15px] font-bold text-[#111318] leading-snug">
                    {product.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E675F] line-clamp-2">
                    {product.description}
                  </p>

                  {/* Key B2B Specs Grid: Weight, Karat, and Dynamic Role-Based Wage */}
                  <div className="mt-4 rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] p-3 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                      <div className="rounded-lg bg-white border border-[#EAE3D5]/80 px-2.5 py-2">
                        <span className="block text-[10px] text-[#6E675F]">وزن تقریبی</span>
                        <span className="mt-0.5 block font-bold text-[#111318]">
                          {formatGrams(product.approxWeightGrams, 2)}
                        </span>
                      </div>
                      <div className="rounded-lg bg-white border border-[#EAE3D5]/80 px-2.5 py-2">
                        <span className="block text-[10px] text-[#6E675F]">عیار استاندارد</span>
                        <span className="mt-0.5 block font-bold text-[#111318]">
                          ۱۸ ({toPersianDigits(product.karat)})
                        </span>
                      </div>
                    </div>

                    {/* Dynamic Role-Based Wage Highlight */}
                    {canViewWages ? (
                      <div className="space-y-2 tabular-nums">
                        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D4AF37]/45 bg-[#FBF6E8] px-3 py-2">
                          <div className="text-[11px] font-bold text-[#AA771C]">
                            {activeUser.role === 'SALES_MANAGER'
                              ? 'اجرت کارخانه + حاشیه سود'
                              : activeUser.role === 'MARKETER'
                              ? 'نرخ پایه بازاریاب'
                              : 'اجرت شما (مغازه‌دار)'}
                          </div>
                          <div className="flex items-center gap-1.5">
                            {activeUser.role === 'SALES_MANAGER' ? (
                              <span className="rounded-full bg-[#111318] px-2.5 py-0.5 text-xs font-bold text-[#F3D97E]">
                                {formatPercent(factoryBaseWage)} + {formatPercent(wholesaleMargin)}
                              </span>
                            ) : (
                              <>
                                {pricing.effectiveWagePercent < product.baseWagePercent && (
                                  <span className="text-[10px] text-[#9B9287] line-through">
                                    {formatPercent(product.baseWagePercent)}
                                  </span>
                                )}
                                <span className="rounded-full bg-gold-gradient px-2.5 py-0.5 text-xs font-bold text-white shadow-xs">
                                  {formatPercent(pricing.effectiveWagePercent)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        {activeUser.role === 'MARKETER' && (
                          <div className="flex items-center justify-between px-1 text-[11px] text-emerald-700 font-bold">
                            <span>پورسانت لحظه‌ای شما ({formatPercent(pricing.commissionPercent, 2)}):</span>
                            <span>
                              {formatGrams(pricing.commissionGoldGrams, 3)} · {formatToman(pricing.commissionToman)}
                            </span>
                          </div>
                        )}

                        {/* Dual 18k Weight & Toman Quote */}
                        <div className="border-t border-[#EAE3D5] pt-2 flex items-center justify-between text-xs px-0.5">
                          <span className="font-bold text-[#AA771C]">
                            وزن تمام‌شده: {formatGrams(pricing.goldEquivGrams)}
                          </span>
                          <span className="font-bold text-[#111318]">
                            {formatToman(pricing.tomanTotal)}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
                        <span className="inline-flex items-center gap-1.5 font-bold">
                          <Lock className="h-3.5 w-3.5" />
                          اجرت و قیمت محرمانه
                        </span>
                        <span className="text-[11px] text-amber-800">نیازمند تایید KYC</span>
                      </div>
                    )}
                  </div>

                  {/* Order Unit Switch & Quantity Stepper + Metallic Gold Add to Cart */}
                  <div className="mt-4 pt-1 flex items-center gap-2">
                    <div className="inline-flex rounded-lg border border-[#EAE3D5] bg-[#FAF8F5] p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          setUnitByProduct((prev) => ({ ...prev, [product.id]: 'GRAM' }));
                          setQtyByProduct((prev) => ({
                            ...prev,
                            [product.id]: product.approxWeightGrams,
                          }));
                        }}
                        className={`rounded-md px-2 py-1 font-bold ${
                          unit === 'GRAM' ? 'bg-white text-[#111318] shadow-xs' : 'text-[#6E675F]'
                        }`}
                      >
                        گرمی
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUnitByProduct((prev) => ({ ...prev, [product.id]: 'PIECE' }));
                          setQtyByProduct((prev) => ({ ...prev, [product.id]: 1 }));
                        }}
                        className={`rounded-md px-2 py-1 font-bold ${
                          unit === 'PIECE' ? 'bg-white text-[#111318] shadow-xs' : 'text-[#6E675F]'
                        }`}
                      >
                        تعدادی
                      </button>
                    </div>

                    <input
                      type="number"
                      min={unit === 'PIECE' ? 1 : 5}
                      step={unit === 'PIECE' ? 1 : 0.5}
                      value={qtyOrGrams}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setQtyByProduct((prev) => ({
                          ...prev,
                          [product.id]: Number.isFinite(val) && val > 0 ? val : 1,
                        }));
                      }}
                      aria-label="مقدار سفارش"
                      className="w-18 rounded-lg border border-[#EAE3D5] bg-white px-2 py-1.5 text-center text-xs font-bold text-[#111318] tabular-nums focus:border-[#C59B27] focus:outline-none"
                    />

                    <button
                      type="button"
                      disabled={!canViewWages || isMarketFrozen}
                      onClick={() =>
                        addToCart(product.id, piecesCount, netWeight, unit)
                      }
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gold-gradient px-3 py-2 text-xs font-bold text-white shadow-[0_4px_12px_rgba(170,119,28,0.25)] transition-all disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      افزودن به سبد سفارش
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Confidentiality Note */}
      <div className="flex items-center gap-2 text-[11px] text-[#6E675F] px-1">
        <ShieldCheck className="h-4 w-4 text-[#AA771C] shrink-0" />
        <span>
          تمام تصاویر کاتالوگ دارای واترمارک امنیتی «سلگی پرایم • محرمانه» و شناسه مشاهده‌کننده ({activeUser.fullName}) هستند.
        </span>
      </div>

      {/* Manager Add Product Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/55 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl border border-[#EAE3D5] bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#F3EEE4] pb-3">
              <h2 className="text-base font-bold text-[#111318]">افزودن محصول عمده جدید</h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="rounded-lg p-1.5 text-[#6E675F] hover:bg-[#FAF8F5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-[#111318] mb-1">عنوان محصول (فارسی)</label>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="مثال: سرویس تراش برلیان ایتالیایی ۱۸ عیار"
                  className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2 focus:border-[#C59B27] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#111318] mb-1">کد SKU</label>
                  <input
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2 tabular-nums focus:border-[#C59B27] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#111318] mb-1">دسته‌بندی</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as GoldCategory)}
                    className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2 focus:border-[#C59B27] focus:bg-white focus:outline-none"
                  >
                    {CATEGORIES.filter((c) => c.id !== 'ALL').map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-[#111318] mb-1">وزن تقریبی (گرم)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newWeight}
                    onChange={(e) => setNewWeight(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2 tabular-nums focus:border-[#C59B27] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#111318] mb-1">اجرت پایه (٪)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newWage}
                    onChange={(e) => setNewWage(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2 tabular-nums focus:border-[#C59B27] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#111318] mb-1">موجودی گاوصندوق</label>
                  <input
                    type="number"
                    value={newVaultQty}
                    onChange={(e) => setNewVaultQty(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2 tabular-nums focus:border-[#C59B27] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#111318] mb-1">وضعیت تحویل</label>
                <select
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value as StockStatus)}
                  className="w-full rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-2 focus:border-[#C59B27] focus:bg-white focus:outline-none"
                >
                  <option value="IN_VAULT">موجود در گاوصندوق (تحویل فوری)</option>
                  <option value="LOW_STOCK">موجودی محدود</option>
                  <option value="MADE_TO_ORDER">سفارش ساخت ۳ روزه</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="rounded-xl border border-[#EAE3D5] px-4 py-2 font-medium text-[#6E675F]"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gold-gradient px-4 py-2 font-bold text-white"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  ثبت محصول
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
