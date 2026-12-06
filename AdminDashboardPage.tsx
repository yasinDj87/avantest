import { useState } from 'react';
import { Link } from 'react-router-dom';
import { WatchImage } from '../../components/WatchImage';
import { BRAND_NAME } from '../../content';
import { useRepository } from '../../context/RepositoryContext';
import {
  formatCompactToman,
  formatPrice,
  toPersianDigits,
} from '../../utils/persian';

const CHART_DATA = {
  weekly: {
    total: '۱,۲۴۰,۰۰۰,۰۰۰ تومان',
    label: 'عملکرد هفتگی',
    line: 'M 0 120 C 80 110, 120 75, 200 85 C 280 95, 340 40, 420 55 C 500 70, 550 30, 600 40',
    area: 'M 0 120 C 80 110, 120 75, 200 85 C 280 95, 340 40, 420 55 C 500 70, 550 30, 600 40 L 600 180 L 0 180 Z',
    labels: ['شنبه', 'دوشنبه', 'چهارشنبه', 'جمعه'],
  },
  monthly: {
    total: '۴,۸۲۰,۰۰۰,۰۰۰ تومان',
    label: 'عملکرد ماهانه',
    line: 'M 0 140 C 75 130, 100 95, 150 105 C 200 115, 250 60, 300 70 C 350 80, 400 35, 450 45 C 500 55, 550 20, 600 25',
    area: 'M 0 140 C 75 130, 100 95, 150 105 C 200 115, 250 60, 300 70 C 350 80, 400 35, 450 45 C 500 55, 550 20, 600 25 L 600 180 L 0 180 Z',
    labels: ['هفته اول', 'هفته دوم', 'هفته سوم', 'هفته چهارم'],
  },
  yearly: {
    total: '۵۲,۴۰۰,۰۰۰,۰۰۰ تومان',
    label: 'عملکرد سالانه',
    line: 'M 0 155 C 100 140, 150 120, 220 100 C 300 80, 380 90, 440 50 C 510 15, 560 25, 600 15',
    area: 'M 0 155 C 100 140, 150 120, 220 100 C 300 80, 380 90, 440 50 C 510 15, 560 25, 600 15 L 600 180 L 0 180 Z',
    labels: ['بهار', 'تابستان', 'پاییز', 'زمستان'],
  },
} as const;

