import { useEffect, useMemo, useState } from 'react';
import { WatchImage } from '../../components/WatchImage';
import { Order } from '../../content/types';
import { useRepository } from '../../context/RepositoryContext';
import {
  formatCompactToman,
  formatPrice,
  toPersianDigits,
} from '../../utils/persian';

const STATUS_TABS: Array<'همه' | Order['orderStatus']> = [
  'همه',
  'جدید',
  'در حال پردازش',
  'ارسال شده',
  'تحویل شده',
  'لغو شده',
];

const ORDER_STATUS_OPTIONS: Order['orderStatus'][] = [
  'جدید',
  'در حال پردازش',
  'ارسال شده',
  'تحویل شده',
  'لغو شده',
];

function getOrderStatusPill(status: Order['orderStatus']) {
  switch (status) {
    case 'جدید':
      return 'bg-secondary-container text-on-secondary-container';
    case 'در حال پردازش':
      return 'bg-primary text-on-primary';
    case 'ارسال شده':
      return 'bg-soft-surface text-on-surface border border-outline-variant/40';
    case 'تحویل شده':
      return 'bg-emerald-50 text-emerald-700';
    case 'لغو شده':
      return 'bg-error-container text-on-error-container';
  }
}

function getPaymentStatusPill(status: Order['paymentStatus']) {
  switch (status) {
    case 'پرداخت شده':
      return 'bg-emerald-50 text-emerald-700';
    case 'در انتظار':
      return 'bg-secondary-container text-on-secondary-container';
    case 'ناموفق':
      return 'bg-error-container text-on-error-container';
  }
}

