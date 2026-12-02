'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Award,
  Gem,
  KeyRound,
  Lock,
  ShieldCheck,
  Smartphone,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useSolgiStore } from '@/src/context/SolgiStoreContext';
import { DEMO_PERSONA_IDS } from '@/src/data/seed';
import { BrandLogo } from '@/components/BrandLogo';
import { formatToman, toPersianDigits } from '@/src/lib/pricing';

export function BrandGatekeeper() {
  const router = useRouter();
  const {
    switchPersona,
    currentGram18k,
    currentMazanneh,
    lastTickDelta,
    isMarketFrozen,
    pushToast,
  } = useSolgiStore();

  const [phone, setPhone] = useState('09122197743');
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [otp, setOtp] = useState('48291');

  const enterPortal = (personaId: string) => {
    switchPersona(personaId);
    router.push('/dashboard');
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setStep('OTP');
    pushToast({
      title: 'کد تایید پیامکی (دمو) ارسال شد',
      description: `کد آزمایشی برای ورود سریع: ${toPersianDigits('48291')}`,
      tone: 'info',
    });
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.includes('1048820')) {
      enterPortal(DEMO_PERSONA_IDS.MANAGER);
    } else if (phone.includes('3489211')) {
      enterPortal(DEMO_PERSONA_IDS.MARKETER);
    } else if (phone.includes('8841095')) {
      enterPortal(DEMO_PERSONA_IDS.JEWELER_PENDING);
    } else {
      enterPortal(DEMO_PERSONA_IDS.JEWELER_VERIFIED);
    }
  };

  const roleCards = [
    {
      id: DEMO_PERSONA_IDS.JEWELER_VERIFIED,
      portalBadge: 'پورتال ۱ · خریدار عمده',
      title: 'ورود کسبه و طلافروشان',
      subtitle: 'گالری طلای زرین‌تاج (حاج رضا کریمی — VIP)',
      highlights: [
        'مشاهده کاتالوگ عمده با اجرت اختصاصی (مثلاً ۵.۸٪)',
        'ثبت سفارش گرمی و تعدادی با قفل قیمت ۳ دقیقه‌ای',
        'گزارش لحظه‌ای مانده حساب طلایی (گرم) و ریالی',
      ],
      icon: Gem,
      ctaLabel: 'ورود به پورتال طلافروشی',
    },
    {
      id: DEMO_PERSONA_IDS.MARKETER,
      portalBadge: 'پورتال ۲ · کیفی و فروش مویرگی',
      title: 'ورود بازاریاب‌ها و کیفی‌ها',
      subtitle: 'مهدی فرهادی — تیم کیفی بازار بزرگ تهران',
      highlights: [
        'مشاهده نرخ پایه بازاریاب و حاشیه سود کیفی',
        'ثبت سفارش مستقیم به نام طلافروشان تحت پوشش',
        'مدیریت موجودی کیف نمونه و نمایش پورسانت لحظه‌ای',
      ],
      icon: Award,
      ctaLabel: 'ورود به پورتال کیفی و بازاریاب',
    },
    {
      id: DEMO_PERSONA_IDS.MANAGER,
      portalBadge: 'پورتال ۳ · مدیریت کل',
      title: 'ورود مدیران فروش و مدیریت کل',
      subtitle: 'کارن سلگی — دفتر مرکزی تولیدی سلگی پرایم',
      highlights: [
        'تنظیم ضرایب اجرت پلکانی برای هر ۳ گروه کاربری',
        'کنترل نرخ دستی مظنه، API آبشده و قفل اضطراری بازار',
        'تایید جواز کسب (KYC)، پورسانت کیفی‌ها و لاگ امنیتی',
      ],
      icon: ShieldCheck,
      ctaLabel: 'ورود به پنل مدیریت فروش',
    },
  ];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAF8F5]">
      {/* Start Column (Right in RTL): Obsidian Black-Charcoal Luxury Showcase */}
      <div className="lg:col-span-5 relative overflow-hidden bg-[#111318] text-white p-7 sm:p-10 lg:p-12 flex flex-col justify-between border-e border-[#D4AF37]/25">
        {/* Subtle Warm Metallic Radial Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -end-24 h-72 w-72 rounded-full bg-[#D4AF37]/12 blur-3xl"
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-3">
            <BrandLogo variant="dark" size="lg" />
            <span className="text-[11px] font-bold text-[#E5C35B] border border-[#D4AF37]/30 bg-[#D4AF37]/10 rounded-lg px-2.5 py-1 whitespace-nowrap">
              B2B Bullion Portal
            </span>
          </div>

          <h1 className="mt-9 text-2xl sm:text-3xl font-bold leading-snug text-white">
            مجموعه تولیدی و بنکداری طلای{' '}
            <span className="text-[#E5C35B]">سلگی پرایم</span>
          </h1>
          <p className="mt-3 text-xs sm:text-sm leading-7 text-stone-300">
            درگاه اختصاصی معاملات عمده طلای ۱۸ عیار (۷۵۰) ویژه طلافروشان، کیفی‌ها و مدیران فروش؛ با مظنه لحظه‌ای بازار، موتور اجرت پلکانی و حسابداری دوگانه طلایی و ریالی.
          </p>

          {/* Live Read-Only Mazanneh & 18k Gold Ticker */}
          <div className="mt-7 rounded-2xl border border-[#D4AF37]/30 bg-[#1B1F27]/90 p-5 shadow-[0_10px_30px_rgba(0,0,0,0.35)]">
            <div className="flex items-center justify-between text-[11px] text-[#E5C35B] pb-3 border-b border-[#D4AF37]/15">
              <span className="font-bold">تابلوی زنده مظنه و طلای ۱۸ عیار (فقط نمایشی)</span>
              <span className="inline-flex items-center gap-1 font-bold">
                {isMarketFrozen ? (
                  <span className="text-rose-400">معاملات متوقف</span>
                ) : lastTickDelta >= 0 ? (
                  <>
                    <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400">نرخ لحظه‌ای فعال</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="h-3.5 w-3.5 text-rose-400" />
                    <span className="text-rose-400">نوسان لحظه‌ای</span>
                  </>
                )}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 tabular-nums">
              <div>
                <span className="block text-[11px] text-stone-400">مظنه مثقال آبشده (۷۰۵)</span>
                <span className="mt-1 block text-lg font-bold text-white">
                  {formatToman(currentMazanneh)}
                </span>
              </div>
              <div className="sm:border-s sm:border-[#D4AF37]/20 sm:ps-4">
                <span className="block text-[11px] text-[#E5C35B]">قیمت هر گرم ۱۸ عیار (۷۵۰)</span>
                <span className="mt-1 block text-xl font-bold text-[#F3D97E]">
                  {formatToman(currentGram18k)}
                </span>
              </div>
            </div>
          </div>

          {/* Curated 18k Gold Studio Preview Strip */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#D4AF37]/25">
              <Image
                src="/images/products/royal-service-750.jpg"
                alt="سرویس کامل تراش ایتالیایی ۱۸ عیار سلگی پرایم"
                fill
                sizes="(max-width: 1024px) 50vw, 22vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111318]/80 via-transparent to-transparent" />
              <span className="absolute bottom-2 start-2.5 text-[10px] font-bold text-[#F3D97E]">
                کلکسیون سرویس ایتالیایی ۷۵۰
              </span>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#D4AF37]/25">
              <Image
                src="/images/products/mirror-bangle-set.jpg"
                alt="النگو تراش آینه‌ای اماراتی ۱۸ عیار"
                fill
                sizes="(max-width: 1024px) 50vw, 22vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111318]/80 via-transparent to-transparent" />
              <span className="absolute bottom-2 start-2.5 text-[10px] font-bold text-[#F3D97E]">
                النگو آینه‌ای اماراتی بنکداری
              </span>
            </div>
          </div>

          {/* Confidentiality Notice */}
          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/8 p-3.5 text-xs text-stone-200">
            <Lock className="h-4 w-4 shrink-0 text-[#E5C35B] mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-[#F3D97E]">محرمانگی تجاری:</strong> کاتالوگ و نرخ اجرت‌ها محرمانه و مخصوص همکاران تاییدشده است. کلیه تصاویر پس از ورود دارای واترمارک شناسه کاربر خواهند بود.
            </p>
          </div>
        </div>

        {/* Technical Partner Credit */}
        <div className="relative z-10 mt-8 border-t border-[#D4AF37]/15 pt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-400">
          <span>سلگی پرایم · solgiprime.ir</span>
          <span>
            طراحی و توسعه فنی:{' '}
            <strong className="text-[#E5C35B]">شرکت نرم‌افزاری ابرلاین</strong>
          </span>
        </div>
      </div>

      {/* End Column (Left in RTL): Interactive 3-Portal Demo Gatekeeper + OTP */}
      <div className="lg:col-span-7 bg-[#FAF8F5] p-6 sm:p-10 lg:p-12 flex items-center justify-center">
        <div className="w-full max-w-2xl space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-[#AA771C]">
                ورود سریع دمو (تست دسترسی‌های سه‌گانه)
              </span>
              <h2 className="mt-1 text-xl sm:text-2xl font-bold text-[#111318]">
                پورتال مورد نظر خود را برای ورود انتخاب کنید
              </h2>
            </div>
            <button
              type="button"
              onClick={() => enterPortal(DEMO_PERSONA_IDS.JEWELER_PENDING)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE3D5] bg-white px-3 py-2 text-[11px] font-bold text-[#6E675F] hover:border-[#C59B27] hover:text-[#111318] transition-colors whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5 text-[#AA771C]" />
              تست نمای همکار بدون KYC
            </button>
          </div>

          {/* 3-Portal Role Selector Cards */}
          <div className="space-y-3.5">
            {roleCards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => enterPortal(card.id)}
                  className="group w-full rounded-2xl border border-[#EAE3D5] bg-white p-5 text-start shadow-warm-card hover:border-[#C59B27] hover:shadow-[0_8px_24px_rgba(170,119,28,0.12)] transition-all"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-gradient text-white shadow-xs">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-[15px] font-bold text-[#111318] group-hover:text-[#AA771C] transition-colors">
                            {card.title}
                          </h3>
                          <span className="text-[11px] font-bold text-[#AA771C]">
                            · {card.portalBadge}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#6E675F]">{card.subtitle}</p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#FAF8F5] border border-[#EAE3D5] px-3 py-1.5 text-xs font-bold text-[#111318] group-hover:bg-gold-gradient group-hover:text-white group-hover:border-transparent transition-all whitespace-nowrap">
                      {card.ctaLabel}
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2 border-t border-[#F3EEE4] pt-3 text-[11px] text-[#6E675F]">
                    {card.highlights.map((item) => (
                      <div key={item} className="flex items-start gap-1.5 leading-relaxed">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#C59B27] shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Standard Partner Mobile OTP Card */}
          <div className="rounded-2xl border border-[#EAE3D5] bg-white p-5 shadow-warm-card">
            <div className="flex items-center gap-2.5 mb-3.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FBF6E8] text-[#AA771C]">
                {step === 'PHONE' ? (
                  <Smartphone className="h-4 w-4" />
                ) : (
                  <KeyRound className="h-4 w-4" />
                )}
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#111318]">
                  ورود مستقیم همکاران تاییدشده با شماره همراه (OTP)
                </h3>
                <p className="text-[11px] text-[#6E675F]">
                  {step === 'PHONE'
                    ? 'شماره موبایل ثبت‌شده در صنف طلافروشان را وارد کنید'
                    : `کد ۵ رقمی ارسال‌شده به ${toPersianDigits(phone)} را تایید کنید`}
                </p>
              </div>
            </div>

            {step === 'PHONE' ? (
              <form onSubmit={handleSendOtp} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0912..."
                  className="flex-1 rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-4 py-2.5 text-sm font-bold text-[#111318] tabular-nums text-left focus:border-[#C59B27] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#111318] px-5 py-2.5 text-xs font-bold text-[#F3D97E] hover:bg-[#1B1F27] transition-colors whitespace-nowrap"
                >
                  ارسال کد تایید
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  dir="ltr"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="flex-1 rounded-xl border border-[#EAE3D5] bg-[#FAF8F5] px-4 py-2.5 text-center text-sm font-bold tracking-widest text-[#111318] tabular-nums focus:border-[#C59B27] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-gold-gradient px-6 py-2.5 text-xs font-bold text-white transition-all whitespace-nowrap"
                >
                  تایید و ورود
                </button>
                <button
                  type="button"
                  onClick={() => setStep('PHONE')}
                  className="rounded-xl border border-[#EAE3D5] px-3.5 py-2.5 text-xs font-medium text-[#6E675F] hover:text-[#111318]"
                >
                  ویرایش
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