export function AdminDashboardPage() {
  const { orders, products, customers, adjustProductStock } = useRepository();

  const [period, setPeriod] = useState<keyof typeof CHART_DATA>('monthly');
  const [restockedIds, setRestockedIds] = useState<number[]>([]);

  const newOrdersCount = orders.filter((o) => o.orderStatus === 'جدید').length;
  const lowStockProducts = products.filter((p) => p.stockCount <= 2);
  const topProducts = [...products]
    .sort((a, b) => b.bestsellerScore - a.bestsellerScore)
    .slice(0, 3);
  const recentOrders = orders.slice(0, 5);

  const totalRevenue = orders
    .filter((o) => o.orderStatus !== 'لغو شده')
    .reduce((acc, o) => acc + o.totalAmount, 0);

  const chart = CHART_DATA[period];

  const handleRestock = (productId: number) => {
    adjustProductStock(productId, 5);
    setRestockedIds((prev) => [...prev, productId]);
  };

  return (
    <div className="flex flex-col w-full gap-space-lg">
      {/* Header + Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-space-md">
        <div className="flex flex-col gap-space-xs">
          <span className="font-label-md text-label-md text-on-surface-variant">
            گزارش جامع عملکرد فروشگاه • امروز، ۱۴ دی ۱۴۰۴
          </span>
          <h1 className="font-headline-md text-headline-md text-on-surface">
            نمای کلی مدیریت {BRAND_NAME}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-space-sm">
          <Link
            to="/admin/products/new"
            className="inline-flex items-center gap-space-xs px-space-md py-space-sm rounded-full bg-primary text-on-primary font-label-lg text-label-lg hover:opacity-90 transition-opacity shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>افزودن محصول جدید</span>
          </Link>
          <Link
            to="/admin/discounts"
            className="inline-flex items-center gap-space-xs px-space-md py-space-sm rounded-full bg-soft-surface text-on-surface font-label-lg text-label-lg hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-luxury-gold">
              sell
            </span>
            <span>ثبت کد تخفیف</span>
          </Link>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-space-xs px-space-md py-space-sm rounded-full bg-soft-surface text-on-surface font-label-lg text-label-lg hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span className="w-2 h-2 rounded-full bg-luxury-gold" />
            <span>مشاهده سفارش‌های جدید</span>
          </Link>
          <Link
            to="/admin/site-content"
            className="inline-flex items-center gap-space-xs px-space-md py-space-sm rounded-full bg-soft-surface text-on-surface font-label-lg text-label-lg hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
              edit_note
            </span>
            <span>ویرایش صفحه اصلی</span>
          </Link>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
        <div className="bg-soft-surface rounded-xl p-space-lg flex flex-col justify-between gap-space-md hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="font-label-lg text-label-lg text-on-surface-variant">
              فروش امروز
            </span>
            <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-[20px] text-primary">
                payments
              </span>
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-space-sm">
            <div className="flex items-baseline gap-space-xs">
              <span className="font-headline-md text-headline-md text-on-surface tabular-nums">
                {formatPrice(totalRevenue, false)}
              </span>
              <span className="font-label-md text-label-md text-on-surface-variant">
                تومان
              </span>
            </div>
            <span className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
              <span className="material-symbols-outlined text-[14px]">trending_up</span>
              +۱۲٪
            </span>
          </div>
        </div>

        <div className="bg-soft-surface rounded-xl p-space-lg flex flex-col justify-between gap-space-md hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="font-label-lg text-label-lg text-on-surface-variant">
              فروش ماه
            </span>
            <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-[20px] text-luxury-gold">
                account_balance_wallet
              </span>
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-space-sm">
            <div className="flex items-baseline gap-space-xs">
              <span className="font-headline-md text-headline-md text-on-surface tabular-nums">
                ۴,۸۲۰,۰۰۰,۰۰۰
              </span>
              <span className="font-label-md text-label-md text-on-surface-variant">
                تومان
              </span>
            </div>
            <span className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
              <span className="material-symbols-outlined text-[14px]">trending_up</span>
              +۱۸٪
            </span>
          </div>
        </div>

        <div className="bg-soft-surface rounded-xl p-space-lg flex flex-col justify-between gap-space-md hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="font-label-lg text-label-lg text-on-surface-variant">
              تعداد سفارش‌ها
            </span>
            <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-[20px] text-primary">
                shopping_bag
              </span>
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-space-sm">
            <div className="flex items-baseline gap-space-xs">
              <span className="font-headline-md text-headline-md text-on-surface tabular-nums">
                {toPersianDigits(orders.length)}
              </span>
              <span className="font-label-md text-label-md text-on-surface-variant">
                سفارش
              </span>
            </div>
            <span className="font-label-md text-label-md text-on-surface-variant">
              ثبت‌شده در سیستم
            </span>
          </div>
        </div>

        <div className="bg-soft-surface rounded-xl p-space-lg flex flex-col justify-between gap-space-md hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="font-label-lg text-label-lg text-on-surface-variant">
              سفارش‌های جدید
            </span>
            <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px] text-on-secondary-container">
                pending_actions
              </span>
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-space-sm">
            <div className="flex items-baseline gap-space-xs">
              <span className="font-headline-md text-headline-md text-on-surface tabular-nums">
                {toPersianDigits(newOrdersCount)}
              </span>
              <span className="font-label-md text-label-md text-on-surface-variant">
                سفارش در انتظار بررسی
              </span>
            </div>
          </div>
        </div>

        <div className="bg-soft-surface rounded-xl p-space-lg flex flex-col justify-between gap-space-md hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="font-label-lg text-label-lg text-on-surface-variant">
              مشتریان
            </span>
            <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-[20px] text-primary">
                group
              </span>
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-space-sm">
            <div className="flex items-baseline gap-space-xs">
              <span className="font-headline-md text-headline-md text-on-surface tabular-nums">
                {toPersianDigits(customers.filter((c) => c.status === 'active').length)}
              </span>
              <span className="font-label-md text-label-md text-on-surface-variant">
                مشتری فعال باشگاه
              </span>
            </div>
          </div>
        </div>

        <div className="bg-soft-surface rounded-xl p-space-lg flex flex-col justify-between gap-space-md hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="font-label-lg text-label-lg text-on-surface-variant">
              محصولات کم‌موجود
            </span>
            <div className="w-10 h-10 rounded-full bg-error-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px] text-on-error-container">
                inventory_2
              </span>
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-space-sm">
            <div className="flex items-baseline gap-space-xs">
              <span className="font-headline-md text-headline-md text-on-error-container tabular-nums">
                {toPersianDigits(lowStockProducts.length)}
              </span>
              <span className="font-label-md text-label-md text-on-error-container">
                محصول با هشدار موجودی
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Analytics + Tables */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        <div className="lg:col-span-8 flex flex-col gap-gutter">
          {/* Interactive Chart */}
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
              <div className="flex flex-col gap-space-xs">
                <h2 className="font-title-lg text-title-lg text-on-surface">
                  نمودار فروش
                </h2>
                <div className="flex items-baseline gap-space-sm">
                  <span className="font-headline-sm text-headline-sm text-on-surface tabular-nums">
                    {chart.total}
                  </span>
                  <span className="font-label-md text-label-md text-on-surface-variant">
                    {chart.label}
                  </span>
                </div>
              </div>

              <div
                className="inline-flex items-center p-space-xs rounded-full bg-soft-surface self-start sm:self-auto"
                role="tablist"
              >
                {[
                  { id: 'weekly', label: 'هفتگی' },
                  { id: 'monthly', label: 'ماهانه' },
                  { id: 'yearly', label: 'سالانه' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPeriod(tab.id as keyof typeof CHART_DATA)}
                    className={`px-space-md py-space-xs rounded-full font-label-md text-label-md transition-all cursor-pointer ${
                      period === tab.id
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative w-full h-56">
              <svg
                className="w-full h-full overflow-visible"
                preserveAspectRatio="none"
                viewBox="0 0 600 180"
              >
                <defs>
                  <linearGradient id="avanChartGrad" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="currentColor" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <g className="text-luxury-gold">
                  <path d={chart.area} fill="url(#avanChartGrad)" />
                </g>
                <g className="text-primary">
                  <path
                    d={chart.line}
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="2.5"
                  />
                </g>
                <g className="text-luxury-gold">
                  <circle cx="150" cy="105" fill="currentColor" r="4" />
                  <circle cx="300" cy="70" fill="currentColor" r="4" />
                  <circle cx="450" cy="45" fill="currentColor" r="4" />
                  <circle cx="600" cy="25" fill="currentColor" r="5" />
                </g>
              </svg>
            </div>

            <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant pt-space-xs">
              {chart.labels.map((lbl, idx) => (
                <span key={idx}>{lbl}</span>
              ))}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title-lg text-title-lg text-on-surface">
                سفارش‌های اخیر
              </h2>
              <Link
                to="/admin/orders"
                className="inline-flex items-center gap-space-xs font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
              >
                <span>مشاهده همه</span>
                <span className="material-symbols-outlined text-[18px]">
                  chevron_left
                </span>
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="text-on-surface-variant font-label-md text-label-md">
                    <th className="pb-space-md font-medium">شماره سفارش</th>
                    <th className="pb-space-md font-medium">مشتری</th>
                    <th className="pb-space-md font-medium">مبلغ</th>
                    <th className="pb-space-md font-medium">وضعیت</th>
                    <th className="pb-space-md font-medium">تاریخ</th>
                  </tr>
                </thead>
                <tbody className="font-body-md text-body-md text-on-surface">
                  {recentOrders.map((ord) => (
                    <tr
                      key={ord.id}
                      className="hover:bg-soft-surface transition-colors rounded-lg"
                    >
                      <td
                        className="py-space-md ps-space-sm rounded-s-lg font-label-lg text-label-lg"
                        dir="ltr"
                      >
                        <Link to="/admin/orders" className="hover:text-luxury-gold">
                          {ord.id}
                        </Link>
                      </td>
                      <td className="py-space-md">{ord.customerName}</td>
                      <td className="py-space-md tabular-nums">
                        {formatPrice(ord.totalAmount)}
                      </td>
                      <td className="py-space-md">
                        <span
                          className={`inline-flex items-center px-space-sm py-space-xs rounded-full font-label-sm text-label-sm ${
                            ord.orderStatus === 'جدید'
                              ? 'bg-secondary-container text-on-secondary-container'
                              : ord.orderStatus === 'ارسال شده'
                              ? 'bg-primary text-on-primary'
                              : ord.orderStatus === 'لغو شده'
                              ? 'bg-error-container text-on-error-container'
                              : 'bg-surface-container-high text-on-surface'
                          }`}
                        >
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="py-space-md pe-space-sm rounded-e-lg text-on-surface-variant">
                        {ord.date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Side Widgets */}
        <div className="lg:col-span-4 flex flex-col gap-gutter">
          {/* Top Products */}
          <div className="bg-soft-surface rounded-xl p-space-lg flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title-lg text-title-lg text-on-surface">
                محصولات پرفروش
              </h2>
              <span className="font-label-md text-label-md text-on-surface-variant">
                این ماه
              </span>
            </div>

            <div className="flex flex-col gap-space-md">
              {topProducts.map((prod) => (
                <Link
                  key={prod.id}
                  to={`/admin/products/${prod.id}`}
                  className="flex items-center gap-space-md bg-surface-container-lowest p-space-sm rounded-xl shadow-sm hover:shadow-md transition-shadow text-start cursor-pointer"
                >
                  <WatchImage
                    src={prod.image}
                    alt={prod.name}
                    className="w-14 h-14 rounded-lg object-cover bg-soft-surface shrink-0"
                  />
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="font-label-lg text-label-lg text-on-surface truncate">
                      {prod.name}
                    </span>
                    <span className="font-label-md text-label-md text-on-surface-variant tabular-nums">
                      {toPersianDigits(Math.round(prod.bestsellerScore / 3))} فروش
                    </span>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <span className="font-label-lg text-label-lg text-on-surface tabular-nums">
                      {formatCompactToman(prod.price * 12)}
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      تومان
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Low Stock Alerts */}
          <div className="bg-soft-surface rounded-xl p-space-lg flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-[20px] text-on-error-container">
                  warning
                </span>
                <h2 className="font-title-lg text-title-lg text-on-surface">
                  هشدار موجودی
                </h2>
              </div>
              <span className="px-space-sm py-space-xs rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm tabular-nums">
                {toPersianDigits(lowStockProducts.length)} مورد
              </span>
            </div>

            <div className="flex flex-col gap-space-sm">
              {lowStockProducts.slice(0, 4).map((prod) => {
                const restocked = restockedIds.includes(prod.id);
                return (
                  <div
                    key={prod.id}
                    className="flex items-center justify-between gap-space-sm bg-surface-container-lowest p-space-md rounded-xl"
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="font-label-lg text-label-lg text-on-surface truncate">
                        {prod.name}
                      </span>
                      <span className="font-label-md text-label-md text-on-error-container tabular-nums">
                        {prod.stockCount === 0
                          ? 'ناموجود در انبار'
                          : `فقط ${toPersianDigits(prod.stockCount)} عدد باقی‌مانده`}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={restocked}
                      onClick={() => handleRestock(prod.id)}
                      className={`px-space-md py-space-xs rounded-full font-label-md text-label-md transition-colors shrink-0 cursor-pointer ${
                        restocked
                          ? 'bg-secondary-container text-on-secondary-container'
                          : 'bg-soft-surface text-on-surface hover:bg-primary hover:text-on-primary'
                      }`}
                    >
                      {restocked ? 'شارژ شد (+۵)' : 'شارژ موجودی'}
                    </button>
                  </div>
                );
              })}
              {lowStockProducts.length === 0 && (
                <div className="bg-surface-container-lowest p-space-md rounded-xl text-center font-label-md text-on-surface-variant">
                  موجودی تمام ساعت‌ها در وضعیت مطلوب است.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
