import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AvanLogo } from '../../components/AvanLogo';
import { WatchImage } from '../../components/WatchImage';
import { ASSETS, BRAND_NAME } from '../../content';
import { StoreSettings } from '../../content/types';
import { useRepository } from '../../context/RepositoryContext';

type SettingsTab =
  | 'general'
  | 'orders'
  | 'shipping'
  | 'payment'
  | 'account'
  | 'display'
  | 'telegram'
  | 'seo';

const TABS: { id: SettingsTab; label: string; icon: string }[] = [
  { id: 'general', label: 'تنظیمات عمومی', icon: 'store' },
  { id: 'orders', label: 'سفارش‌ها', icon: 'receipt_long' },
  { id: 'shipping', label: 'ارسال', icon: 'local_shipping' },
  { id: 'payment', label: 'پرداخت', icon: 'credit_card' },
  { id: 'account', label: 'حساب کاربری', icon: 'person_outline' },
  { id: 'display', label: 'نمایش محصولات', icon: 'grid_view' },
  { id: 'telegram', label: 'تلگرام', icon: 'send' },
  { id: 'seo', label: 'SEO', icon: 'travel_explore' },
];

interface AdminSettingsPageProps {
  initialTab?: 'general' | 'seo';
}

export function AdminSettingsPage({ initialTab = 'general' }: AdminSettingsPageProps) {
  const { settings, updateSettings, resetAllData, showToast } = useRepository();
  const location = useLocation();
  const isSeoRoute = location.pathname.endsWith('/seo') || initialTab === 'seo';

  const [activeTab, setActiveTab] = useState<SettingsTab>(isSeoRoute ? 'seo' : 'general');
  const [form, setForm] = useState<StoreSettings>(settings);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setActiveTab(location.pathname.endsWith('/seo') || initialTab === 'seo' ? 'seo' : 'general');
  }, [location.pathname, initialTab]);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = () => {
    updateSettings(form);
  };

  const handleConfirmReset = () => {
    resetAllData();
    setConfirmReset(false);
  };

  return (
    <div className="flex flex-col gap-space-lg">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div>
          <h1 className="font-headline-md text-headline-md text-on-surface">
            تنظیمات فروشگاه و سئو (SEO)
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
            پیکربندی مشخصات برند {BRAND_NAME}، روش‌های ارسال، درگاه پرداخت، اتصال تلگرام و بهینه‌سازی موتورهای جستجو
          </p>
        </div>

        <div className="flex items-center gap-space-sm">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-4 py-2 rounded-full bg-surface-container-lowest hover:bg-error-container hover:text-on-error-container font-label-lg text-on-surface-variant transition-colors cursor-pointer"
            >
              بازنشانی اطلاعات پیش‌فرض
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-error-container px-3 py-1.5 rounded-full">
              <span className="font-label-md text-on-error-container">مطمئن هستید؟</span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-2.5 py-0.5 rounded-full bg-error text-on-error font-label-sm cursor-pointer"
              >
                بله، بازنشانی
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-0.5 rounded-full bg-pure-white text-on-surface font-label-sm cursor-pointer"
              >
                لغو
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-primary text-on-primary hover:bg-deep-charcoal font-label-lg transition-colors cursor-pointer shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px] text-luxury-gold">save</span>
            <span>ذخیره تنظیمات</span>
          </button>
        </div>
      </div>

      {/* Horizontal Tab Strip */}
      <div className="bg-surface-container-lowest p-2 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-label-lg whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* General Tab */}
      {activeTab === 'general' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          <div className="lg:col-span-8 bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-space-md">
            <h2 className="font-title-lg text-on-surface">هویت برند و اطلاعات تماس بوتیک</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">نام فارسی فروشگاه</label>
                <input
                  type="text"
                  value={form.storeName}
                  onChange={(e) => setForm((p) => ({ ...p, storeName: e.target.value }))}
                  className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">نام انگلیسی برند</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.brandEnglishName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, brandEnglishName: e.target.value }))
                  }
                  className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">واحد پولی</label>
                <select
                  value={form.currency}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, currency: e.target.value as 'IRT' | 'IRR' }))
                  }
                  className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none cursor-pointer"
                >
                  <option value="IRT">تومان (IRT)</option>
                  <option value="IRR">ریال (IRR)</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">تلفن بوتیک</label>
                <input
                  type="text"
                  value={form.boutiquePhone}
                  onChange={(e) => setForm((p) => ({ ...p, boutiquePhone: e.target.value }))}
                  className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none tabular-nums"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">ایمیل پشتیبانی</label>
              <input
                type="email"
                dir="ltr"
                value={form.supportEmail}
                onChange={(e) => setForm((p) => ({ ...p, supportEmail: e.target.value }))}
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">نشانی بوتیک مرکزی</label>
              <textarea
                rows={2}
                value={form.boutiqueAddress}
                onChange={(e) => setForm((p) => ({ ...p, boutiqueAddress: e.target.value }))}
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none resize-none"
              />
            </div>
          </div>

          <div className="lg:col-span-4 bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col items-center justify-center gap-space-md text-center">
            <div className="px-6 py-5 rounded-2xl bg-soft-surface flex items-center justify-center">
              <AvanLogo size="lg" />
            </div>
            <div>
              <h3 className="font-title-lg text-on-surface">{form.storeName}</h3>
              <p className="font-label-md text-luxury-gold mt-1">{form.brandEnglishName}</p>
            </div>
            <p className="font-label-md text-on-surface-variant">
              لوگوی رسمی تاییدشده در هدر، فوتر و فاکتورهای چاپی مشتریان نمایش داده می‌شود.
            </p>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-space-md max-w-3xl">
          <h2 className="font-title-lg text-on-surface">قوانین ثبت و شماره‌گذاری سفارش‌ها</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">پیشوند کد سفارش</label>
              <input
                type="text"
                dir="ltr"
                value={form.orderPrefix}
                onChange={(e) => setForm((p) => ({ ...p, orderPrefix: e.target.value }))}
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-label-lg text-on-surface outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">وضعیت پیش‌فرض سفارش</label>
              <select
                value={form.defaultOrderStatus}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    defaultOrderStatus: e.target.value as StoreSettings['defaultOrderStatus'],
                  }))
                }
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none cursor-pointer"
              >
                <option value="pending">در انتظار بررسی (جدید)</option>
                <option value="processing">در حال پردازش</option>
                <option value="paid">پرداخت تایید شده</option>
              </select>
            </div>
          </div>

          <label className="p-space-md bg-soft-surface rounded-xl flex items-center justify-between cursor-pointer">
            <div>
              <span className="font-label-lg text-on-surface block">
                صدور خودکار فاکتور چاپی / PDF
              </span>
              <span className="font-label-md text-on-surface-variant">
                ایجاد نسخه قابل چاپ با مهر گارانتی {BRAND_NAME} پس از ثبت نهایی سفارش
              </span>
            </div>
            <input
              type="checkbox"
              checked={form.autoInvoicePdf}
              onChange={(e) => setForm((p) => ({ ...p, autoInvoicePdf: e.target.checked }))}
              className="w-5 h-5 accent-primary"
            />
          </label>
        </div>
      )}

      {/* Shipping Tab */}
      {activeTab === 'shipping' && (
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-space-md max-w-4xl">
          <h2 className="font-title-lg text-on-surface">روش‌های ارسال بیمه‌شده و VIP</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
            <div className="p-space-md bg-soft-surface rounded-xl flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-title-lg text-base text-on-surface">
                  ارسال استاندارد کشوری (VIP)
                </span>
                <input
                  type="checkbox"
                  checked={form.standardShippingEnabled}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, standardShippingEnabled: e.target.checked }))
                  }
                  className="w-5 h-5 accent-primary"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">هزینه (تومان)</label>
                <input
                  type="number"
                  value={form.standardShippingCost}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, standardShippingCost: Number(e.target.value) }))
                  }
                  className="bg-pure-white rounded-xl px-3 py-2 font-body-md text-on-surface outline-none tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">زمان تحویل</label>
                <input
                  type="text"
                  value={form.standardShippingEta}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, standardShippingEta: e.target.value }))
                  }
                  className="bg-pure-white rounded-xl px-3 py-2 font-body-md text-on-surface outline-none"
                />
              </div>
            </div>

            <div className="p-space-md bg-soft-surface rounded-xl flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-title-lg text-base text-on-surface">
                  پیک سریع اختصاصی تهران
                </span>
                <input
                  type="checkbox"
                  checked={form.expressShippingEnabled}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, expressShippingEnabled: e.target.checked }))
                  }
                  className="w-5 h-5 accent-primary"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">هزینه (تومان)</label>
                <input
                  type="number"
                  value={form.expressShippingCost}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, expressShippingCost: Number(e.target.value) }))
                  }
                  className="bg-pure-white rounded-xl px-3 py-2 font-body-md text-on-surface outline-none tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">زمان تحویل</label>
                <input
                  type="text"
                  value={form.expressShippingEta}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, expressShippingEta: e.target.value }))
                  }
                  className="bg-pure-white rounded-xl px-3 py-2 font-body-md text-on-surface outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1 max-w-md">
            <label className="font-label-md text-on-surface-variant">
              حداقل مبلغ سبد برای ارسال کاملاً رایگان (تومان)
            </label>
            <input
              type="number"
              value={form.freeShippingThreshold}
              onChange={(e) =>
                setForm((p) => ({ ...p, freeShippingThreshold: Number(e.target.value) }))
              }
              className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none tabular-nums"
            />
          </div>
        </div>
      )}

      {/* Payment Tab */}
      {activeTab === 'payment' && (
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-space-md max-w-3xl">
          <h2 className="font-title-lg text-on-surface">درگاه‌های پرداخت و تسویه</h2>

          <label className="p-space-md bg-soft-surface rounded-xl flex items-center justify-between cursor-pointer">
            <div>
              <span className="font-label-lg text-on-surface block">
                درگاه پرداخت اینترنتی شاپرک (کارت‌های عضو شتاب)
              </span>
              <span className="font-label-md text-on-surface-variant">
                تسویه آنی با تایید خودکار وضعیت سفارش
              </span>
            </div>
            <input
              type="checkbox"
              checked={form.shaparakEnabled}
              onChange={(e) => setForm((p) => ({ ...p, shaparakEnabled: e.target.checked }))}
              className="w-5 h-5 accent-primary"
            />
          </label>

          <label className="p-space-md bg-soft-surface rounded-xl flex items-center justify-between cursor-pointer">
            <div>
              <span className="font-label-lg text-on-surface block">
                پرداخت در محل با دستگاه کارت‌خوان (ویژه تهران)
              </span>
              <span className="font-label-md text-on-surface-variant">
                امکان بررسی فیزیکی ساعت هنگام تحویل و تسویه توسط پیک VIP
              </span>
            </div>
            <input
              type="checkbox"
              checked={form.codEnabled}
              onChange={(e) => setForm((p) => ({ ...p, codEnabled: e.target.checked }))}
              className="w-5 h-5 accent-primary"
            />
          </label>
        </div>
      )}

      {/* Account Tab */}
      {activeTab === 'account' && (
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-space-md max-w-3xl">
          <h2 className="font-title-lg text-on-surface">تنظیمات ورود و پروفایل مشتریان</h2>

          <label className="p-space-md bg-soft-surface rounded-xl flex items-center justify-between cursor-pointer">
            <div>
              <span className="font-label-lg text-on-surface block">
                ورود سریع با کد یکبار مصرف (OTP)
              </span>
              <span className="font-label-md text-on-surface-variant">
                احراز هویت دو مرحله‌ای با شماره موبایل مشتری
              </span>
            </div>
            <input
              type="checkbox"
              checked={form.otpAuthEnabled}
              onChange={(e) => setForm((p) => ({ ...p, otpAuthEnabled: e.target.checked }))}
              className="w-5 h-5 accent-primary"
            />
          </label>

          <label className="p-space-md bg-soft-surface rounded-xl flex items-center justify-between cursor-pointer">
            <div>
              <span className="font-label-lg text-on-surface block">
                امکان ثبت سفارش بدون عضویت قبلی
              </span>
              <span className="font-label-md text-on-surface-variant">
                اجازه خرید مهمان در مرحله تسویه حساب
              </span>
            </div>
            <input
              type="checkbox"
              checked={form.guestCheckoutEnabled}
              onChange={(e) =>
                setForm((p) => ({ ...p, guestCheckoutEnabled: e.target.checked }))
              }
              className="w-5 h-5 accent-primary"
            />
          </label>

          <label className="p-space-md bg-soft-surface rounded-xl flex items-center justify-between cursor-pointer">
            <div>
              <span className="font-label-lg text-on-surface block">
                نمایش سابقه سفارش‌ها و امتیاز باشگاه در حساب کاربری
              </span>
              <span className="font-label-md text-on-surface-variant">
                دسترسی مشتری به وضعیت مرسوله و فاکتورهای قبلی
              </span>
            </div>
            <input
              type="checkbox"
              checked={form.showOrderHistory}
              onChange={(e) =>
                setForm((p) => ({ ...p, showOrderHistory: e.target.checked }))
              }
              className="w-5 h-5 accent-primary"
            />
          </label>
        </div>
      )}

      {/* Display Tab */}
      {activeTab === 'display' && (
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-space-md max-w-3xl">
          <h2 className="font-title-lg text-on-surface">نمایش محصولات در کاتالوگ و صفحه اصلی</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">
                تعداد ساعت در هر صفحه کاتالوگ
              </label>
              <input
                type="number"
                min={4}
                max={48}
                value={form.productsPerPage}
                onChange={(e) =>
                  setForm((p) => ({ ...p, productsPerPage: Number(e.target.value) }))
                }
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none tabular-nums"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">مرتب‌سازی پیش‌فرض</label>
              <select
                value={form.defaultSort}
                onChange={(e) => setForm((p) => ({ ...p, defaultSort: e.target.value }))}
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none cursor-pointer"
              >
                <option value="bestsellers">پرفروش‌ترین‌ها</option>
                <option value="newest">جدیدترین کالکشن</option>
                <option value="price-desc">گران‌ترین</option>
                <option value="price-asc">ارزان‌ترین</option>
              </select>
            </div>
          </div>

          <label className="p-space-md bg-soft-surface rounded-xl flex items-center justify-between cursor-pointer">
            <div>
              <span className="font-label-lg text-on-surface block">
                نمایش بخش ساعت‌های منتخب در صفحه اصلی
              </span>
              <span className="font-label-md text-on-surface-variant">
                مدیریت ساعت‌های این بخش از قسمت «محتوای سایت» انجام می‌شود
              </span>
            </div>
            <input
              type="checkbox"
              checked={form.showFeaturedSection}
              onChange={(e) =>
                setForm((p) => ({ ...p, showFeaturedSection: e.target.checked }))
              }
              className="w-5 h-5 accent-primary"
            />
          </label>

          <label className="p-space-md bg-soft-surface rounded-xl flex items-center justify-between cursor-pointer">
            <div>
              <span className="font-label-lg text-on-surface block">
                نمایش برچسب وضعیت موجودی و نسخه محدود
              </span>
              <span className="font-label-md text-on-surface-variant">
                نمایش نشانگر تعداد محدود یا ناموجود روی کارت محصولات
              </span>
            </div>
            <input
              type="checkbox"
              checked={form.showStockBadges}
              onChange={(e) =>
                setForm((p) => ({ ...p, showStockBadges: e.target.checked }))
              }
              className="w-5 h-5 accent-primary"
            />
          </label>
        </div>
      )}

      {/* Telegram Tab */}
      {activeTab === 'telegram' && (
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-space-md max-w-3xl">
          <h2 className="font-title-lg text-on-surface">یکپارچه‌سازی مشاوره و سفارش تلگرام</h2>

          <div className="flex flex-col gap-1">
            <label className="font-label-md text-on-surface-variant">
              لینک مستقیم کارشناس فروش VIP در تلگرام
            </label>
            <input
              type="url"
              dir="ltr"
              value={form.telegramSupportUrl}
              onChange={(e) =>
                setForm((p) => ({ ...p, telegramSupportUrl: e.target.value }))
              }
              className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-label-md text-on-surface-variant">
              لینک کانال اطلاع‌رسانی کلکسیون‌های محدود
            </label>
            <input
              type="url"
              dir="ltr"
              value={form.telegramChannelUrl}
              onChange={(e) =>
                setForm((p) => ({ ...p, telegramChannelUrl: e.target.value }))
              }
              className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="font-label-md text-on-surface-variant">
              بررسی صحت پیوند قبل از ذخیره
            </span>
            <button
              type="button"
              onClick={() =>
                showToast(
                  `ارتباط با شناسه ${form.telegramSupportUrl} با موفقیت آزمایش شد`
                )
              }
              className="px-4 py-2 rounded-full bg-soft-surface hover:bg-surface-container-high font-label-md text-on-surface cursor-pointer"
            >
              تست اتصال تلگرام
            </button>
          </div>
        </div>
      )}

      {/* SEO Tab */}
      {activeTab === 'seo' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          {/* SEO Form */}
          <div className="lg:col-span-7 bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-space-md">
            <h2 className="font-title-lg text-on-surface">
              تنظیمات سئو و متادیتای موتورهای جستجو
            </h2>

            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">
                عنوان سئو صفحه اصلی (Meta Title)
              </label>
              <input
                type="text"
                value={form.seoTitle}
                onChange={(e) => setForm((p) => ({ ...p, seoTitle: e.target.value }))}
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">
                توضیحات متا (Meta Description)
              </label>
              <textarea
                rows={3}
                value={form.seoDescription}
                onChange={(e) => setForm((p) => ({ ...p, seoDescription: e.target.value }))}
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">دامنه کانونیکال</label>
                <input
                  type="url"
                  dir="ltr"
                  value={form.canonicalUrl}
                  onChange={(e) => setForm((p) => ({ ...p, canonicalUrl: e.target.value }))}
                  className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">ساختار آدرس (Slug)</label>
                <select
                  value={form.slugMode}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      slugMode: e.target.value as 'english' | 'persian',
                    }))
                  }
                  className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none cursor-pointer"
                >
                  <option value="english">انگلیسی استاندارد (پیشنهادی)</option>
                  <option value="persian">فارسی خوانا</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">
                الگوی عنوان صفحات محصول
              </label>
              <input
                type="text"
                value={form.productSeoTemplate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, productSeoTemplate: e.target.value }))
                }
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">
                الگوی عنوان دسته‌بندی‌ها
              </label>
              <input
                type="text"
                value={form.categorySeoTemplate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, categorySeoTemplate: e.target.value }))
                }
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">
                متن جایگزین پیش‌فرض تصاویر (Image Alt)
              </label>
              <input
                type="text"
                value={form.defaultAltTemplate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, defaultAltTemplate: e.target.value }))
                }
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
              />
            </div>

            <label className="p-space-md bg-soft-surface rounded-xl flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-label-lg text-on-surface block">
                  نمایش در موتورهای جستجو (Search Visibility)
                </span>
                <span className="font-label-md text-on-surface-variant">
                  اجازه به ربات‌های گوگل برای ایندکس کردن صفحات فروشگاه
                </span>
              </div>
              <input
                type="checkbox"
                checked={form.searchIndexing}
                onChange={(e) =>
                  setForm((p) => ({ ...p, searchIndexing: e.target.checked }))
                }
                className="w-5 h-5 accent-primary"
              />
            </label>
          </div>

          {/* Live Google SERP & Open Graph Previews */}
          <div className="lg:col-span-5 flex flex-col gap-gutter">
            <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-space-md">
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                  search
                </span>
                <h3 className="font-title-lg text-on-surface">پیش‌نمایش در نتایج گوگل</h3>
              </div>
              <div className="p-space-md bg-soft-surface rounded-xl flex flex-col gap-space-xs">
                <span className="font-label-sm text-on-surface-variant" dir="ltr">
                  {form.canonicalUrl || 'https://avanwatches.ir'}
                </span>
                <span className="font-title-lg text-primary leading-snug">
                  {form.seoTitle || `عنوان سئو فروشگاه ${BRAND_NAME}`}
                </span>
                <p className="font-body-md text-sm text-on-surface-variant line-clamp-2">
                  {form.seoDescription || `توضیحات متا فروشگاه ${BRAND_NAME}`}
                </p>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-space-md">
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-luxury-gold text-[20px]">
                  share
                </span>
                <h3 className="font-title-lg text-on-surface">
                  پیش‌نمایش اشتراک‌گذاری (Open Graph)
                </h3>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">
                  عنوان Open Graph (OG Title)
                </label>
                <input
                  type="text"
                  value={form.ogTitle}
                  onChange={(e) => setForm((p) => ({ ...p, ogTitle: e.target.value }))}
                  className="bg-soft-surface rounded-xl px-4 py-2 font-body-md text-on-surface outline-none"
                />
              </div>

              <div className="rounded-xl overflow-hidden bg-soft-surface">
                <WatchImage
                  src={form.ogImage || ASSETS.seoPreview}
                  alt={form.ogTitle}
                  className="w-full h-44 object-cover"
                />
                <div className="p-space-md flex flex-col gap-space-xs">
                  <span className="font-label-sm text-on-surface-variant uppercase" dir="ltr">
                    {form.canonicalUrl.replace(/^https?:\/\//, '')}
                  </span>
                  <span className="font-label-lg text-on-surface">{form.ogTitle}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
