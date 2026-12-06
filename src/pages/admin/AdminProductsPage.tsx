import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { WatchImage } from '../../components/WatchImage';
import { useRepository } from '../../context/RepositoryContext';
import { downloadCsv, formatPrice, toPersianDigits } from '../../utils/persian';

export function AdminProductsPage() {
  const {
    products,
    categories,
    deleteProduct,
    bulkDeleteProducts,
    bulkUpdateProductStatus,
    showToast,
  } = useRepository();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'موجود' | 'کم‌موجود' | 'ناموجود'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'فعال' | 'پیش‌نویس'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'price-desc' | 'price-asc' | 'stock-asc'>('newest');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const res = products.filter((p) => {
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.modelCode.toLowerCase().includes(q);
      const matchCat = catFilter === 'all' || p.category === catFilter;
      const stockTag =
        p.stockCount === 0 ? 'ناموجود' : p.stockCount <= 3 ? 'کم‌موجود' : 'موجود';
      const matchStock = stockFilter === 'all' || stockTag === stockFilter;
      const matchStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchSearch && matchCat && matchStock && matchStatus;
    });

    if (sortBy === 'price-desc') return [...res].sort((a, b) => b.price - a.price);
    if (sortBy === 'price-asc') return [...res].sort((a, b) => a.price - b.price);
    if (sortBy === 'stock-asc') return [...res].sort((a, b) => a.stockCount - b.stockCount);
    return [...res].sort((a, b) => b.id - a.id);
  }, [products, search, catFilter, stockFilter, statusFilter, sortBy]);

  const inStockTotal = products.filter((p) => p.stockCount > 3).length;
  const lowStockTotal = products.filter((p) => p.stockCount > 0 && p.stockCount <= 3).length;
  const outOrDraftTotal = products.filter(
    (p) => p.stockCount === 0 || p.status === 'پیش‌نویس'
  ).length;

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((p) => selectedIds.includes(p.id));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((p) => p.id));
    }
  };

  const toggleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleExportCsv = () => {
    downloadCsv(
      'avan-watches-products.csv',
      ['شناسه', 'SKU', 'نام محصول', 'دسته', 'قیمت (تومان)', 'موجودی', 'وضعیت'],
      filtered.map((p) => [
        p.id,
        p.sku,
        p.name,
        p.category,
        p.price,
        p.stockCount,
        p.status,
      ])
    );
    showToast('فایل اکسل محصولات دانلود شد');
  };

  return (
    <div className="flex flex-col w-full gap-space-lg">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div className="flex flex-col gap-space-xs">
          <div className="flex items-center gap-space-sm">
            <span className="font-label-md text-label-md text-luxury-gold tracking-wider">
              کاتالوگ و انبار
            </span>
            <span className="text-on-surface-variant font-label-md text-label-md">/</span>
            <span className="font-label-md text-label-md text-on-surface-variant tabular-nums">
              {toPersianDigits(products.length)} مدل ثبت‌شده
            </span>
          </div>
          <h1 className="font-headline-md text-headline-md text-on-surface">
            مدیریت محصولات
          </h1>
        </div>

        <div className="flex items-center gap-space-sm">
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-space-sm px-space-md py-space-sm rounded-full bg-soft-surface text-on-surface hover:bg-surface-container-high transition-colors font-label-lg text-label-lg cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">download</span>
            <span>خروجی اکسل</span>
          </button>
          <Link
            to="/admin/products/new"
            className="flex items-center gap-space-sm px-space-lg py-space-sm rounded-full bg-primary text-on-primary hover:bg-primary-container shadow-sm hover:shadow-md transition-all font-label-lg text-label-lg cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            <span>افزودن محصول</span>
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter">
        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex items-center justify-between">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-md text-label-md text-on-surface-variant">
              کل محصولات
            </span>
            <span className="font-headline-sm text-headline-sm text-on-surface tabular-nums">
              {toPersianDigits(products.length)}
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-soft-surface flex items-center justify-center text-on-surface">
            <span className="material-symbols-outlined text-[20px]">watch</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex items-center justify-between">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-md text-label-md text-on-surface-variant">
              موجود در انبار
            </span>
            <span className="font-headline-sm text-headline-sm text-on-surface tabular-nums">
              {toPersianDigits(inStockTotal)}
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-soft-surface flex items-center justify-center text-on-surface">
            <span className="material-symbols-outlined text-[20px]">inventory_2</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex items-center justify-between">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-md text-label-md text-on-surface-variant">
              رو به اتمام
            </span>
            <span className="font-headline-sm text-headline-sm text-secondary tabular-nums">
              {toPersianDigits(lowStockTotal)}
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-secondary-container/40 flex items-center justify-center text-on-secondary-container">
            <span className="material-symbols-outlined text-[20px]">warning</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex items-center justify-between">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-md text-label-md text-on-surface-variant">
              ناموجود / پیش‌نویس
            </span>
            <span className="font-headline-sm text-headline-sm text-error tabular-nums">
              {toPersianDigits(outOrDraftTotal)}
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-error-container/50 flex items-center justify-center text-on-error-container">
            <span className="material-symbols-outlined text-[20px]">edit_note</span>
          </div>
        </div>
      </div>

      {/* Filter Toolbar & Bulk Bar */}
      <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-md">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-space-md items-center">
          <div className="md:col-span-4 flex items-center gap-space-sm bg-soft-surface px-space-md py-space-sm rounded-xl">
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو بر اساس نام یا SKU..."
              className="bg-transparent outline-none w-full font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="w-full bg-soft-surface px-space-md py-space-sm rounded-xl font-label-lg text-label-lg text-on-surface outline-none cursor-pointer"
            >
              <option value="all">همه دسته‌ها</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value as typeof stockFilter)}
              className="w-full bg-soft-surface px-space-md py-space-sm rounded-xl font-label-lg text-label-lg text-on-surface outline-none cursor-pointer"
            >
              <option value="all">موجودی: همه</option>
              <option value="موجود">موجود</option>
              <option value="کم‌موجود">کم‌موجود</option>
              <option value="ناموجود">ناموجود</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="w-full bg-soft-surface px-space-md py-space-sm rounded-xl font-label-lg text-label-lg text-on-surface outline-none cursor-pointer"
            >
              <option value="all">وضعیت: همه</option>
              <option value="فعال">فعال</option>
              <option value="پیش‌نویس">پیش‌نویس</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full bg-soft-surface px-space-md py-space-sm rounded-xl font-label-lg text-label-lg text-on-surface outline-none cursor-pointer"
            >
              <option value="newest">جدیدترین</option>
              <option value="price-desc">گران‌ترین</option>
              <option value="price-asc">ارزان‌ترین</option>
              <option value="stock-asc">کمترین موجودی</option>
            </select>
          </div>
        </div>

        {/* Bulk Actions Bar */}
        <div className="flex flex-wrap items-center justify-between gap-space-md bg-surface-container-low px-space-md py-space-sm rounded-xl">
          <div className="flex items-center gap-space-sm">
            <span className="material-symbols-outlined text-luxury-gold text-[20px]">
              check_circle
            </span>
            <span className="font-label-lg text-label-lg text-on-surface tabular-nums">
              {toPersianDigits(selectedIds.length)} محصول انتخاب شده
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-space-sm">
            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={() => {
                bulkUpdateProductStatus(selectedIds, 'فعال');
                setSelectedIds([]);
              }}
              className="flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-surface-container-lowest text-on-surface hover:bg-primary hover:text-on-primary disabled:opacity-40 transition-colors font-label-md text-label-md shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">
                published_with_changes
              </span>
              <span>فعال‌سازی گروهی</span>
            </button>

            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={() => {
                bulkUpdateProductStatus(selectedIds, 'پیش‌نویس');
                setSelectedIds([]);
              }}
              className="flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-surface-container-lowest text-on-surface hover:bg-luxury-gold hover:text-on-primary disabled:opacity-40 transition-colors font-label-md text-label-md shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">edit_note</span>
              <span>انتقال به پیش‌نویس</span>
            </button>

            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={() => {
                bulkDeleteProducts(selectedIds);
                setSelectedIds([]);
              }}
              className="flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-error-container text-on-error-container hover:bg-error hover:text-on-error disabled:opacity-40 transition-colors font-label-md text-label-md cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">delete</span>
              <span>حذف انتخاب‌شده‌ها</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="bg-soft-surface text-on-surface-variant font-label-md text-label-md">
                <th className="py-space-md px-space-md w-12">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded accent-primary cursor-pointer"
                  />
                </th>
                <th className="py-space-md px-space-sm w-20">تصویر</th>
                <th className="py-space-md px-space-md">نام محصول و مدل</th>
                <th className="py-space-md px-space-md">دسته</th>
                <th className="py-space-md px-space-md">قیمت (تومان)</th>
                <th className="py-space-md px-space-md">تخفیف</th>
                <th className="py-space-md px-space-md">موجودی</th>
                <th className="py-space-md px-space-md">وضعیت</th>
                <th className="py-space-md px-space-md text-end">عملیات</th>
              </tr>
            </thead>
            <tbody className="font-body-md text-body-md text-on-surface">
              {filtered.map((prod) => {
                const isLow = prod.stockCount > 0 && prod.stockCount <= 3;
                const isOut = prod.stockCount === 0;
                return (
                  <tr
                    key={prod.id}
                    className="hover:bg-surface-container-low/60 transition-colors border-b border-surface-container-low/70 last:border-b-0"
                  >
                    <td className="py-space-md px-space-md">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(prod.id)}
                        onChange={() => toggleSelectOne(prod.id)}
                        className="w-4 h-4 rounded accent-primary cursor-pointer"
                      />
                    </td>
                    <td className="py-space-sm px-space-sm">
                      <div className="w-14 h-14 rounded-xl bg-soft-surface p-space-xs flex items-center justify-center overflow-hidden">
                        <WatchImage
                          src={prod.image}
                          alt={prod.name}
                          className="w-full h-full object-contain rounded-lg"
                        />
                      </div>
                    </td>
                    <td className="py-space-md px-space-md">
                      <div className="flex flex-col">
                        <span className="font-label-lg text-label-lg text-on-surface">
                          {prod.name}
                        </span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          SKU: {prod.sku} • {prod.modelCode}
                        </span>
                      </div>
                    </td>
                    <td className="py-space-md px-space-md">
                      <span className="px-space-sm py-space-xs rounded-full bg-soft-surface font-label-md text-label-md text-on-surface whitespace-nowrap">
                        {prod.category}
                      </span>
                    </td>
                    <td className="py-space-md px-space-md font-label-lg text-label-lg tabular-nums">
                      {formatPrice(prod.price, false)}
                    </td>
                    <td className="py-space-md px-space-md">
                      {prod.discountPercent && prod.discountPercent > 0 ? (
                        <span className="px-space-sm py-space-xs rounded-full bg-secondary-container/50 text-on-secondary-container font-label-md text-label-md tabular-nums">
                          {toPersianDigits(prod.discountPercent)}٪
                        </span>
                      ) : (
                        <span className="text-on-surface-variant">—</span>
                      )}
                    </td>
                    <td className="py-space-md px-space-md">
                      {isOut ? (
                        <span className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-full bg-error-container/60 text-on-error-container font-label-md text-label-md whitespace-nowrap tabular-nums">
                          <span className="w-2 h-2 rounded-full bg-error" />
                          ناموجود (۰)
                        </span>
                      ) : isLow ? (
                        <span className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-full bg-secondary-container/40 text-on-secondary-container font-label-md text-label-md whitespace-nowrap tabular-nums">
                          <span className="w-2 h-2 rounded-full bg-luxury-gold" />
                          کم‌موجود ({toPersianDigits(prod.stockCount)})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-full bg-soft-surface text-on-surface font-label-md text-label-md whitespace-nowrap tabular-nums">
                          <span className="w-2 h-2 rounded-full bg-primary" />
                          موجود ({toPersianDigits(prod.stockCount)})
                        </span>
                      )}
                    </td>
                    <td className="py-space-md px-space-md">
                      <span
                        className={`px-space-sm py-space-xs rounded-full font-label-md text-label-md whitespace-nowrap ${
                          prod.status === 'فعال'
                            ? 'bg-primary text-on-primary'
                            : prod.status === 'پیش‌نویس'
                            ? 'bg-surface-container-high text-on-surface-variant'
                            : 'bg-error-container text-on-error-container'
                        }`}
                      >
                        {prod.status}
                      </span>
                    </td>
                    <td className="py-space-md px-space-md">
                      <div className="flex items-center justify-end gap-space-xs">
                        <Link
                          to={`/product/${prod.id}`}
                          title="مشاهده در فروشگاه"
                          className="p-space-xs rounded-full text-on-surface-variant hover:bg-soft-surface hover:text-on-surface transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            visibility
                          </span>
                        </Link>
                        <Link
                          to={`/admin/products/${prod.id}`}
                          title="ویرایش"
                          className="p-space-xs rounded-full text-on-surface-variant hover:bg-soft-surface hover:text-on-surface transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            edit
                          </span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => deleteProduct(prod.id)}
                          title="حذف"
                          className="p-space-xs rounded-full text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            delete
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-on-surface-variant font-body-md">
              هیچ محصولی مطابق با فیلترهای انتخابی یافت نشد.
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-space-md px-space-md py-space-md bg-surface-container-low/50">
          <span className="font-label-md text-label-md text-on-surface-variant tabular-nums">
            نمایش {toPersianDigits(filtered.length)} از{' '}
            {toPersianDigits(products.length)} محصول
          </span>
        </div>
      </div>
    </div>
  );
}
