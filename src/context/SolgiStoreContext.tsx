'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AppNotification,
  AuditAction,
  AuditLog,
  CartItem,
  CommissionRecord,
  GoldRateSnapshot,
  KycStatus,
  LedgerEntry,
  LedgerEntryType,
  Order,
  OrderStatus,
  OrderUnit,
  PricingTier,
  Product,
  SettlementStatus,
  StockStatus,
  User,
  WageRule,
} from '@/src/types/solgi';
import {
  DEMO_PERSONA_IDS,
  INITIAL_GRAM_18K,
  INITIAL_MAZANNEH,
  SEED_AUDIT_LOGS,
  SEED_COMMISSIONS,
  SEED_LEDGER,
  SEED_NOTIFICATIONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_RATE_HISTORY,
  SEED_USERS,
  SEED_WAGE_RULES,
} from '@/src/data/seed';
import {
  calculateWholesaleLine,
  formatGrams,
  formatToman,
  getCurrentShamsiTime,
  mazannehTo18kGram,
  toPersianDigits,
} from '@/src/lib/pricing';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'warning' | 'error' | 'info';
}

interface SolgiStoreContextValue {
  // Active Persona / Portal
  activeUser: User;
  users: User[];
  switchPersona: (userId: string) => void;
  canViewWages: boolean;

  // Live Gold Market Rate & Circuit Breaker
  currentMazanneh: number;
  currentGram18k: number;
  rateSource: 'API_AUTO' | 'MANUAL_OVERRIDE';
  isMarketFrozen: boolean;
  lastTickDelta: number;
  rateHistory: GoldRateSnapshot[];
  overrideGoldRate: (newMazanneh: number, note?: string) => void;
  resumeAutoApiFeed: () => void;
  toggleMarketFreeze: (reason?: string) => void;

  // Catalog & Products
  products: Product[];
  addProduct: (input: Omit<Product, 'id'>) => void;
  updateProductStock: (productId: string, stockStatus: StockStatus, vaultQuantity: number) => void;

  // Dynamic Wage Rules
  wageRules: WageRule[];
  updateWageRule: (
    ruleId: string,
    patch: Pick<WageRule, 'wageAdjustmentPercent' | 'marketerCommissionPercent' | 'minOrderGrams'>
  ) => void;

  // Cart & 3-Minute Checkout Quote Lock
  cart: CartItem[];
  isCartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  quoteLockSeconds: number;
  lockedMazannehQuote: number | null;
  lockedGram18kQuote: number | null;
  addToCart: (productId: string, quantityPieces: number, netWeightGrams: number, orderUnit: OrderUnit) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  refreshQuoteLock: () => void;
  submitLockedOrder: (params: {
    buyerId?: string;
    settlementMode: 'DUAL' | 'GOLD_WEIGHT' | 'TOMAN';
    notes?: string;
  }) => Order | null;

  // Orders
  orders: Order[];
  advanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;

  // Commissions
  commissions: CommissionRecord[];
  updateCommissionStatus: (commissionId: string, nextStatus: SettlementStatus) => void;

  // Dual Ledger
  ledgerEntries: LedgerEntry[];
  recordSettlement: (params: {
    userId: string;
    entryType: LedgerEntryType;
    goldGramsDelta: number;
    tomanDelta: number;
    referenceCode: string;
    description: string;
  }) => void;

  // Clients & KYC
  updateUserKyc: (userId: string, status: KycStatus) => void;
  updateUserTier: (userId: string, tier: PricingTier) => void;
  assignMarketer: (clientId: string, marketerId: string) => void;

  // Audit & Notifications & Search
  auditLogs: AuditLog[];
  notifications: AppNotification[];
  markAllNotificationsRead: () => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;

  // Toasts
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const SolgiStoreContext = createContext<SolgiStoreContextValue | null>(null);

export function SolgiStoreProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>(SEED_USERS);
  const [activeUserId, setActiveUserId] = useState<string>(DEMO_PERSONA_IDS.MANAGER);

