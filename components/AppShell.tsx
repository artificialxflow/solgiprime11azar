'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AlertTriangle,
  Award,
  Bell,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Clock,
  FileSpreadsheet,
  Gem,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { useSolgiStore } from '@/src/context/SolgiStoreContext';
import { DEMO_PERSONA_IDS } from '@/src/data/seed';
import { BrandLogo } from '@/components/BrandLogo';
import { CartCheckoutDrawer } from '@/components/CartCheckoutDrawer';
import {
  formatCountdown,
  formatToman,
  ROLE_LABELS,
  toPersianDigits,
} from '@/src/lib/pricing';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: Array<'JEWELER' | 'MARKETER' | 'SALES_MANAGER' | 'SUPER_ADMIN'>;
  group: 'quick' | 'trade' | 'admin';
}

const NAV_ITEMS: NavItem[] = [
  {
    href: '/dashboard',
    label: 'داشبورد',
    icon: LayoutDashboard,
    roles: ['JEWELER', 'MARKETER', 'SALES_MANAGER', 'SUPER_ADMIN'],
    group: 'quick',
  },
  {
    href: '/catalog',
    label: 'کاتالوگ عمده طلا',
    icon: Gem,
    roles: ['JEWELER', 'MARKETER', 'SALES_MANAGER', 'SUPER_ADMIN'],
    group: 'quick',
  },
  {
    href: '/orders',
    label: 'سفارشات و فاکتورها',
    icon: FileSpreadsheet,
    roles: ['JEWELER', 'MARKETER', 'SALES_MANAGER', 'SUPER_ADMIN'],
    group: 'quick',
  },
  {
    href: '/rates',
    label: 'مزنه و موتور اجرت',
    icon: TrendingUp,
    roles: ['JEWELER', 'MARKETER', 'SALES_MANAGER', 'SUPER_ADMIN'],
    group: 'trade',
  },
  {
    href: '/commissions',
    label: 'پورسانت و کیفی‌ها',
    icon: Award,
    roles: ['MARKETER', 'SALES_MANAGER', 'SUPER_ADMIN'],
    group: 'trade',
  },
  {
    href: '/ledger',
    label: 'حساب طلایی و ریالی',
    icon: BookOpen,
    roles: ['JEWELER', 'MARKETER', 'SALES_MANAGER', 'SUPER_ADMIN'],
    group: 'trade',
  },
  {
    href: '/clients',
    label: 'مشتریان و احراز هویت',
    icon: Users,
    roles: ['MARKETER', 'SALES_MANAGER', 'SUPER_ADMIN'],
    group: 'admin',
  },
  {
    href: '/audit',
    label: 'گزارشات و لاگ امنیتی',
    icon: ShieldCheck,
    roles: ['SALES_MANAGER', 'SUPER_ADMIN'],
    group: 'admin',
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    activeUser,
    users,
    switchPersona,
    currentGram18k,
    currentMazanneh,
    lastTickDelta,
    isMarketFrozen,
    cart,
    setCartDrawerOpen,
    quoteLockSeconds,
    notifications,
    markAllNotificationsRead,
    globalSearch,
    setGlobalSearch,
    products,
    orders,
    toasts,
    dismissToast,
  } = useSolgiStore();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [portalMenuOpen, setPortalMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [tradeGroupOpen, setTradeGroupOpen] = useState(true);
  const [adminGroupOpen, setAdminGroupOpen] = useState(true);

  const demoPersonas = useMemo(
    () => [
      {
        id: DEMO_PERSONA_IDS.MANAGER,
        badge: 'پورتال مدیریت',
        title: 'کارن سلگی — مدیر فروش',
        sub: 'کنترل کامل مزنه، اجرت و KYC',
      },
      {
        id: DEMO_PERSONA_IDS.MARKETER,
        badge: 'پورتال کیفی',
        title: 'مهدی فرهادی — بازاریاب',
        sub: 'کیف نمونه و محاسبه پورسانت',
      },
      {
        id: DEMO_PERSONA_IDS.JEWELER_VERIFIED,
        badge: 'کسبه تاییدشده',
        title: 'گالری زرین‌تاج (VIP)',
        sub: 'مشاهده اجرت + ثبت سفارش عمده',
      },
      {
        id: DEMO_PERSONA_IDS.JEWELER_PENDING,
        badge: 'در انتظار KYC',
        title: 'جواهری الماس شرق',
        sub: 'نمایش حالت قفل بودن اجرت',
      },
    ],
    []
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  const visibleNav = useMemo(
    () => NAV_ITEMS.filter((item) => item.roles.includes(activeUser.role)),
    [activeUser.role]
  );

  const quickResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return null;
    const matchedProducts = products
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
      )
      .slice(0, 3);
    const matchedOrders = orders
      .filter(
        (o) =>
          o.orderCode.toLowerCase().includes(q) ||
          o.buyerShopName.toLowerCase().includes(q)
      )
      .slice(0, 3);
    const matchedClients = users
      .filter(
        (u) =>
          u.fullName.toLowerCase().includes(q) ||
          u.shopName.toLowerCase().includes(q)
      )
      .slice(0, 3);
    return { matchedProducts, matchedOrders, matchedClients };
  }, [globalSearch, orders, products, users]);

  // Public B2B Gatekeeper on root (/) and (/login) bypasses dashboard chrome
  if (pathname === '/' || pathname === '/login') {
    return (
      <div className="min-h-screen bg-[#111318]">
        {children}
        {/* Keep toasts active on Gatekeeper too */}
        <div className="fixed bottom-4 start-4 z-50 flex flex-col gap-2 max-w-sm">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-[#D4AF37]/30 bg-[#1B1F27] px-4 py-3 text-white shadow-xl"
            >
              <div>
                <p className="text-xs font-bold text-[#F3D97E]">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-[11px] text-slate-300">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-slate-400 hover:text-white"
                aria-label="بستن پیام"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const renderSidebarLinks = (isMobile = false) => {
    const quickItems = visibleNav.filter((i) => i.group === 'quick');
    const tradeItems = visibleNav.filter((i) => i.group === 'trade');
    const adminItems = visibleNav.filter((i) => i.group === 'admin');
    const collapsed = !isMobile && sidebarCollapsed;

    const renderLink = (item: NavItem) => {
      const Icon = item.icon;
      const isActive =
        item.href === '/dashboard'
          ? pathname === '/dashboard'
          : pathname.startsWith(item.href);

      return (
        <Link
          key={item.href}
          href={item.href}
          prefetch
          onClick={() => setMobileMenuOpen(false)}
          title={collapsed ? item.label : undefined}
          className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-all whitespace-nowrap ${
            isActive
              ? 'bg-gold-gradient text-white shadow-[0_4px_14px_rgba(212,175,55,0.28)] font-bold'
              : 'text-stone-300 hover:bg-[#D4AF37]/10 hover:text-[#F3D97E]'
          } ${collapsed ? 'justify-center px-2' : ''}`}
        >
          <Icon className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span>{item.label}</span>}
        </Link>
      );
    };

    return (
      <div className="flex h-full flex-col border-e border-[#D4AF37]/20">
        {/* Sidebar Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-[#D4AF37]/20 px-4">
          <Link href="/dashboard" prefetch onClick={() => setMobileMenuOpen(false)}>
            <BrandLogo variant="dark" collapsed={collapsed} />
          </Link>
          {!isMobile ? (
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="rounded-lg p-1.5 text-stone-400 hover:bg-[#D4AF37]/15 hover:text-[#F3D97E] transition-colors"
              aria-label="تغییر عرض منو"
            >
              <ChevronRight
                className={`h-4 w-4 transition-transform ${
                  collapsed ? 'rotate-180' : ''
                }`}
              />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg p-1.5 text-stone-400 hover:bg-white/10 hover:text-white"
              aria-label="بستن منو"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Nav Scroll Area */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          <div>
            {!collapsed && (
              <div className="mb-2 px-3 text-[11px] font-medium text-[#D4AF37]/70">
                دسترسی سریع
              </div>
            )}
            <div className="space-y-1">{quickItems.map(renderLink)}</div>
          </div>

          {tradeItems.length > 0 && (
            <div className="border-t border-[#D4AF37]/15 pt-4">
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => setTradeGroupOpen((o) => !o)}
                  className="mb-2 flex w-full items-center justify-between px-3 text-[11px] font-medium text-[#D4AF37]/70 hover:text-[#F3D97E]"
                >
                  <span>بازرگانی و مالی</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      tradeGroupOpen ? '' : 'rotate-90'
                    }`}
                  />
                </button>
              )}
              {(collapsed || tradeGroupOpen) && (
                <div className="space-y-1">{tradeItems.map(renderLink)}</div>
              )}
            </div>
          )}

          {adminItems.length > 0 && (
            <div className="border-t border-[#D4AF37]/15 pt-4">
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => setAdminGroupOpen((o) => !o)}
                  className="mb-2 flex w-full items-center justify-between px-3 text-[11px] font-medium text-[#D4AF37]/70 hover:text-[#F3D97E]"
                >
                  <span>مدیریت و امنیت</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      adminGroupOpen ? '' : 'rotate-90'
                    }`}
                  />
                </button>
              )}
              {(collapsed || adminGroupOpen) && (
                <div className="space-y-1">{adminItems.map(renderLink)}</div>
              )}
            </div>
          )}
        </nav>

        {/* Bottom Exit / Back to Gatekeeper */}
        <div className="border-t border-[#D4AF37]/20 p-3">
          <Link
            href="/"
            prefetch
            onClick={() => setMobileMenuOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors whitespace-nowrap ${
              collapsed ? 'justify-center px-2' : ''
            }`}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && <span>خروج / تغییر پورتال</span>}
          </Link>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-[#111318]">
      {/* Desktop Obsidian Black-Charcoal Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:start-0 lg:z-30 bg-[#111318] transition-[width] duration-200 ${
          sidebarCollapsed ? 'lg:w-[76px]' : 'lg:w-[254px]'
        }`}
      >
        {renderSidebarLinks(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-[264px] bg-[#111318] shadow-2xl">
            {renderSidebarLinks(true)}
          </div>
          <button
            type="button"
            aria-label="بستن پس‌زمینه منو"
            className="flex-1 bg-[#111318]/55 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Content Wrapper */}
      <div
        className={`flex flex-1 flex-col min-w-0 transition-[padding] duration-200 ${
          sidebarCollapsed ? 'lg:ps-[76px]' : 'lg:ps-[254px]'
        }`}
      >
        {/* Warm Luxury Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[#EAE3D5] bg-white/95 backdrop-blur-xs px-4 lg:px-7">
          {/* Start Zone: Mobile Menu + 3-Portal Switcher + Live 18k Gold Rate */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-[#111318] hover:bg-[#FAF8F5] lg:hidden"
              aria-label="باز کردن منو"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Instant 3-Portal Switcher Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setPortalMenuOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#111318] hover:border-[#C59B27] transition-colors whitespace-nowrap"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gold-gradient font-bold text-white shadow-xs">
                  {activeUser.role === 'SALES_MANAGER'
                    ? 'م'
                    : activeUser.role === 'MARKETER'
                    ? 'ک'
                    : 'ط'}
                </span>
                <span className="hidden sm:inline font-bold">
                  {activeUser.role === 'SALES_MANAGER'
                    ? 'پورتال مدیریت'
                    : activeUser.role === 'MARKETER'
                    ? 'پورتال کیفی'
                    : activeUser.kycStatus === 'VERIFIED'
                    ? 'پورتال طلافروشی'
                    : 'کسبه (بدون KYC)'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#6E675F]" />
              </button>

              {portalMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setPortalMenuOpen(false)}
                  />
                  <div className="absolute start-0 top-full z-40 mt-2 w-72 rounded-2xl border border-[#EAE3D5] bg-white p-2 shadow-xl">
                    <div className="px-3 py-2 text-[11px] font-bold text-[#AA771C]">
                      تغییر آنی پورتال کاربری (دمو سه‌گانه)
                    </div>
                    <div className="space-y-1">
                      {demoPersonas.map((p) => {
                        const isSelected = activeUser.id === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              switchPersona(p.id);
                              setPortalMenuOpen(false);
                            }}
                            className={`flex w-full flex-col items-start rounded-xl px-3 py-2 text-start transition-colors ${
                              isSelected
                                ? 'bg-[#FBF6E8] border border-[#D4AF37]/45'
                                : 'hover:bg-[#FAF8F5] border border-transparent'
                            }`}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#111318]">{p.title}</span>
                              <span className="text-[10px] font-bold text-[#AA771C]">
                                {p.badge}
                              </span>
                            </div>
                            <span className="mt-0.5 text-[11px] text-[#6E675F]">{p.sub}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Metallic Gold Live 18k Rate Readout */}
            <Link
              href="/rates"
              prefetch
              className="hidden xl:flex items-center gap-2 rounded-xl border border-[#D4AF37]/35 bg-[#FBF6E8] px-3 py-1.5 text-xs hover:border-[#C59B27] transition-colors whitespace-nowrap tabular-nums"
            >
              <span className="text-[#AA771C] font-medium">گرم ۱۸ عیار:</span>
              <span className="font-bold text-[#111318]">
                {formatToman(currentGram18k, false)}
              </span>
              <span className="text-[10px] text-[#6E675F]">تومان</span>
              {isMarketFrozen ? (
                <span className="font-bold text-red-600">· متوقف</span>
              ) : lastTickDelta >= 0 ? (
                <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5 text-rose-600" />
              )}
            </Link>
          </div>

          {/* Center Zone: Global Search */}
          <div className="relative flex-1 max-w-sm hidden md:block">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B9287]" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="جستجو در SKU، فاکتور یا طلافروشی..."
              className="w-full rounded-full border border-[#EAE3D5] bg-[#FAF8F5] py-2 ps-10 pe-4 text-xs text-[#111318] placeholder:text-[#9B9287] focus:border-[#C59B27] focus:bg-white focus:outline-none"
            />
            {quickResults && (
              <div className="absolute inset-x-0 top-full z-40 mt-2 rounded-2xl border border-[#EAE3D5] bg-white p-3 shadow-xl space-y-3">
                {quickResults.matchedProducts.length === 0 &&
                quickResults.matchedOrders.length === 0 &&
                quickResults.matchedClients.length === 0 ? (
                  <p className="py-3 text-center text-xs text-[#6E675F]">
                    موردی با عبارت «{globalSearch}» یافت نشد.
                  </p>
                ) : (
                  <>
                    {quickResults.matchedProducts.length > 0 && (
                      <div>
                        <p className="mb-1 text-[10px] font-bold text-[#AA771C]">محصولات کاتالوگ</p>
                        {quickResults.matchedProducts.map((p) => (
                          <Link
                            key={p.id}
                            href="/catalog"
                            onClick={() => setGlobalSearch('')}
                            className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs hover:bg-[#FAF8F5]"
                          >
                            <span className="font-medium text-[#111318]">{p.title}</span>
                            <span className="text-[11px] text-[#6E675F] tabular-nums">{p.sku}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                    {quickResults.matchedOrders.length > 0 && (
                      <div>
                        <p className="mb-1 text-[10px] font-bold text-[#AA771C]">سفارشات و فاکتورها</p>
                        {quickResults.matchedOrders.map((o) => (
                          <Link
                            key={o.id}
                            href="/orders"
                            onClick={() => setGlobalSearch('')}
                            className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs hover:bg-[#FAF8F5]"
                          >
                            <span className="font-medium text-[#111318]">{o.buyerShopName}</span>
                            <span className="text-[11px] text-[#AA771C] tabular-nums">{o.orderCode}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                    {quickResults.matchedClients.length > 0 && (
                      <div>
                        <p className="mb-1 text-[10px] font-bold text-[#AA771C]">مشتریان و کیفی‌ها</p>
                        {quickResults.matchedClients.map((u) => (
                          <Link
                            key={u.id}
                            href="/clients"
                            onClick={() => setGlobalSearch('')}
                            className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs hover:bg-[#FAF8F5]"
                          >
                            <span className="font-medium text-[#111318]">{u.fullName}</span>
                            <span className="text-[11px] text-[#6E675F]">{u.shopName}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {/* End Zone: Cart Quote Lock + Notifications + Profile + Prominent Exit/Switch Portal */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Cart / Quote Lock Trigger */}
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="relative inline-flex items-center gap-1.5 rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#111318] hover:border-[#C59B27] transition-colors whitespace-nowrap"
              aria-label="سبد سفارش"
            >
              <ShoppingBag className="h-4 w-4 text-[#AA771C]" />
              {cart.length > 0 ? (
                <span className="tabular-nums font-bold">
                  {toPersianDigits(cart.length)} قلم
                  {quoteLockSeconds > 0 && (
                    <span className="ms-1.5 text-[#AA771C]">
                      ({formatCountdown(quoteLockSeconds)})
                    </span>
                  )}
                </span>
              ) : (
                <span className="hidden sm:inline text-[#6E675F]">سبد سفارش</span>
              )}
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setPortalMenuOpen(false);
                }}
                className="relative rounded-xl p-2 text-[#6E675F] hover:bg-[#FAF8F5] hover:text-[#111318] transition-colors"
                aria-label="اعلان‌ها"
              >
                <Bell className="h-[18px] w-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 end-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-gradient px-1 text-[10px] font-bold text-white tabular-nums">
                    {toPersianDigits(unreadCount)}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                  <div className="absolute end-0 top-full z-40 mt-2 w-80 rounded-2xl border border-[#EAE3D5] bg-white p-3 shadow-xl">
                    <div className="flex items-center justify-between border-b border-[#F3EEE4] pb-2 mb-2">
                      <span className="text-xs font-bold text-[#111318]">اعلان‌های سامانه</span>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-bold text-[#AA771C] hover:underline"
                      >
                        خوانده‌شدن همه
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {notifications.map((n) => (
                        <Link
                          key={n.id}
                          href={n.href}
                          onClick={() => setNotifOpen(false)}
                          className={`block rounded-xl p-2.5 transition-colors ${
                            n.read ? 'hover:bg-[#FAF8F5]' : 'bg-[#FBF6E8] hover:bg-[#F5EBD0]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#111318]">{n.title}</span>
                            <span className="text-[10px] text-[#6E675F] whitespace-nowrap">
                              {n.shamsiTime}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-[#6E675F]">
                            {n.description}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="hidden sm:block h-6 w-px bg-[#EAE3D5] mx-0.5" />

            {/* Active User Identity */}
            <div className="hidden sm:flex items-center gap-2 pe-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FBF6E8] border border-[#D4AF37]/45 text-xs font-bold text-[#AA771C] shrink-0">
                {activeUser.fullName.slice(0, 1)}
              </div>
              <div className="flex flex-col text-start leading-tight">
                <span className="text-xs font-bold text-[#111318] whitespace-nowrap">
                  {activeUser.fullName}
                </span>
                <span className="text-[10px] text-[#6E675F] whitespace-nowrap">
                  {ROLE_LABELS[activeUser.role]}
                </span>
              </div>
            </div>

            {/* Dedicated "خروج / تغییر پورتال" Quick Return Button to Root Gatekeeper */}
            <Link
              href="/"
              prefetch
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#111318] px-3 py-1.5 text-[11px] font-bold text-[#F3D97E] hover:bg-[#1B1F27] transition-colors whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">خروج / تغییر پورتال</span>
            </Link>
          </div>
        </header>

        {/* Market Circuit-Breaker Freeze Notice */}
        {isMarketFrozen && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 lg:px-7">
            <div className="flex items-center gap-2 font-bold">
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
              <span>
                قفل اضطراری بازار (Circuit Breaker) فعال است — ثبت سفارش جدید و قفل قیمت تا اطلاع ثانوی متوقف شده است.
              </span>
            </div>
            <Link
              href="/rates"
              className="font-bold text-red-700 underline underline-offset-4 hover:text-red-900"
            >
              مدیریت وضعیت بازار
            </Link>
          </div>
        )}

        {/* Active Quote Lock Mini-Bar */}
        {cart.length > 0 && quoteLockSeconds > 0 && !isMarketFrozen && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/35 bg-[#FBF6E8] px-4 py-2 text-xs text-[#111318] lg:px-7">
            <div className="flex items-center gap-2 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-[#AA771C]" />
              <span>
                نرخ مظنه <strong>{formatToman(currentMazanneh)}</strong> برای سبد سفارش شما قفل شده است — زمان باقی‌مانده:{' '}
                <strong className="text-[#AA771C]">{formatCountdown(quoteLockSeconds)}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="font-bold text-[#AA771C] hover:underline"
            >
              تکمیل و ثبت فاکتور ←
            </button>
          </div>
        )}

        {/* Main Workspace Canvas */}
        <main className="flex-1 px-4 py-6 lg:px-7 lg:py-7 max-w-[1440px] w-full mx-auto">
          {children}
        </main>

        {/* Clean Subtle Footer with ابرلاین Technical Partner Credit */}
        <footer className="border-t border-[#EAE3D5] bg-white px-4 py-3.5 text-[11px] text-[#6E675F] lg:px-7">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#111318]">مجموعه تولیدی طلای سلگی پرایم</span>
              <span aria-hidden="true">·</span>
              <span>solgiprime.ir</span>
              <span aria-hidden="true">·</span>
              <span>کلیه حقوق کاتالوگ و نرخ‌نامه محفوظ است</span>
            </div>
            <div className="flex items-center gap-2 text-[#6E675F]">
              <span>طراحی و توسعه فنی: <strong className="text-[#111318]">شرکت نرم‌افزاری ابرلاین</strong></span>
            </div>
          </div>
        </footer>
      </div>

      {/* Global Checkout Quote-Lock Drawer */}
      <CartCheckoutDrawer />

      {/* Instant Toast Notifications */}
      <div className="fixed bottom-4 start-4 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-start justify-between gap-3 rounded-xl border bg-white px-4 py-3 shadow-lg ${
              toast.tone === 'error'
                ? 'border-red-200'
                : toast.tone === 'warning'
                ? 'border-amber-200'
                : toast.tone === 'success'
                ? 'border-[#D4AF37]/45'
                : 'border-[#EAE3D5]'
            }`}
          >
            <div>
              <p className="text-xs font-bold text-[#111318]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-[11px] text-[#6E675F]">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-[#9B9287] hover:text-[#111318]"
              aria-label="بستن پیام"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
