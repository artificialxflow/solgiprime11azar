export type UserRole = 'JEWELER' | 'MARKETER' | 'SALES_MANAGER' | 'SUPER_ADMIN';

export type PricingTier = 'STANDARD_JEWELER' | 'VIP_JEWELER' | 'FIELD_MARKETER';

export type KycStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export type RateSource = 'API_AUTO' | 'MANUAL_OVERRIDE';

export type GoldCategory =
  | 'SERVICE'
  | 'BANGLE'
  | 'CHAIN'
  | 'RING'
  | 'BRACELET'
  | 'HALF_SET'
  | 'EARRING';

export type OrderUnit = 'GRAM' | 'PIECE';

export type StockStatus = 'IN_VAULT' | 'MADE_TO_ORDER' | 'LOW_STOCK';

export type OrderStatus =
  | 'LOCKED'
  | 'PENDING_APPROVAL'
  | 'IN_PRODUCTION'
  | 'READY_FOR_DISPATCH'
  | 'DELIVERED'
  | 'CANCELLED';

export type SettlementStatus = 'ACCRUED' | 'REQUESTED' | 'SETTLED';

export type LedgerEntryType =
  | 'ORDER_DEBIT'
  | 'GOLD_SETTLEMENT'
  | 'RIAL_SETTLEMENT'
  | 'COMMISSION_CREDIT'
  | 'ADJUSTMENT';

export type AuditAction =
  | 'RATE_OVERRIDE'
  | 'CIRCUIT_BREAKER_TOGGLE'
  | 'WAGE_RULE_UPDATED'
  | 'KYC_STATUS_CHANGED'
  | 'ORDER_STATUS_CHANGED'
  | 'COMMISSION_SETTLED'
  | 'PRODUCT_CREATED';

export interface User {
  id: string;
  fullName: string;
  shopName: string;
  phone: string;
  city: string;
  role: UserRole;
  pricingTier: PricingTier;
  kycStatus: KycStatus;
  tradeLicenseNumber?: string;
  nationalId?: string;
  goldCreditLimitGr: number;
  tomanCreditLimit: number;
  goldBalanceGrams: number; // Negative = owes Solgi Prime, Positive = credit
  tomanBalance: number; // Negative = owes Solgi Prime, Positive = credit
  sampleBagGrams: number; // For Field Marketers carrying sample inventory
  assignedMarketerId?: string;
  joinedShamsiDate: string;
  isActive: boolean;
}

export interface GoldRateSnapshot {
  id: string;
  mazannehMesghal: number; // Toman per 17k/705 Mesghal (4.6083g)
  gram18kPrice: number; // Toman per 18k/750 gram
  source: RateSource;
  isMarketFrozen: boolean;
  note?: string;
  actorName: string;
  recordedShamsiTime: string;
  deltaPercent: number;
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  category: GoldCategory;
  karat: number; // 750 (18k)
  approxWeightGrams: number;
  weightClass: 'سبک' | 'متوسط' | 'سنگین';
  orderUnit: OrderUnit;
  baseWagePercent: number;
  stockStatus: StockStatus;
  vaultQuantity: number;
  vaultWeightGrams: number;
  imagePath: string;
  description: string;
  isFeatured: boolean;
}

export interface WageRule {
  id: string;
  pricingTier: PricingTier;
  category: GoldCategory | 'ALL';
  label: string;
  wageAdjustmentPercent: number; // Added/subtracted from product baseWagePercent
  marketerCommissionPercent: number;
  taxAndProfitPercent: number;
  minOrderGrams: number;
  updatedShamsiDate: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  productTitle: string;
  productSku: string;
  category: GoldCategory;
  orderUnit: OrderUnit;
  quantityPieces: number;
  netWeightGrams: number;
  appliedWagePercent: number;
  goldEquivGrams: number;
  lineTomanTotal: number;
}

export interface Order {
  id: string;
  orderCode: string;
  buyerId: string;
  buyerName: string;
  buyerShopName: string;
  marketerId?: string;
  marketerName?: string;
  lockedMazanneh: number;
  lockedGram18kPrice: number;
  status: OrderStatus;
  settlementMode: 'DUAL' | 'GOLD_WEIGHT' | 'TOMAN';
  netGoldGrams: number;
  totalGoldEquivGrams: number;
  totalTomanAmount: number;
  effectiveAvgWagePct: number;
  productionProgressPct: number;
  notes?: string;
  createdShamsiDate: string;
  items: OrderItem[];
}

export interface CommissionRecord {
  id: string;
  orderId: string;
  orderCode: string;
  buyerShopName: string;
  marketerId: string;
  marketerName: string;
  orderNetGrams: number;
  commissionPercent: number;
  commissionGoldGrams: number;
  commissionToman: number;
  settlementStatus: SettlementStatus;
  createdShamsiDate: string;
  settledShamsiDate?: string;
}

export interface LedgerEntry {
  id: string;
  userId: string;
  userName: string;
  orderId?: string;
  entryType: LedgerEntryType;
  referenceCode: string;
  description: string;
  goldGramsDelta: number;
  tomanDelta: number;
  runningGoldGrams: number;
  runningTomanBalance: number;
  shamsiDate: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: AuditAction;
  entityType: string;
  entityId: string;
  summary: string;
  beforeValue?: string;
  afterValue?: string;
  shamsiTimestamp: string;
}

export interface CartItem {
  productId: string;
  orderUnit: OrderUnit;
  quantityPieces: number;
  netWeightGrams: number;
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  shamsiTime: string;
  read: boolean;
  href: string;
  severity: 'info' | 'warning' | 'success';
}

export interface SalesSeriesPoint {
  label: string;
  goldGrams: number;
  tomanBillions: number;
  ordersCount: number;
}