  const [currentMazanneh, setCurrentMazanneh] = useState<number>(INITIAL_MAZANNEH);
  const [rateSource, setRateSource] = useState<'API_AUTO' | 'MANUAL_OVERRIDE'>('API_AUTO');
  const [isMarketFrozen, setIsMarketFrozen] = useState<boolean>(false);
  const [lastTickDelta, setLastTickDelta] = useState<number>(15_000);
  const [rateHistory, setRateHistory] = useState<GoldRateSnapshot[]>(SEED_RATE_HISTORY);

  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [wageRules, setWageRules] = useState<WageRule[]>(SEED_WAGE_RULES);
  const [orders, setOrders] = useState<Order[]>(SEED_ORDERS);
  const [commissions, setCommissions] = useState<CommissionRecord[]>(SEED_COMMISSIONS);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>(SEED_LEDGER);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(SEED_AUDIT_LOGS);
  const [notifications, setNotifications] = useState<AppNotification[]>(SEED_NOTIFICATIONS);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartDrawerOpen, setCartDrawerOpen] = useState<boolean>(false);
  const [quoteLockSeconds, setQuoteLockSeconds] = useState<number>(0);
  const [lockedMazannehQuote, setLockedMazannehQuote] = useState<number | null>(null);

  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const activeUser = useMemo(
    () => users.find((u) => u.id === activeUserId) ?? users[0],
    [users, activeUserId]
  );

  const currentGram18k = useMemo(
    () => mazannehTo18kGram(currentMazanneh),
    [currentMazanneh]
  );

  const lockedGram18kQuote = useMemo(
    () => (lockedMazannehQuote ? mazannehTo18kGram(lockedMazannehQuote) : null),
    [lockedMazannehQuote]
  );

  const canViewWages = useMemo(() => {
    if (activeUser.role === 'SALES_MANAGER' || activeUser.role === 'SUPER_ADMIN') return true;
    if (activeUser.role === 'MARKETER') return true;
    return activeUser.kycStatus === 'VERIFIED';
  }, [activeUser]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const appendAudit = useCallback(
    (entry: {
      action: AuditAction;
      entityType: string;
      entityId: string;
      summary: string;
      beforeValue?: string;
      afterValue?: string;
    }) => {
      const log: AuditLog = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        actorId: activeUser.id,
        actorName: activeUser.fullName,
        actorRole: activeUser.role,
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId,
        summary: entry.summary,
        beforeValue: entry.beforeValue,
        afterValue: entry.afterValue,
        shamsiTimestamp: getCurrentShamsiTime(),
      };
      setAuditLogs((prev) => [log, ...prev]);
    },
    [activeUser]
  );

  // Realistic gentle live ticking for Melted Gold Mazanneh API
  useEffect(() => {
    if (rateSource !== 'API_AUTO' || isMarketFrozen) return;

    const timer = window.setInterval(() => {
      const steps = [-25_000, -15_000, -10_000, 10_000, 15_000, 20_000, 30_000];
      const delta = steps[Math.floor(Math.random() * steps.length)];
      setCurrentMazanneh((prev) => {
        const next = Math.max(21_800_000, Math.min(23_400_000, prev + delta));
        return next;
      });
      setLastTickDelta(delta);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [rateSource, isMarketFrozen]);

  // 3-minute checkout quote-lock countdown timer
  useEffect(() => {
    if (quoteLockSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setQuoteLockSeconds((prev) => {
        if (prev <= 1) {
          setLockedMazannehQuote(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [quoteLockSeconds]);

  const switchPersona = useCallback(
    (userId: string) => {
      const found = users.find((u) => u.id === userId);
      if (!found) return;
      setActiveUserId(found.id);
      pushToast({
        title: `ورود به پورتال ${found.fullName}`,
        description: found.shopName,
        tone: 'info',
      });
    },
    [users, pushToast]
  );

  const overrideGoldRate = useCallback(
    (newMazanneh: number, note?: string) => {
      if (!Number.isFinite(newMazanneh) || newMazanneh < 10_000_000) return;
      const prevMazanneh = currentMazanneh;
      const newGram18k = mazannehTo18kGram(newMazanneh);
      const deltaPct = Number((((newMazanneh - prevMazanneh) / prevMazanneh) * 100).toFixed(2));

      setCurrentMazanneh(newMazanneh);
      setRateSource('MANUAL_OVERRIDE');
      setLastTickDelta(newMazanneh - prevMazanneh);

      const snapshot: GoldRateSnapshot = {
        id: `rate-${Date.now()}`,
        mazannehMesghal: newMazanneh,
        gram18kPrice: newGram18k,
        source: 'MANUAL_OVERRIDE',
        isMarketFrozen,
        note: note?.trim() || 'اعمال نرخ دستی توسط مدیریت فروش',
        actorName: activeUser.fullName,
        recordedShamsiTime: getCurrentShamsiTime(),
        deltaPercent: deltaPct,
      };
      setRateHistory((prev) => [snapshot, ...prev.slice(0, 14)]);

      appendAudit({
        action: 'RATE_OVERRIDE',
        entityType: 'GoldRateSnapshot',
        entityId: snapshot.id,
        summary: snapshot.note || 'تغییر دستی مظنه طلا',
        beforeValue: formatToman(prevMazanneh),
        afterValue: formatToman(newMazanneh),
      });

      pushToast({
        title: 'نرخ دستی مظنه اعمال شد',
        description: `هر گرم ۱۸ عیار: ${formatToman(newGram18k)}`,
        tone: 'success',
      });
    },
    [activeUser.fullName, appendAudit, currentMazanneh, isMarketFrozen, pushToast]
  );

  const resumeAutoApiFeed = useCallback(() => {
    setRateSource('API_AUTO');
    const snapshot: GoldRateSnapshot = {
      id: `rate-${Date.now()}`,
      mazannehMesghal: currentMazanneh,
      gram18kPrice: currentGram18k,
      source: 'API_AUTO',
      isMarketFrozen,
      note: 'بازگشت به اتصال خودکار وب‌سرویس آبشده‌فروش',
      actorName: activeUser.fullName,
      recordedShamsiTime: getCurrentShamsiTime(),
      deltaPercent: 0,
    };
    setRateHistory((prev) => [snapshot, ...prev.slice(0, 14)]);
    pushToast({
      title: 'اتصال خودکار API آبشده فعال شد',
      description: 'مظنه و نرخ ۱۸ عیار به‌صورت لحظه‌ای همگام‌سازی می‌شوند.',
      tone: 'info',
    });
  }, [activeUser.fullName, currentGram18k, currentMazanneh, isMarketFrozen, pushToast]);

  const toggleMarketFreeze = useCallback(
    (reason?: string) => {
      const nextFrozen = !isMarketFrozen;
      setIsMarketFrozen(nextFrozen);

      appendAudit({
        action: 'CIRCUIT_BREAKER_TOGGLE',
        entityType: 'MarketCircuitBreaker',
        entityId: 'global-market',
        summary: nextFrozen
          ? reason?.trim() || 'توقف اضطراری ثبت سفارش (نوسان شدید بازار)'
          : 'بازگشایی مجدد معاملات عمده سلگی پرایم',
        beforeValue: isMarketFrozen ? 'متوقف' : 'فعال',
        afterValue: nextFrozen ? 'متوقف (Circuit Breaker)' : 'فعال',
      });

      pushToast({
        title: nextFrozen ? 'معاملات موقتاً متوقف شد' : 'معاملات مجدداً بازگشایی شد',
        description: nextFrozen
          ? 'قفل اضطراری (Circuit Breaker) فعال است و ثبت سفارش جدید مسدود شد.'
          : 'کسبه و کیفی‌ها مجدداً امکان قفل قیمت و ثبت سفارش دارند.',
        tone: nextFrozen ? 'warning' : 'success',
      });
    },
    [appendAudit, isMarketFrozen, pushToast]
  );

  const addProduct = useCallback(
    (input: Omit<Product, 'id'>) => {
      const created: Product = {
        ...input,
        id: `prd-${Date.now()}`,
      };
      setProducts((prev) => [created, ...prev]);
      appendAudit({
        action: 'PRODUCT_CREATED',
        entityType: 'Product',
        entityId: created.sku,
        summary: `افزودن محصول عمده جدید: ${created.title}`,
        afterValue: `وزن ${formatGrams(created.approxWeightGrams)} · اجرت پایه ${toPersianDigits(created.baseWagePercent)}٪`,
      });
      pushToast({
        title: 'محصول جدید به کاتالوگ اضافه شد',
        description: `${created.title} (${created.sku})`,
        tone: 'success',
      });
    },
    [appendAudit, pushToast]
  );

  const updateProductStock = useCallback(
    (productId: string, stockStatus: StockStatus, vaultQuantity: number) => {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                stockStatus,
                vaultQuantity,
                vaultWeightGrams: Number((vaultQuantity * p.approxWeightGrams).toFixed(2)),
              }
            : p
        )
      );
      pushToast({
        title: 'موجودی گاوصندوق به‌روزرسانی شد',
        tone: 'success',
      });
    },
    [pushToast]
  );

  const updateWageRule = useCallback(
    (
      ruleId: string,
      patch: Pick<WageRule, 'wageAdjustmentPercent' | 'marketerCommissionPercent' | 'minOrderGrams'>
    ) => {
      const existing = wageRules.find((r) => r.id === ruleId);
      setWageRules((prev) =>
        prev.map((r) =>
          r.id === ruleId
            ? { ...r, ...patch, updatedShamsiDate: '۱۴۰۵/۰۹/۱۱' }
            : r
        )
      );
      if (existing) {
        appendAudit({
          action: 'WAGE_RULE_UPDATED',
          entityType: 'WageRule',
          entityId: ruleId,
          summary: `ویرایش قانون اجرت و پورسانت: ${existing.label}`,
          beforeValue: `تعديل ${toPersianDigits(existing.wageAdjustmentPercent)}٪ · پورسانت ${toPersianDigits(existing.marketerCommissionPercent)}٪`,
          afterValue: `تعديل ${toPersianDigits(patch.wageAdjustmentPercent)}٪ · پورسانت ${toPersianDigits(patch.marketerCommissionPercent)}٪`,
        });
      }
      pushToast({
        title: 'ماتریس اجرت پلکانی به‌روزرسانی شد',
        description: 'تمام قیمت‌های کاتالوگ به‌صورت آنی بازمحاسبه شدند.',
        tone: 'success',
      });
    },
    [appendAudit, pushToast, wageRules]
  );

  const refreshQuoteLock = useCallback(() => {
    if (isMarketFrozen) {
      pushToast({
        title: 'امکان قفل قیمت وجود ندارد',
        description: 'بازار در وضعیت توقف اضطراری مدیریت قرار دارد.',
        tone: 'error',
      });
      return;
    }
    setLockedMazannehQuote(currentMazanneh);
    setQuoteLockSeconds(180); // 3-minute quote lock
    pushToast({
      title: 'نرخ طلا به مدت ۳ دقیقه قفل شد',
      description: `نرخ ۱۸ عیار قفل‌شده: ${formatToman(currentGram18k)}`,
      tone: 'success',
    });
  }, [currentGram18k, currentMazanneh, isMarketFrozen, pushToast]);

  const addToCart = useCallback(
    (productId: string, quantityPieces: number, netWeightGrams: number, orderUnit: OrderUnit) => {
      if (!canViewWages) {
        pushToast({
          title: 'حساب شما در انتظار احراز هویت (KYC) است',
          description: 'پس از تایید جواز کسب توسط مدیریت، امکان مشاهده اجرت و ثبت سفارش فعال می‌شود.',
          tone: 'warning',
        });
        return;
      }
      if (isMarketFrozen) {
        pushToast({
          title: 'ثبت سفارش موقتاً متوقف است',
          description: 'به دلیل نوسان شدید بازار، مدیریت معاملات را موقتاً متوقف کرده است.',
          tone: 'error',
        });
        return;
      }

      setCart((prev) => {
        const exists = prev.find((c) => c.productId === productId);
        if (exists) {
          return prev.map((c) =>
            c.productId === productId
              ? {
                  ...c,
                  quantityPieces: c.quantityPieces + quantityPieces,
                  netWeightGrams: Number((c.netWeightGrams + netWeightGrams).toFixed(2)),
                }
              : c
          );
        }
        return [...prev, { productId, orderUnit, quantityPieces, netWeightGrams }];
      });

      if (quoteLockSeconds <= 0) {
        setLockedMazannehQuote(currentMazanneh);
        setQuoteLockSeconds(180);
      }

      setCartDrawerOpen(true);
      pushToast({
        title: 'به سبد سفارش عمده اضافه شد',
        description: 'نرخ لحظه‌ای به مدت ۳ دقیقه در فاکتور شما قفل شد.',
        tone: 'success',
      });
    },
    [canViewWages, currentMazanneh, isMarketFrozen, pushToast, quoteLockSeconds]
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => {
      const next = prev.filter((item) => item.productId !== productId);
      if (next.length === 0) {
        setQuoteLockSeconds(0);
        setLockedMazannehQuote(null);
      }
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setQuoteLockSeconds(0);
    setLockedMazannehQuote(null);
  }, []);

  const submitLockedOrder = useCallback(
    (params: {
      buyerId?: string;
      settlementMode: 'DUAL' | 'GOLD_WEIGHT' | 'TOMAN';
      notes?: string;
    }): Order | null => {
      if (isMarketFrozen) {
        pushToast({
          title: 'ثبت سفارش به دلیل قفل اضطراری بازار ممکن نیست',
          tone: 'error',
        });
        return null;
      }
      if (cart.length === 0) return null;

      const buyer =
        (params.buyerId ? users.find((u) => u.id === params.buyerId) : undefined) ??
        (activeUser.role === 'JEWELER'
          ? activeUser
          : users.find((u) => u.role === 'JEWELER' && u.kycStatus === 'VERIFIED') ?? activeUser);

      const marketer =
        activeUser.role === 'MARKETER'
          ? activeUser
          : buyer.assignedMarketerId
          ? users.find((u) => u.id === buyer.assignedMarketerId)
          : undefined;

      const effectiveMazanneh = lockedMazannehQuote ?? currentMazanneh;
      const effectiveGram18k = mazannehTo18kGram(effectiveMazanneh);
      const effectiveTier: PricingTier =
        activeUser.role === 'MARKETER' ? 'FIELD_MARKETER' : buyer.pricingTier;

      let netGoldGrams = 0;
      let totalGoldEquivGrams = 0;
      let totalTomanAmount = 0;
      let totalCommissionGold = 0;
      let totalCommissionToman = 0;
      let weightedWageNumerator = 0;

      const orderItems = cart
        .map((c, idx) => {
          const product = products.find((p) => p.id === c.productId);
          if (!product) return null;
          const calc = calculateWholesaleLine({
            product,
            netWeightGrams: c.netWeightGrams,
            gram18kPrice: effectiveGram18k,
            pricingTier: effectiveTier,
            wageRules,
          });
          netGoldGrams += c.netWeightGrams;
          totalGoldEquivGrams += calc.goldEquivGrams;
          totalTomanAmount += calc.tomanTotal;
          totalCommissionGold += calc.commissionGoldGrams;
          totalCommissionToman += calc.commissionToman;
          weightedWageNumerator += calc.effectiveWagePercent * c.netWeightGrams;

          return {
            id: `oi-${Date.now()}-${idx}`,
            productId: product.id,
            productTitle: product.title,
            productSku: product.sku,
            category: product.category,
            orderUnit: c.orderUnit,
            quantityPieces: c.quantityPieces,
            netWeightGrams: c.netWeightGrams,
            appliedWagePercent: calc.effectiveWagePercent,
            goldEquivGrams: calc.goldEquivGrams,
            lineTomanTotal: calc.tomanTotal,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const orderNum = 8942 + orders.length;
      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderCode: `SP-1405-${orderNum}`,
        buyerId: buyer.id,
        buyerName: buyer.fullName,
        buyerShopName: buyer.shopName,
        marketerId: marketer?.id,
        marketerName: marketer?.fullName,
        lockedMazanneh: effectiveMazanneh,
        lockedGram18kPrice: effectiveGram18k,
        status: 'PENDING_APPROVAL',
        settlementMode: params.settlementMode,
        netGoldGrams: Number(netGoldGrams.toFixed(2)),
        totalGoldEquivGrams: Number(totalGoldEquivGrams.toFixed(2)),
        totalTomanAmount,
        effectiveAvgWagePct: Number((weightedWageNumerator / Math.max(netGoldGrams, 0.01)).toFixed(2)),
        productionProgressPct: 10,
        notes: params.notes?.trim() || undefined,
        createdShamsiDate: getCurrentShamsiTime(),
        items: orderItems,
      };

      setOrders((prev) => [newOrder, ...prev]);

      // Update buyer's dual gold + Toman balance and append Ledger entry
      const nextGoldBal = Number((buyer.goldBalanceGrams - newOrder.totalGoldEquivGrams).toFixed(2));
      const nextTomanBal = buyer.tomanBalance - newOrder.totalTomanAmount;

      setUsers((prev) =>
        prev.map((u) =>
          u.id === buyer.id
            ? { ...u, goldBalanceGrams: nextGoldBal, tomanBalance: nextTomanBal }
            : u
        )
      );

      const newLedger: LedgerEntry = {
        id: `ldg-${Date.now()}`,
        userId: buyer.id,
        userName: `${buyer.fullName} — ${buyer.shopName}`,
        orderId: newOrder.id,
        entryType: 'ORDER_DEBIT',
        referenceCode: newOrder.orderCode,
        description: `ثبت سفارش عمده (${toPersianDigits(orderItems.length)} قلم) با نرخ قفل‌شده`,
        goldGramsDelta: -newOrder.totalGoldEquivGrams,
        tomanDelta: -newOrder.totalTomanAmount,
        runningGoldGrams: nextGoldBal,
        runningTomanBalance: nextTomanBal,
        shamsiDate: '۱۴۰۵/۰۹/۱۱',
      };
      setLedgerEntries((prev) => [newLedger, ...prev]);

      // Automatically accrue Marketer commission if applicable
      if (marketer && totalCommissionGold > 0) {
        const avgComPct = Number(((totalCommissionGold / Math.max(netGoldGrams, 0.01)) * 100).toFixed(2));
        const newCommission: CommissionRecord = {
          id: `com-${Date.now()}`,
          orderId: newOrder.id,
          orderCode: newOrder.orderCode,
          buyerShopName: buyer.shopName,
          marketerId: marketer.id,
          marketerName: marketer.fullName,
          orderNetGrams: newOrder.netGoldGrams,
          commissionPercent: avgComPct,
          commissionGoldGrams: Number(totalCommissionGold.toFixed(3)),
          commissionToman: totalCommissionToman,
          settlementStatus: 'ACCRUED',
          createdShamsiDate: '۱۴۰۵/۰۹/۱۱',
        };
        setCommissions((prev) => [newCommission, ...prev]);
      }

      appendAudit({
        action: 'ORDER_STATUS_CHANGED',
        entityType: 'Order',
        entityId: newOrder.orderCode,
        summary: `ثبت سفارش جدید برای ${buyer.shopName} (${formatGrams(newOrder.totalGoldEquivGrams)})`,
        afterValue: `${formatToman(newOrder.totalTomanAmount)}`,
      });

      clearCart();
      setCartDrawerOpen(false);
      pushToast({
        title: `سفارش ${newOrder.orderCode} با موفقیت ثبت شد`,
        description: `وزن تمام‌شده: ${formatGrams(newOrder.totalGoldEquivGrams)} · معادل ${formatToman(newOrder.totalTomanAmount)}`,
        tone: 'success',
      });

      return newOrder;
    },
    [
      activeUser,
      appendAudit,
      cart,
      clearCart,
      currentMazanneh,
      isMarketFrozen,
      lockedMazannehQuote,
      orders.length,
      products,
      pushToast,
      users,
      wageRules,
    ]
  );

  const advanceOrderStatus = useCallback(
    (orderId: string, nextStatus: OrderStatus) => {
      const target = orders.find((o) => o.id === orderId);
      const progressMap: Record<OrderStatus, number> = {
        LOCKED: 5,
        PENDING_APPROVAL: 15,
        IN_PRODUCTION: 60,
        READY_FOR_DISPATCH: 95,
        DELIVERED: 100,
        CANCELLED: 0,
      };
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, status: nextStatus, productionProgressPct: progressMap[nextStatus] }
            : o
        )
      );
      if (target) {
        appendAudit({
          action: 'ORDER_STATUS_CHANGED',
          entityType: 'Order',
          entityId: target.orderCode,
          summary: `تغییر وضعیت سفارش ${target.orderCode} (${target.buyerShopName})`,
          beforeValue: target.status,
          afterValue: nextStatus,
        });
      }
      pushToast({
        title: 'وضعیت سفارش به‌روزرسانی شد',
        tone: 'success',
      });
    },
    [appendAudit, orders, pushToast]
  );

  const updateCommissionStatus = useCallback(
    (commissionId: string, nextStatus: SettlementStatus) => {
      const target = commissions.find((c) => c.id === commissionId);
      setCommissions((prev) =>
        prev.map((c) =>
          c.id === commissionId
            ? {
                ...c,
                settlementStatus: nextStatus,
                settledShamsiDate: nextStatus === 'SETTLED' ? '۱۴۰۵/۰۹/۱۱' : c.settledShamsiDate,
              }
            : c
        )
      );

      if (target && nextStatus === 'SETTLED') {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === target.marketerId
              ? {
                  ...u,
                  goldBalanceGrams: Number((u.goldBalanceGrams + target.commissionGoldGrams).toFixed(3)),
                  tomanBalance: u.tomanBalance + target.commissionToman,
                }
              : u
          )
        );
        appendAudit({
          action: 'COMMISSION_SETTLED',
          entityType: 'CommissionRecord',
          entityId: target.orderCode,
          summary: `تسویه پورسانت ${target.marketerName} بابت سفارش ${target.orderCode}`,
          beforeValue: target.settlementStatus,
          afterValue: `تسویه‌شده (${formatGrams(target.commissionGoldGrams, 3)})`,
        });
      }

      pushToast({
        title:
          nextStatus === 'REQUESTED'
            ? 'درخواست تسویه پورسانت ثبت شد'
            : 'پورسانت با موفقیت تایید و تسویه شد',
        tone: 'success',
      });
    },
    [appendAudit, commissions, pushToast]
  );

  const recordSettlement = useCallback(
    (params: {
      userId: string;
      entryType: LedgerEntryType;
      goldGramsDelta: number;
      tomanDelta: number;
      referenceCode: string;
      description: string;
    }) => {
      const target = users.find((u) => u.id === params.userId);
      if (!target) return;

      const nextGold = Number((target.goldBalanceGrams + params.goldGramsDelta).toFixed(2));
      const nextToman = target.tomanBalance + params.tomanDelta;

      setUsers((prev) =>
        prev.map((u) =>
          u.id === target.id
            ? { ...u, goldBalanceGrams: nextGold, tomanBalance: nextToman }
            : u
        )
      );

      const entry: LedgerEntry = {
        id: `ldg-${Date.now()}`,
        userId: target.id,
        userName: `${target.fullName} — ${target.shopName}`,
        entryType: params.entryType,
        referenceCode: params.referenceCode || `STL-${Date.now().toString().slice(-4)}`,
        description: params.description,
        goldGramsDelta: params.goldGramsDelta,
        tomanDelta: params.tomanDelta,
        runningGoldGrams: nextGold,
        runningTomanBalance: nextToman,
        shamsiDate: '۱۴۰۵/۰۹/۱۱',
      };
      setLedgerEntries((prev) => [entry, ...prev]);

      pushToast({
        title: 'سند تسویه در دفتر حساب طلایی و ریالی ثبت شد',
        description: `${target.shopName} · ${formatGrams(params.goldGramsDelta)}`,
        tone: 'success',
      });
    },
    [pushToast, users]
  );

  const updateUserKyc = useCallback(
    (userId: string, status: KycStatus) => {
      const target = users.find((u) => u.id === userId);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, kycStatus: status } : u))
      );
      if (target) {
        appendAudit({
          action: 'KYC_STATUS_CHANGED',
          entityType: 'User',
          entityId: target.id,
          summary: `تغییر وضعیت احراز هویت (KYC) برای ${target.shopName}`,
          beforeValue: target.kycStatus,
          afterValue: status,
        });
      }
      pushToast({
        title: status === 'VERIFIED' ? 'جواز کسب تایید و نمایش اجرت فعال شد' : 'وضعیت احراز هویت تغییر یافت',
        description: target?.shopName,
        tone: status === 'VERIFIED' ? 'success' : 'warning',
      });
    },
    [appendAudit, pushToast, users]
  );

  const updateUserTier = useCallback(
    (userId: string, tier: PricingTier) => {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, pricingTier: tier } : u))
      );
      pushToast({
        title: 'سطح اجرت خریدار به‌روزرسانی شد',
        tone: 'success',
      });
    },
    [pushToast]
  );

  const assignMarketer = useCallback(
    (clientId: string, marketerId: string) => {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === clientId ? { ...u, assignedMarketerId: marketerId || undefined } : u
        )
      );
      pushToast({
        title: 'کیفی / بازاریاب مسئول مشتری تخصیص داده شد',
        tone: 'success',
      });
    },
    [pushToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const value: SolgiStoreContextValue = {
    activeUser,
    users,
    switchPersona,
    canViewWages,
    currentMazanneh,
    currentGram18k,
    rateSource,
    isMarketFrozen,
    lastTickDelta,
    rateHistory,
    overrideGoldRate,
    resumeAutoApiFeed,
    toggleMarketFreeze,
    products,
    addProduct,
    updateProductStock,
    wageRules,
    updateWageRule,
    cart,
    isCartDrawerOpen,
    setCartDrawerOpen,
    quoteLockSeconds,
    lockedMazannehQuote,
    lockedGram18kQuote,
    addToCart,
    removeFromCart,
    clearCart,
    refreshQuoteLock,
    submitLockedOrder,
    orders,
    advanceOrderStatus,
    commissions,
    updateCommissionStatus,
    ledgerEntries,
    recordSettlement,
    updateUserKyc,
    updateUserTier,
    assignMarketer,
    auditLogs,
    notifications,
    markAllNotificationsRead,
    globalSearch,
    setGlobalSearch,
    toasts,
    pushToast,
    dismissToast,
  };

  return <SolgiStoreContext.Provider value={value}>{children}</SolgiStoreContext.Provider>;
}

export function useSolgiStore(): SolgiStoreContextValue {
  const ctx = useContext(SolgiStoreContext);
  if (!ctx) {
    throw new Error('useSolgiStore must be used inside SolgiStoreProvider');
  }
  return ctx;
}
