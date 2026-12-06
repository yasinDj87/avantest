import React, { useMemo, useState } from 'react';
import { WatchImage } from '../../components/WatchImage';
import { BRAND_NAME } from '../../content';
import { ASSETS } from '../../content/assets';
import { Category } from '../../content/types';
import { useRepository } from '../../context/RepositoryContext';
import { toPersianDigits } from '../../utils/persian';

export function AdminCategoriesPage() {
  const { categories, saveCategory, deleteCategory, toggleCategoryActive } =
    useRepository();

  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [slug, setSlug] = useState('');
  const [order, setOrder] = useState<number>(categories.length + 1);
  const [active, setActive] = useState(true);
  const [image, setImage] = useState<string>(ASSETS.rolexSubmariner);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...categories]
      .sort((a, b) => a.order - b.order)
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.slug.toLowerCase().includes(q)
      );
  }, [categories, search]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSubtitle('');
    setSlug('');
    setOrder(categories.length + 1);
    setActive(true);
    setImage(ASSETS.rolexSubmariner);
  };

  const handleEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSubtitle(cat.subtitle);
    setSlug(cat.slug);
    setOrder(cat.order);
    setActive(cat.active);
    setImage(cat.image);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    saveCategory({
      id: editingId ?? `cat-${Date.now()}`,
      name: name.trim(),
      subtitle: subtitle.trim() || `کلکسیون تخصصی ساعت ${BRAND_NAME}`,
      slug: slug.trim() || `cat-${Date.now()}`,
      icon: 'watch',
      image: image.trim() || ASSETS.rolexSubmariner,
      productCount: editingId
        ? categories.find((c) => c.id === editingId)?.productCount ?? 0
        : 0,
      order: Number(order) || 1,
      active,
    });
    resetForm();
  };

  return (
    <div className="flex flex-col w-full gap-space-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div className="flex flex-col gap-space-xs">
          <div className="flex items-center gap-space-sm">
            <span className="font-label-md text-label-md text-luxury-gold tracking-wide">
              ساختار کاتالوگ
            </span>
            <span className="text-on-surface-variant">/</span>
            <span className="font-label-md text-label-md text-on-surface-variant tabular-nums">
              {toPersianDigits(categories.length)} دسته‌بندی ثبت‌شده
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">
            مدیریت دسته‌بندی‌ها
          </h1>
        </div>

        <button
          type="button"
          onClick={resetForm}
          className="inline-flex items-center justify-center gap-space-sm bg-primary text-on-primary px-space-lg py-3 rounded-full font-label-lg text-label-lg shadow-sm hover:shadow-md hover:bg-primary-container transition-all cursor-pointer self-start sm:self-auto"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          <span>افزودن دسته جدید</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-lg items-start">
        {/* Table */}
        <div className="xl:col-span-8 flex flex-col gap-space-md min-w-0">
          <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
            <div className="px-space-lg py-space-md bg-soft-surface flex flex-wrap items-center justify-between gap-space-md">
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                  format_list_numbered
                </span>
                <span className="font-title-lg text-title-lg text-on-surface">
                  فهرست دسته‌بندی‌های ساعت
                </span>
              </div>
              <div className="flex items-center gap-space-sm bg-surface-container-lowest px-space-md py-space-xs rounded-full">
                <span className="material-symbols-outlined text-on-surface-variant text-[18px]">
                  search
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="جستجو در دسته‌ها..."
                  className="bg-transparent outline-none font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant w-44"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-surface-container-low text-on-surface-variant font-label-md text-label-md">
                    <th className="py-3 ps-space-lg pe-2 w-10" />
                    <th className="py-3 px-3">دسته‌بندی</th>
                    <th className="py-3 px-3">Slug</th>
                    <th className="py-3 px-3 text-center">محصولات</th>
                    <th className="py-3 px-3 text-center">ترتیب</th>
                    <th className="py-3 px-3 text-center">وضعیت</th>
                    <th className="py-3 pe-space-lg ps-3 text-end">عملیات</th>
                  </tr>
                </thead>
                <tbody className="font-body-md text-body-md text-on-surface">
                  {filtered.map((cat) => (
                    <tr
                      key={cat.id}
                      className={`hover:bg-soft-surface/70 transition-colors group border-b border-surface-container-low/60 last:border-b-0 ${
                        editingId === cat.id ? 'bg-soft-surface' : ''
                      }`}
                    >
                      <td className="py-4 ps-space-lg pe-2">
                        <span className="material-symbols-outlined text-on-surface-variant/60 group-hover:text-on-surface text-[20px]">
                          drag_indicator
                        </span>
                      </td>
                      <td className="py-4 px-3">
                        <div className="flex items-center gap-space-md">
                          <div className="w-12 h-12 rounded-xl bg-soft-surface overflow-hidden shrink-0 shadow-sm">
                            <WatchImage
                              src={cat.image}
                              alt={cat.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="font-title-lg text-title-lg text-on-surface truncate">
                              {cat.name}
                            </span>
                            <span className="font-label-sm text-label-sm text-on-surface-variant truncate">
                              {cat.subtitle}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-3">
                        <span
                          className="font-label-md text-label-md text-on-surface-variant bg-soft-surface px-2.5 py-1 rounded-full"
                          dir="ltr"
                        >
                          {cat.slug}
                        </span>
                      </td>
                      <td className="py-4 px-3 text-center">
                        <span className="font-label-lg text-label-lg text-on-surface tabular-nums">
                          {toPersianDigits(cat.productCount)}
                        </span>
                      </td>
                      <td className="py-4 px-3 text-center">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-soft-surface font-label-md text-label-md text-on-surface tabular-nums">
                          {toPersianDigits(cat.order)}
                        </span>
                      </td>
                      <td className="py-4 px-3 text-center">
                        <button
                          type="button"
                          aria-pressed={cat.active}
                          onClick={() => toggleCategoryActive(cat.id)}
                          className={`inline-flex items-center w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                            cat.active ? 'bg-primary' : 'bg-surface-container-highest'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full shadow-sm transition-transform ${
                              cat.active
                                ? 'translate-x-0 bg-on-primary'
                                : '-translate-x-5 bg-surface-container-lowest'
                            }`}
                          />
                        </button>
                      </td>
                      <td className="py-4 pe-space-lg ps-3 text-end">
                        <div className="flex items-center justify-end gap-space-xs">
                          <button
                            type="button"
                            onClick={() => handleEdit(cat)}
                            title="ویرایش"
                            className="p-2 rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              edit
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCategory(cat.id)}
                            title="حذف"
                            className="p-2 rounded-full text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              delete
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sticky Form */}
        <div className="xl:col-span-4 bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-md sticky top-20">
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-space-xs">
              <span className="font-label-sm text-label-sm text-luxury-gold">
                فرم مدیریت
              </span>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">
                {editingId ? `ویرایش: ${name}` : 'افزودن دسته‌بندی جدید'}
              </h2>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant text-[22px]">
              category
            </span>
          </div>

          <form className="flex flex-col gap-space-md" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-space-xs">
              <label className="font-label-lg text-label-lg text-on-surface">
                نام دسته‌بندی
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثلاً: اتوماتیک"
                className="w-full bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-lowest focus:shadow-sm transition-all"
              />
            </div>

            <div className="flex flex-col gap-space-xs">
              <label className="font-label-lg text-label-lg text-on-surface">
                توضیح کوتاه
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="مثلاً: موتورهای مکانیکی خودکوک"
                className="w-full bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-lowest focus:shadow-sm transition-all"
              />
            </div>

            <div className="flex flex-col gap-space-xs">
              <label className="font-label-lg text-label-lg text-on-surface">
                نامک (Slug)
              </label>
              <input
                type="text"
                dir="ltr"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. automatic"
                className="w-full bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-lowest focus:shadow-sm transition-all text-start"
              />
            </div>

            <div className="flex flex-col gap-space-xs">
              <span className="font-label-lg text-label-lg text-on-surface">
                تصویر دسته‌بندی
              </span>
              <div className="bg-soft-surface rounded-xl p-space-md flex items-center gap-space-md">
                <div className="w-16 h-16 rounded-xl bg-surface-container-lowest overflow-hidden shrink-0 shadow-sm">
                  <WatchImage
                    src={image}
                    alt="پیش‌نمایش دسته"
                    className="w-full h-full object-cover"
                  />
                </div>
                <input
                  type="url"
                  dir="ltr"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 min-w-0 bg-pure-white rounded-lg px-2.5 py-2 text-xs text-on-surface outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-space-md items-center">
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-lg text-label-lg text-on-surface">
                  ترتیب نمایش
                </label>
                <input
                  type="number"
                  min={1}
                  value={order}
                  onChange={(e) => setOrder(Number(e.target.value))}
                  className="w-full bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-lowest focus:shadow-sm transition-all tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-space-xs">
                <span className="font-label-lg text-label-lg text-on-surface">
                  وضعیت نمایش
                </span>
                <div className="bg-soft-surface rounded-xl px-space-md py-3 flex items-center justify-between">
                  <span className="font-label-md text-label-md text-on-surface">
                    {active ? 'فعال' : 'غیرفعال'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActive((v) => !v)}
                    className={`inline-flex items-center w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                      active ? 'bg-primary' : 'bg-surface-container-highest'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full shadow-sm transition-transform ${
                        active
                          ? 'translate-x-0 bg-on-primary'
                          : '-translate-x-5 bg-surface-container-lowest'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-space-sm pt-space-sm">
              <button
                type="submit"
                className="flex-1 bg-primary text-on-primary py-3 rounded-full font-label-lg text-label-lg hover:bg-primary-container transition-all cursor-pointer shadow-sm"
              >
                ذخیره دسته‌بندی
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-space-md py-3 rounded-full bg-soft-surface text-on-surface font-label-lg text-label-lg hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
