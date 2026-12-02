import type { Metadata } from 'next';
import './globals.css';
import { SolgiStoreProvider } from '@/src/context/SolgiStoreContext';
import { AppShell } from '@/components/AppShell';

export const metadata: Metadata = {
  title: 'سلگی پرایم | سامانه معاملات عمده طلا و مدیریت سفارشات',
  description:
    'سامانه جامع عمده‌فروشی طلا، نرخ لحظه‌ای آبشده، موتور اجرت پلکانی و پیگیری پورسانت بازاریاب‌ها ویژه مجموعه تولیدی طلای سلگی پرایم (solgiprime.ir).',
  openGraph: {
    title: 'سلگی پرایم | سامانه معاملات عمده طلا',
    description:
      'پلتفرم B2B عمده‌فروشی طلا با پورتال‌های مجزا برای طلافروشان، کیفی‌ها و مدیران فروش.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'سلگی پرایم | سامانه معاملات عمده طلا',
    description:
      'پلتفرم B2B عمده‌فروشی طلا با نرخ لحظه‌ای، اجرت پلکانی و حساب طلایی.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body suppressHydrationWarning>
        <SolgiStoreProvider>
          <AppShell>{children}</AppShell>
        </SolgiStoreProvider>
      </body>
    </html>
  );
}