export function AdminOrdersPage() {
  const { orders, updateOrderStatus, updateOrderNote, showToast } =
    useRepository();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'همه' | Order['orderStatus']>('همه');
  const [paymentFilter, setPaymentFilter] = useState<'همه' | Order['paymentStatus']>('همه');
  const [shippingFilter, setShippingFilter] = useState<'همه' | Order['shippingStatus']>('همه');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(orders[0]?.id ?? '');
  const [noteDraft, setNoteDraft] = useState<string>(orders[0]?.adminNote ?? '');

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'همه' || o.orderStatus === statusFilter;
      const matchPayment = paymentFilter === 'همه' || o.paymentStatus === paymentFilter;
      const matchShipping =
        shippingFilter === 'همه' || o.shippingStatus === shippingFilter;
      return matchSearch && matchStatus && matchPayment && matchShipping;
    });
  }, [orders, search, statusFilter, paymentFilter, shippingFilter]);

  const selectedOrder = useMemo(
    () =>
      orders.find((o) => o.id === selectedOrderId) ??
      filteredOrders[0] ??
      orders[0] ??
      null,
    [orders, filteredOrders, selectedOrderId]
  );

  useEffect(() => {
    if (selectedOrder) {
      setNoteDraft(selectedOrder.adminNote);
    }
  }, [selectedOrder?.id, selectedOrder?.adminNote]);

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const processingCount = orders.filter(
      (o) => o.orderStatus === 'جدید' || o.orderStatus === 'در حال پردازش'
    ).length;
    const shippedCount = orders.filter((o) => o.orderStatus === 'ارسال شده').length;
    const paidRevenue = orders
      .filter((o) => o.paymentStatus === 'پرداخت شده')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    return { totalOrders, processingCount, shippedCount, paidRevenue };
  }, [orders]);

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('همه');
    setPaymentFilter('همه');
    setShippingFilter('همه');
    showToast('فیلترهای سفارش بازنشانی شد', 'info');
  };

  return (
    <div className="flex flex-col gap-space-lg">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div>
          <h1 className="font-headline-md text-headline-md text-on-surface">
            مدیریت سفارش‌ها
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
            بررسی وضعیت پرداخت، صدور فاکتور چاپی و پیگیری مرسوله‌های بیمه‌شده VIP
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-space-xs px-space-md py-space-sm rounded-full bg-surface-container-lowest text-on-surface hover:bg-surface-container-high font-label-lg text-label-lg transition-colors cursor-pointer self-start no-print"
        >
          <span className="material-symbols-outlined text-[18px]">print</span>
          <span>چاپ گزارش سفارش‌ها</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter no-print">
        <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <p className="font-label-md text-on-surface-variant">کل سفارش‌ها</p>
            <p className="font-headline-sm text-on-surface mt-1 tabular-nums">
              {toPersianDigits(stats.totalOrders)} سفارش
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-soft-surface flex items-center justify-center">
            <span className="material-symbols-outlined text-on-surface">
              shopping_bag
            </span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <p className="font-label-md text-on-surface-variant">
              در حال پردازش و جدید
            </p>
            <p className="font-headline-sm text-on-surface mt-1 tabular-nums">
              {toPersianDigits(stats.processingCount)} مورد
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-secondary-container/60 flex items-center justify-center">
            <span className="material-symbols-outlined text-on-secondary-container">
              hourglass_top
            </span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <p className="font-label-md text-on-surface-variant">ارسال شده</p>
            <p className="font-headline-sm text-on-surface mt-1 tabular-nums">
              {toPersianDigits(stats.shippedCount)} مرسوله
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-soft-surface flex items-center justify-center">
            <span className="material-symbols-outlined text-luxury-gold">
              local_shipping
            </span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <p className="font-label-md text-on-surface-variant">فروش تایید شده</p>
            <p className="font-headline-sm text-on-surface mt-1 tabular-nums">
              {formatCompactToman(stats.paidRevenue)} تومان
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-soft-surface flex items-center justify-center">
            <span className="material-symbols-outlined text-luxury-gold">
              payments
            </span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-space-md no-print">
        <div className="flex flex-wrap items-center gap-space-md">
          <div className="flex-1 min-w-[220px] flex items-center gap-space-sm bg-soft-surface rounded-xl px-space-md py-space-sm">
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو بر اساس شماره سفارش، نام مشتری، موبایل یا شهر..."
              className="bg-transparent outline-none w-full font-body-md text-on-surface placeholder:text-on-surface-variant"
            />
          </div>

          <select
            value={paymentFilter}
            onChange={(e) =>
              setPaymentFilter(e.target.value as 'همه' | Order['paymentStatus'])
            }
            className="bg-soft-surface rounded-xl px-space-md py-space-sm font-label-lg text-on-surface outline-none cursor-pointer"
          >
            <option value="همه">همه وضعیت‌های پرداخت</option>
            <option value="پرداخت شده">پرداخت شده</option>
            <option value="در انتظار">در انتظار</option>
            <option value="ناموفق">ناموفق</option>
          </select>

          <select
            value={shippingFilter}
            onChange={(e) =>
              setShippingFilter(e.target.value as 'همه' | Order['shippingStatus'])
            }
            className="bg-soft-surface rounded-xl px-space-md py-space-sm font-label-lg text-on-surface outline-none cursor-pointer"
          >
            <option value="همه">همه وضعیت‌های ارسال</option>
            <option value="آماده‌سازی">آماده‌سازی</option>
            <option value="ارسال شده">ارسال شده</option>
            <option value="تحویل مشتری">تحویل مشتری</option>
            <option value="لغو ارسال">لغو ارسال</option>
          </select>

          <button
            type="button"
            onClick={handleResetFilters}
            className="px-space-md py-space-sm rounded-xl bg-soft-surface hover:bg-surface-container-high font-label-md text-on-surface-variant transition-colors cursor-pointer"
          >
            پاک کردن فیلترها
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-space-xs">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab;
            const count =
              tab === 'همه'
                ? orders.length
                : orders.filter((o) => o.orderStatus === tab).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`inline-flex items-center gap-1.5 px-space-md py-1.5 rounded-full font-label-md transition-all cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-soft-surface text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    active ? 'text-luxury-gold' : 'text-on-surface-variant'
                  }`}
                >
                  ({toPersianDigits(count)})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Master-Detail Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter items-start">
        {/* Orders Table */}
        <div className="xl:col-span-7 bg-surface-container-lowest rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden no-print">
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="bg-soft-surface/70 text-on-surface-variant font-label-md border-b border-surface-container-high">
                  <th className="py-3 px-4">شماره سفارش</th>
                  <th className="py-3 px-4">مشتری</th>
                  <th className="py-3 px-4">مبلغ</th>
                  <th className="py-3 px-4">پرداخت</th>
                  <th className="py-3 px-4">وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high/70">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-12 text-center text-on-surface-variant"
                    >
                      سفارشی مطابق با فیلترهای انتخاب‌شده یافت نشد.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const isSelected = selectedOrder?.id === order.id;
                    return (
                      <tr
                        key={order.id}
                        onClick={() => setSelectedOrderId(order.id)}
                        className={`transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-soft-surface/90 border-s-4 border-luxury-gold'
                            : 'hover:bg-soft-surface/50'
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          <div
                            className="font-label-lg text-on-surface tabular-nums"
                            dir="ltr"
                          >
                            {order.id}
                          </div>
                          <div className="font-label-sm text-on-surface-variant tabular-nums">
                            {order.date} • {order.time}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-label-lg text-on-surface">
                            {order.customerName}
                          </div>
                          <div className="font-label-sm text-on-surface-variant tabular-nums">
                            {order.city} • {order.customerPhone}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-label-lg text-on-surface tabular-nums whitespace-nowrap">
                          {formatPrice(order.totalAmount)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full font-label-sm whitespace-nowrap ${getPaymentStatusPill(
                              order.paymentStatus
                            )}`}
                          >
                            {order.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full font-label-sm whitespace-nowrap ${getOrderStatusPill(
                              order.orderStatus
                            )}`}
                          >
                            {order.orderStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sticky Order Detail Drawer */}
        <div className="xl:col-span-5 xl:sticky xl:top-20">
          {selectedOrder ? (
            <div className="bg-surface-container-lowest rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-space-lg flex flex-col gap-space-md">
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-space-md pb-space-md border-b border-surface-container-high">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="font-headline-sm text-on-surface tabular-nums"
                      dir="ltr"
                    >
                      {selectedOrder.id}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label-sm ${getOrderStatusPill(
                        selectedOrder.orderStatus
                      )}`}
                    >
                      {selectedOrder.orderStatus}
                    </span>
                  </div>
                  <p className="font-label-md text-on-surface-variant mt-1 tabular-nums">
                    ثبت شده در {selectedOrder.date} ساعت {selectedOrder.time}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-soft-surface hover:bg-surface-container-high font-label-md text-on-surface transition-colors cursor-pointer no-print"
                >
                  <span className="material-symbols-outlined text-[16px]">print</span>
                  <span>فاکتور</span>
                </button>
              </div>

              {/* Status Control */}
              <div className="bg-soft-surface rounded-xl p-space-md flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm no-print">
                <span className="font-label-lg text-on-surface">
                  تغییر وضعیت سفارش
                </span>
                <select
                  value={selectedOrder.orderStatus}
                  onChange={(e) =>
                    updateOrderStatus(
                      selectedOrder.id,
                      e.target.value as Order['orderStatus']
                    )
                  }
                  className="bg-pure-white rounded-xl px-space-md py-2 font-label-lg text-on-surface outline-none border border-surface-container-high cursor-pointer"
                >
                  {ORDER_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Customer & Address */}
              <div className="bg-soft-surface/70 rounded-xl p-space-md flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label-lg text-on-surface">
                    {selectedOrder.customerName}
                  </span>
                  <span className="font-label-md text-on-surface-variant tabular-nums">
                    {selectedOrder.customerPhone}
                  </span>
                </div>
                <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
                  {selectedOrder.address}
                </p>
                <div className="flex flex-wrap gap-3 text-xs text-on-surface-variant pt-1 tabular-nums">
                  <span>کد پستی: {selectedOrder.postalCode}</span>
                  <span>•</span>
                  <span>{selectedOrder.shippingMethod}</span>
                </div>
                <div className="text-xs text-on-surface-variant">
                  روش پرداخت: {selectedOrder.paymentMethod} (
                  {selectedOrder.paymentStatus})
                </div>
              </div>

              {/* Items */}
              <div className="flex flex-col gap-space-sm">
                <h3 className="font-label-lg text-on-surface">اقلام سفارش</h3>
                <div className="flex flex-col gap-2">
                  {selectedOrder.items.map((item, idx) => (
                    <div
                      key={`${item.productId}-${idx}`}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-soft-surface/60"
                    >
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-pure-white shrink-0">
                        <WatchImage
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-label-lg text-sm text-on-surface truncate">
                          {item.name}
                        </p>
                        <p className="font-label-sm text-on-surface-variant truncate">
                          {item.subtitle} • تعداد: {toPersianDigits(item.quantity)}
                        </p>
                      </div>
                      <div className="font-label-lg text-sm text-on-surface tabular-nums whitespace-nowrap">
                        {formatPrice(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-surface-container-high">
                  <span className="font-label-lg text-on-surface">
                    مبلغ نهایی فاکتور
                  </span>
                  <span className="font-title-lg text-on-surface tabular-nums">
                    {formatPrice(selectedOrder.totalAmount)}
                  </span>
                </div>
              </div>

              {/* Timeline */}
              <div className="flex flex-col gap-space-sm">
                <h3 className="font-label-lg text-on-surface">تاریخچه پیگیری</h3>
                <div className="flex flex-col gap-2.5 pe-2 border-s-2 border-surface-container-high">
                  {selectedOrder.timeline.map((ev, i) => (
                    <div key={i} className="relative ps-4">
                      <span
                        className={`w-2.5 h-2.5 rounded-full absolute -start-[6px] top-1.5 ${
                          ev.tone === 'gold'
                            ? 'bg-luxury-gold'
                            : ev.tone === 'primary'
                            ? 'bg-primary'
                            : 'bg-outline-variant'
                        }`}
                      />
                      <p className="font-label-md text-on-surface">{ev.title}</p>
                      <p className="font-label-sm text-on-surface-variant tabular-nums">
                        {ev.timestamp}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Admin Note */}
              <div className="flex flex-col gap-space-xs no-print">
                <label className="font-label-lg text-on-surface">
                  یادداشت داخلی مدیر
                </label>
                <textarea
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="یادداشت مربوط به بسته‌بندی، ارسال یا هماهنگی تلفنی..."
                  className="w-full bg-soft-surface rounded-xl p-3 font-body-md text-sm text-on-surface outline-none resize-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => updateOrderNote(selectedOrder.id, noteDraft)}
                    className="px-4 py-2 rounded-full bg-primary text-on-primary font-label-md hover:bg-deep-charcoal transition-colors cursor-pointer"
                  >
                    ذخیره یادداشت
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-surface-container-lowest rounded-xl p-space-xl text-center text-on-surface-variant">
              سفارشی برای نمایش انتخاب نشده است.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
