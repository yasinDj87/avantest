import React, { useEffect, useMemo, useState } from 'react';
import { BRAND_NAME } from '../../content';
import { Customer } from '../../content/types';
import { useRepository } from '../../context/RepositoryContext';
import { downloadCsv, formatCompactToman, formatPrice, toPersianDigits } from '../../utils/persian';

export function AdminCustomersPage() {
  const { customers, toggleCustomerStatus, updateCustomerNote, showToast } = useRepository();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'blocked'>('all');
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      const matchQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchQuery && matchStatus;
    });
  }, [customers, search, statusFilter]);

  const selectedCustomer: Customer | null = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) ?? null,
    [customers, selectedCustomerId]
  );

  useEffect(() => {
    if (selectedCustomer) {
      setNoteDraft(selectedCustomer.note);
    }
  }, [selectedCustomer]);

  const stats = useMemo(() => {
    const total = customers.length;
    const vipCount = customers.filter((c) => c.vip).length;
    const totalRevenue = customers.reduce((s, c) => s + c.totalSpent, 0);
    const repeatOrders = customers.filter((c) => c.ordersCount > 1).length;
    return { total, vipCount, totalRevenue, repeatOrders };
  }, [customers]);

  const handleExportCsv = () => {
    downloadCsv(
      'avan-watches-customers.csv',
      ['شناسه', 'نام و نام خانوادگی', 'تلفن', 'ایمیل', 'تعداد سفارش', 'مجموع خرید (تومان)', 'وضعیت', 'VIP'],
      filteredCustomers.map((c) => [
        c.id,
        c.name,
        c.phone,
        c.email,
        c.ordersCount,
        c.totalSpent,
        c.status === 'active' ? 'فعال' : 'مسدود',
        c.vip ? 'بله' : 'خیر',
      ])
    );
    showToast('فایل اکسل (CSV) مشتریان آماده و دانلود شد');
  };

  return (
    <div className="flex flex-col gap-space-lg">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div>
          <h1 className="font-headline-md text-headline-md text-on-surface">
            مدیریت مشتریان و باشگاه VIP
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
            تحلیل وفاداری کلکسیونرها، امتیازهای باشگاه {BRAND_NAME} و سابقه سفارش‌های ثبت‌شده
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-space-xs px-space-md py-space-sm rounded-full bg-primary text-on-primary hover:bg-deep-charcoal font-label-lg text-label-lg transition-colors cursor-pointer self-start"
        >
          <span className="material-symbols-outlined text-[18px]">download</span>
          <span>خروجی CSV مشتریان</span>
        </button>
      </div>

      {/* KPIs + Sparkline */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
        <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <p className="font-label-md text-on-surface-variant">کل اعضای ثبت‌نامی</p>
            <p className="font-headline-sm text-on-surface mt-1 tabular-nums">
              {toPersianDigits(stats.total)} مشتری
            </p>
            <p className="font-label-sm text-luxury-gold mt-1 tabular-nums">
              {toPersianDigits(stats.vipCount)} عضو ویژه VIP
            </p>
          </div>
          <svg className="w-24 h-12 text-luxury-gold" viewBox="0 0 100 40" fill="none">
            <path
              d="M2 34 C 18 30, 26 22, 40 24 C 54 26, 66 12, 82 14 L 98 6"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <p className="font-label-md text-on-surface-variant">ارزش کل خرید مشتریان</p>
            <p className="font-headline-sm text-on-surface mt-1 tabular-nums">
              {formatCompactToman(stats.totalRevenue)} تومان
            </p>
            <p className="font-label-sm text-on-surface-variant mt-1">
              میانگین سفارش باکیفیت لوکس
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-soft-surface flex items-center justify-center">
            <span className="material-symbols-outlined text-luxury-gold">diamond</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <p className="font-label-md text-on-surface-variant">مشتریان با خرید مجدد</p>
            <p className="font-headline-sm text-on-surface mt-1 tabular-nums">
              {toPersianDigits(stats.repeatOrders)} کلکسیونر
            </p>
            <p className="font-label-sm text-emerald-700 mt-1">نرخ وفاداری بالا</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-soft-surface flex items-center justify-center">
            <span className="material-symbols-outlined text-on-surface">workspace_premium</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div className="flex-1 flex items-center gap-space-sm bg-soft-surface rounded-xl px-space-md py-space-sm">
          <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو بر اساس نام، شماره موبایل یا ایمیل..."
            className="bg-transparent outline-none w-full font-body-md text-on-surface placeholder:text-on-surface-variant"
          />
        </div>

        <div className="flex items-center gap-space-xs">
          {[
            { id: 'all', label: 'همه' },
            { id: 'active', label: 'فعال' },
            { id: 'blocked', label: 'مسدود' },
          ].map((pill) => {
            const active = statusFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id as 'all' | 'active' | 'blocked')}
                className={`px-space-md py-1.5 rounded-full font-label-md transition-all cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-soft-surface text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface-container-lowest rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="bg-soft-surface/70 text-on-surface-variant font-label-md border-b border-surface-container-high">
                <th className="py-3 px-4">مشتری</th>
                <th className="py-3 px-4">اطلاعات تماس</th>
                <th className="py-3 px-4">سفارش‌ها</th>
                <th className="py-3 px-4">مجموع خرید</th>
                <th className="py-3 px-4">امتیاز باشگاه</th>
                <th className="py-3 px-4">وضعیت</th>
                <th className="py-3 px-4">جزئیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high/70">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-on-surface-variant">
                    مشتری مطابق با جستجوی شما یافت نشد.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    onClick={() => setSelectedCustomerId(customer.id)}
                    className="hover:bg-soft-surface/60 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-label-lg shrink-0">
                          {customer.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-label-lg text-on-surface">
                              {customer.name}
                            </span>
                            {customer.vip && (
                              <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[10px] font-bold">
                                VIP
                              </span>
                            )}
                          </div>
                          <span className="font-label-sm text-on-surface-variant tabular-nums">
                            عضویت: {customer.joined}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-label-md text-on-surface tabular-nums">
                        {customer.phone}
                      </div>
                      <div className="font-label-sm text-on-surface-variant" dir="ltr">
                        {customer.email}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-label-lg text-on-surface tabular-nums">
                      {toPersianDigits(customer.ordersCount)} سفارش
                    </td>
                    <td className="py-3.5 px-4 font-label-lg text-on-surface tabular-nums whitespace-nowrap">
                      {formatPrice(customer.totalSpent)}
                    </td>
                    <td className="py-3.5 px-4 font-label-md text-luxury-gold tabular-nums">
                      {toPersianDigits(customer.points.toLocaleString('en-US'))} امتیاز
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full font-label-sm ${
                          customer.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-error-container text-on-error-container'
                        }`}
                      >
                        {customer.status === 'active' ? 'فعال' : 'مسدود'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCustomerId(customer.id);
                        }}
                        className="px-3 py-1.5 rounded-full bg-soft-surface hover:bg-surface-container-high font-label-md text-on-surface transition-colors cursor-pointer"
                      >
                        مشاهده پرونده
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-Over Customer Detail Drawer */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-on-surface/35 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-pure-white h-full overflow-y-auto shadow-2xl p-space-lg flex flex-col gap-space-md">
            <div className="flex items-center justify-between pb-space-md border-b border-surface-container-high">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center font-title-lg">
                  {selectedCustomer.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-title-lg text-on-surface">
                      {selectedCustomer.name}
                    </h2>
                    {selectedCustomer.vip && (
                      <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-bold">
                        VIP Club
                      </span>
                    )}
                  </div>
                  <p className="font-label-sm text-on-surface-variant tabular-nums">
                    عضو از {selectedCustomer.joined} • آخرین خرید: {selectedCustomer.lastOrder}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomerId(null)}
                className="p-2 rounded-full hover:bg-soft-surface text-on-surface-variant cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* VIP & Loyalty Summary Card */}
            <div className="bg-primary text-on-primary rounded-xl p-space-md flex items-center justify-between">
              <div>
                <span className="font-label-sm text-luxury-gold block">
                  امتیاز باشگاه مشتریان {BRAND_NAME}
                </span>
                <span className="font-headline-sm tabular-nums mt-1 block">
                  {toPersianDigits(selectedCustomer.points.toLocaleString('en-US'))} امتیاز
                </span>
              </div>
              <div className="text-end">
                <span className="font-label-sm text-on-primary/70 block">مجموع خرید</span>
                <span className="font-title-lg text-luxury-gold tabular-nums">
                  {formatPrice(selectedCustomer.totalSpent)}
                </span>
              </div>
            </div>

            {/* Contact & Addresses */}
            <div className="bg-soft-surface rounded-xl p-space-md flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-on-surface-variant">تلفن همراه</span>
                <span className="font-label-lg text-on-surface tabular-nums">
                  {selectedCustomer.phone}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-label-md text-on-surface-variant">ایمیل</span>
                <span className="font-label-md text-on-surface" dir="ltr">
                  {selectedCustomer.email}
                </span>
              </div>
              <div className="pt-2 border-t border-surface-container-high">
                <span className="font-label-md text-on-surface-variant block mb-1">
                  آدرس‌های ثبت‌شده
                </span>
                {selectedCustomer.addresses.length === 0 ? (
                  <span className="font-label-sm text-on-surface-variant">
                    آدرسی ثبت نشده است.
                  </span>
                ) : (
                  <ul className="flex flex-col gap-1.5">
                    {selectedCustomer.addresses.map((addr, idx) => (
                      <li key={idx} className="font-body-md text-sm text-on-surface">
                        • {addr}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Order History */}
            <div className="flex flex-col gap-space-xs">
              <h3 className="font-label-lg text-on-surface">سابقه سفارش‌ها</h3>
              {selectedCustomer.orders.length === 0 ? (
                <p className="font-label-md text-on-surface-variant bg-soft-surface rounded-xl p-3">
                  هنوز سفارشی ثبت نشده است.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {selectedCustomer.orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="bg-soft-surface rounded-xl p-3 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-label-lg text-sm text-on-surface">{ord.item}</p>
                        <p className="font-label-sm text-on-surface-variant tabular-nums">
                          {ord.id} • {ord.date}
                        </p>
                      </div>
                      <div className="text-end">
                        <p className="font-label-lg text-sm text-on-surface tabular-nums">
                          {ord.price} تومان
                        </p>
                        <p className="font-label-sm text-luxury-gold">{ord.state}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Manager Note */}
            <div className="flex flex-col gap-space-xs">
              <label className="font-label-lg text-on-surface">یادداشت اختصاصی مدیر</label>
              <textarea
                rows={3}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="ترجیحات مشتری، مدل‌های مورد علاقه یا توضیحات پیگیری..."
                className="w-full bg-soft-surface rounded-xl p-3 font-body-md text-sm text-on-surface outline-none resize-none"
              />
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => toggleCustomerStatus(selectedCustomer.id)}
                  className={`px-4 py-2 rounded-full font-label-md transition-colors cursor-pointer ${
                    selectedCustomer.status === 'active'
                      ? 'bg-error-container text-on-error-container hover:opacity-90'
                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  {selectedCustomer.status === 'active'
                    ? 'مسدود کردن حساب مشتری'
                    : 'رفع مسدودی و فعال‌سازی'}
                </button>
                <button
                  type="button"
                  onClick={() => updateCustomerNote(selectedCustomer.id, noteDraft)}
                  className="px-5 py-2 rounded-full bg-primary text-on-primary font-label-lg hover:bg-deep-charcoal transition-colors cursor-pointer"
                >
                  ذخیره یادداشت
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
