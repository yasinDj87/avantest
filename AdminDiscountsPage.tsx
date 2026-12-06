import React, { useMemo, useState } from 'react';
import { DiscountCode } from '../../content/types';
import { useRepository } from '../../context/RepositoryContext';
import { formatPrice, toPersianDigits } from '../../utils/persian';

interface CouponFormState {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  startDate: string;
  endDate: string;
  usageLimit: number;
  minOrderAmount: number;
  maxDiscountAmount: number;
  scope: string;
  status: DiscountCode['status'];
}

const EMPTY_COUPON: CouponFormState = {
  id: '',
  code: '',
  type: 'percent',
  value: 10,
  startDate: '۱۴۰۴/۰۱/۰۱',
  endDate: '۱۴۰۴/۱۲/۲۹',
  usageLimit: 50,
  minOrderAmount: 10000000,
  maxDiscountAmount: 10000000,
  scope: 'کل فروشگاه',
  status: 'active',
};

export function AdminDiscountsPage() {
  const { discounts, saveDiscount, deleteDiscount } = useRepository();

  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState<'all' | DiscountCode['status']>('all');
  const [form, setForm] = useState<CouponFormState>(EMPTY_COUPON);
  const [editingUsedCount, setEditingUsedCount] = useState(0);

  const filteredDiscounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return discounts.filter((d) => {
      const matchQuery =
        !q || d.code.toLowerCase().includes(q) || d.scope.toLowerCase().includes(q);
      const matchStatus = statusTab === 'all' || d.status === statusTab;
      return matchQuery && matchStatus;
    });
  }, [discounts, search, statusTab]);

  const stats = useMemo(() => {
    const activeCount = discounts.filter((d) => d.status === 'active').length;
    const totalUsed = discounts.reduce((s, d) => s + d.usedCount, 0);
    const totalCapacity = discounts.reduce((s, d) => s + d.usageLimit, 0);
    return { activeCount, totalUsed, totalCapacity };
  }, [discounts]);

  const generateCode = () => {
    const prefixes = ['AVAN', 'GOLD', 'ROLEX', 'LUX', 'VIP'];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const num = Math.floor(100 + Math.random() * 900);
    setForm((prev) => ({ ...prev, code: `${prefix}${num}` }));
  };

  const handleEdit = (item: DiscountCode) => {
    setForm({
      id: item.id,
      code: item.code,
      type: item.type,
      value: item.value,
      startDate: item.startDate,
      endDate: item.endDate,
      usageLimit: item.usageLimit,
      minOrderAmount: item.minOrderAmount,
      maxDiscountAmount: item.maxDiscountAmount,
      scope: item.scope,
      status: item.status,
    });
    setEditingUsedCount(item.usedCount);
  };

  const handleResetForm = () => {
    setForm(EMPTY_COUPON);
    setEditingUsedCount(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim()) return;
    saveDiscount({
      id: form.id || `disc-${Date.now()}`,
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: Number(form.value) || 0,
      startDate: form.startDate,
      endDate: form.endDate,
      usedCount: form.id ? editingUsedCount : 0,
      usageLimit: Math.max(1, Number(form.usageLimit) || 1),
      minOrderAmount: Math.max(0, Number(form.minOrderAmount) || 0),
      maxDiscountAmount: Math.max(0, Number(form.maxDiscountAmount) || 0),
      scope: form.scope || 'کل فروشگاه',
      status: form.status,
    });
    handleResetForm();
  };

  return (
    <div className="flex flex-col gap-space-lg">
      {/* Header */}
      <div>
        <h1 className="font-headline-md text-headline-md text-on-surface">
          مدیریت کدهای تخفیف و کمپین‌ها
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
          تعریف کدهای درصدی و مبلغ ثابت، کنترل سقف استفاده و اعتبارسنجی خودکار در صفحه تسویه حساب
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter">
        <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <p className="font-label-md text-on-surface-variant">کدهای تخفیف فعال</p>
            <p className="font-headline-sm text-on-surface mt-1 tabular-nums">
              {toPersianDigits(stats.activeCount)} کمپین فعال
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-soft-surface flex items-center justify-center">
            <span className="material-symbols-outlined text-luxury-gold">sell</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <p className="font-label-md text-on-surface-variant">تعداد استفاده شده</p>
            <p className="font-headline-sm text-on-surface mt-1 tabular-nums">
              {toPersianDigits(stats.totalUsed)} سفارش
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-soft-surface flex items-center justify-center">
            <span className="material-symbols-outlined text-on-surface">redeem</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <p className="font-label-md text-on-surface-variant">کل ظرفیت تعریف‌شده</p>
            <p className="font-headline-sm text-on-surface mt-1 tabular-nums">
              {toPersianDigits(stats.totalCapacity)} کوپن
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-soft-surface flex items-center justify-center">
            <span className="material-symbols-outlined text-luxury-gold">confirmation_number</span>
          </div>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter items-start">
        {/* Coupons Table */}
        <div className="xl:col-span-7 flex flex-col gap-space-md">
          <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
            <div className="flex-1 flex items-center gap-space-sm bg-soft-surface rounded-xl px-space-md py-space-sm">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                search
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جستجوی کد تخفیف یا محدوده..."
                className="bg-transparent outline-none w-full font-body-md text-on-surface"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'همه' },
                { id: 'active', label: 'فعال' },
                { id: 'expired', label: 'منقضی' },
                { id: 'inactive', label: 'غیرفعال' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setStatusTab(t.id as 'all' | DiscountCode['status'])}
                  className={`px-3 py-1.5 rounded-full font-label-md cursor-pointer transition-colors ${
                    statusTab === t.id
                      ? 'bg-primary text-on-primary'
                      : 'bg-soft-surface text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-soft-surface/70 text-on-surface-variant font-label-md border-b border-surface-container-high">
                    <th className="py-3 px-4">کد تخفیف</th>
                    <th className="py-3 px-4">مقدار</th>
                    <th className="py-3 px-4">مصرف / سقف</th>
                    <th className="py-3 px-4">وضعیت</th>
                    <th className="py-3 px-4">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high/70">
                  {filteredDiscounts.map((item) => {
                    const pct = Math.min(
                      100,
                      Math.round((item.usedCount / Math.max(1, item.usageLimit)) * 100)
                    );
                    return (
                      <tr key={item.id} className="hover:bg-soft-surface/50 transition-colors">
                        <td className="py-3.5 px-4">
                          <span
                            className="inline-block font-label-lg text-on-surface bg-soft-surface px-2.5 py-1 rounded-lg tracking-wider"
                            dir="ltr"
                          >
                            {item.code}
                          </span>
                          <p className="font-label-sm text-on-surface-variant mt-1">
                            {item.scope} • تا {item.endDate}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 font-label-lg text-on-surface tabular-nums whitespace-nowrap">
                          {item.type === 'percent'
                            ? `${toPersianDigits(item.value)}٪`
                            : formatPrice(item.value)}
                        </td>
                        <td className="py-3.5 px-4 min-w-[130px]">
                          <div className="flex items-center justify-between text-xs text-on-surface-variant mb-1 tabular-nums">
                            <span>
                              {toPersianDigits(item.usedCount)} از{' '}
                              {toPersianDigits(item.usageLimit)}
                            </span>
                            <span>{toPersianDigits(pct)}٪</span>
                          </div>
                          <div className="w-full h-1.5 bg-soft-surface rounded-full overflow-hidden">
                            <div
                              className="h-full bg-luxury-gold rounded-full transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full font-label-sm ${
                              item.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700'
                                : item.status === 'expired'
                                ? 'bg-secondary-container text-on-secondary-container'
                                : 'bg-soft-surface text-on-surface-variant'
                            }`}
                          >
                            {item.status === 'active'
                              ? 'فعال'
                              : item.status === 'expired'
                              ? 'منقضی'
                              : 'غیرفعال'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleEdit(item)}
                              title="ویرایش"
                              className="p-1.5 rounded-lg hover:bg-soft-surface text-on-surface-variant hover:text-on-surface cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[18px]">edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteDiscount(item.id)}
                              title="حذف"
                              className="p-1.5 rounded-lg hover:bg-error-container text-on-surface-variant hover:text-on-error-container cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Create / Edit Coupon Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-space-md xl:sticky xl:top-20"
        >
          <div className="flex items-center justify-between pb-space-sm border-b border-surface-container-high">
            <h2 className="font-title-lg text-on-surface">
              {form.id ? `ویرایش کد ${form.code}` : 'ایجاد کد تخفیف جدید'}
            </h2>
            {form.id && (
              <button
                type="button"
                onClick={handleResetForm}
                className="font-label-md text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                انصراف
              </button>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label-md text-on-surface-variant">کد کوپن (لاتین)</label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                dir="ltr"
                value={form.code}
                onChange={(e) =>
                  setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))
                }
                placeholder="مثال: AVAN15"
                className="flex-1 bg-soft-surface rounded-xl px-4 py-2.5 font-label-lg text-on-surface outline-none"
              />
              <button
                type="button"
                onClick={generateCode}
                className="px-4 py-2.5 rounded-xl bg-soft-surface hover:bg-surface-container-high font-label-md text-on-surface transition-colors cursor-pointer whitespace-nowrap"
              >
                تولید خودکار
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-space-sm">
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, type: 'percent' }))}
              className={`py-2.5 rounded-xl font-label-lg transition-all cursor-pointer ${
                form.type === 'percent'
                  ? 'bg-primary text-on-primary'
                  : 'bg-soft-surface text-on-surface-variant'
              }`}
            >
              درصدی (٪)
            </button>
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, type: 'fixed' }))}
              className={`py-2.5 rounded-xl font-label-lg transition-all cursor-pointer ${
                form.type === 'fixed'
                  ? 'bg-primary text-on-primary'
                  : 'bg-soft-surface text-on-surface-variant'
              }`}
            >
              مبلغ ثابت (تومان)
            </button>
          </div>

          <div className="grid grid-cols-2 gap-space-md">
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">
                {form.type === 'percent' ? 'درصد تخفیف' : 'مبلغ تخفیف (تومان)'}
              </label>
              <input
                type="number"
                required
                min={1}
                value={form.value}
                onChange={(e) => setForm((p) => ({ ...p, value: Number(e.target.value) }))}
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none tabular-nums"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">سقف تعداد استفاده</label>
              <input
                type="number"
                required
                min={1}
                value={form.usageLimit}
                onChange={(e) =>
                  setForm((p) => ({ ...p, usageLimit: Number(e.target.value) }))
                }
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-space-md">
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">
                حداقل مبلغ سبد (تومان)
              </label>
              <input
                type="number"
                min={0}
                value={form.minOrderAmount}
                onChange={(e) =>
                  setForm((p) => ({ ...p, minOrderAmount: Number(e.target.value) }))
                }
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none tabular-nums"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">
                سقف مبلغ تخفیف (تومان)
              </label>
              <input
                type="number"
                min={0}
                value={form.maxDiscountAmount}
                onChange={(e) =>
                  setForm((p) => ({ ...p, maxDiscountAmount: Number(e.target.value) }))
                }
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-space-md">
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">تاریخ شروع</label>
              <input
                type="text"
                value={form.startDate}
                onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none tabular-nums"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">تاریخ انقضا</label>
              <input
                type="text"
                value={form.endDate}
                onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-label-md text-on-surface-variant">محدوده اعمال تخفیف</label>
            <input
              type="text"
              value={form.scope}
              onChange={(e) => setForm((p) => ({ ...p, scope: e.target.value }))}
              placeholder="مثال: کل فروشگاه / مشتریان VIP"
              className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
            />
          </div>

          <div className="p-3.5 bg-soft-surface rounded-xl flex items-center justify-between">
            <div>
              <span className="font-label-lg text-on-surface block">وضعیت کد تخفیف</span>
              <span className="font-label-sm text-on-surface-variant">
                کدهای فعال بلافاصله در تسویه حساب معتبر هستند
              </span>
            </div>
            <select
              value={form.status}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  status: e.target.value as DiscountCode['status'],
                }))
              }
              className="bg-pure-white rounded-xl px-3 py-1.5 font-label-md text-on-surface outline-none cursor-pointer"
            >
              <option value="active">فعال</option>
              <option value="inactive">غیرفعال</option>
              <option value="expired">منقضی</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-full bg-primary text-on-primary hover:bg-deep-charcoal font-label-lg transition-colors cursor-pointer"
          >
            {form.id ? 'به‌روزرسانی کد تخفیف' : 'ثبت و فعال‌سازی کد تخفیف'}
          </button>
        </form>
      </div>
    </div>
  );
}
