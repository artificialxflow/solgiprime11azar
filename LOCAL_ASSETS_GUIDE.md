# راهنمای دارایی‌های محلی — سلگی پرایم (Solgi Prime Local Assets Guide)

تمام فونت‌ها، آیکون‌ها و تصاویر این پروژه به صورت **۱۰۰٪ خودمیزبان (Self-Hosted)** و بدون هیچ درخواست خارجی (CDN / Google Fonts / Unsplash) پیاده‌سازی شده‌اند.

## ۱. فونت فارسی شبنم (`public/fonts/`)
اسکریپت `scripts/setup-fonts.mjs` به صورت خودکار هنگام `npm install` (`postinstall`) و `npm run build` (`prebuild`) فایل‌های زیر را دریافت و ذخیره می‌کند:
- `public/fonts/Shabnam-Regular.woff2` (وزن 400)
- `public/fonts/Shabnam-Medium.woff2` (وزن 500)
- `public/fonts/Shabnam-Bold.woff2` (وزن 700)

## ۲. هویت بصری برداری (`public/`)
- `public/images/logo.svg` — لوگوی هندسی منشور الماس و شمش طلا (ترکیب S/P)
- `public/favicon.svg` — آیکون مرورگر (همگام با `app/icon.svg`)

## ۳. تصاویر کاتالوگ محصولات عمده (`public/images/products/`)
تا پیش از قرار دادن عکاسی استودیویی واقعی کارگاه سلگی پرایم، رابط کاربری به صورت خودکار تصویر برداری لوکس و واترمارک امنیتی پویا (نام و شماره موبایل مشاهده‌کننده) را نمایش می‌دهد. برای جایگزینی عکس‌های واقعی کافیست فایل‌ها را با نام‌های زیر (نسبت ۴:۳، حداقل `800x600px`) در پوشه `public/images/products/` قرار دهید:

| مسیر فایل محلی | عنوان محصول (فارسی) | دسته‌بندی |
| :--- | :--- | :--- |
| `/images/products/royal-service-750.jpg` | سرویس تمام‌تراش رویال سلگی | سرویس |
| `/images/products/mirror-bangle-set.jpg` | النگوی آینه‌ای پهن شش‌عددی | النگو |
| `/images/products/cartier-heavy-chain.jpg` | زنجیر کارتیه سنگین توپر ۵۵ سانت | زنجیر |
| `/images/products/marquise-ring-18k.jpg` | انگشتر مارکیز تراش‌خورده ۱۸ عیار | انگشتر |
| `/images/products/italian-bracelet-light.jpg` | دستبند ایتالیایی سبک ورساچه | دستبند |
| `/images/products/half-set-emerald-cut.jpg` | نیم‌ست برش زمردی کلاسیک | نیم‌ست |
| `/images/products/versailles-necklace.jpg` | سرویس زنجیری ورسای کم‌اجرت | سرویس |
| `/images/products/classic-hoop-earrings.jpg` | گوشواره حلقه‌ای تراش لیزری | گوشواره |
| `/images/products/damas-bangle-pack.jpg` | پک ۱۲ عددی النگو داماس بنکداری | النگو |
| `/images/products/rolo-chain-bulk.jpg` | کلاف زنجیر رولو سبک عمده | زنجیر |
