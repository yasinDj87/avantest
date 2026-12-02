import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WatchImage } from '../../components/WatchImage';
import { ASSETS, BRAND_NAME } from '../../content';
import { SiteContent } from '../../content/types';
import { useRepository } from '../../context/RepositoryContext';
import { formatPrice, toPersianDigits } from '../../utils/persian';

const SECTIONS = [
  { id: 'sec-hero', label: '۰۱. هیرو اصلی' },
  { id: 'sec-camp1', label: '۰۲. کمپین اول' },
  { id: 'sec-camp2', label: '۰۳. کمپین دوم' },
  { id: 'sec-featured', label: '۰۴. منتخب‌ها' },
  { id: 'sec-about', label: `۰۵. درباره ${BRAND_NAME}` },
  { id: 'sec-contact', label: '۰۶. اطلاعات تماس' },
  { id: 'sec-faq', label: '۰۷. سوالات متداول' },
  { id: 'sec-footer', label: '۰۸. فوتر و شبکه‌ها' },
];

export function AdminSiteContentPage() {
  const { siteContent, updateSiteContent, products } = useRepository();
  const navigate = useNavigate();
  const [form, setForm] = useState<SiteContent>(siteContent);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    'sec-hero': true,
    'sec-camp1': true,
    'sec-camp2': false,
    'sec-featured': true,
    'sec-about': false,
    'sec-contact': false,
    'sec-faq': true,
    'sec-footer': false,
  });

  useEffect(() => {
    setForm(siteContent);
  }, [siteContent]);

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const scrollToSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: true }));
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const toggleFeaturedProduct = (productId: number) => {
    setForm((prev) => {
      const exists = prev.featuredProductIds.includes(productId);
      return {
        ...prev,
        featuredProductIds: exists
          ? prev.featuredProductIds.filter((id) => id !== productId)
          : [...prev.featuredProductIds, productId],
      };
    });
  };

  const addFaq = () => {
    setForm((prev) => ({
      ...prev,
      faqs: [
        ...prev.faqs,
        {
          id: `faq-${Date.now()}`,
          question: 'پرسش جدید مشتریان',
          answer: `پاسخ رسمی بوتیک ساعت‌های لوکس ${BRAND_NAME}...`,
        },
      ],
    }));
  };

  const updateFaq = (id: string, field: 'question' | 'answer', val: string) => {
    setForm((prev) => ({
      ...prev,
      faqs: prev.faqs.map((f) => (f.id === id ? { ...f, [field]: val } : f)),
    }));
  };

  const removeFaq = (id: string) => {
    setForm((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((f) => f.id !== id),
    }));
  };

  const handleSave = () => {
    updateSiteContent(form);
  };

  return (
    <div className="flex flex-col gap-space-lg">
      {/* Sticky Top Action Bar */}
      <div className="sticky top-16 z-30 bg-surface/95 backdrop-blur-md py-3 -mx-margin px-margin border-b border-surface-container-high flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div>
          <h1 className="font-headline-md text-headline-md text-on-surface">
            مدیریت محتوای ویترین سایت
          </h1>
          <p className="font-body-md text-sm text-on-surface-variant">
            ویرایش زنده بنر هیرو، کمپین‌های کلکسیونی، ساعت‌های منتخب، درباره ما، سوالات متداول و فوتر
          </p>
        </div>
        <div className="flex items-center gap-space-sm">
          <button
            type="button"
            onClick={() => {
              updateSiteContent(form);
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-lowest hover:bg-surface-container-high font-label-lg text-on-surface transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">visibility</span>
            <span>پیش‌نمایش فروشگاه</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-primary text-on-primary hover:bg-deep-charcoal font-label-lg transition-colors cursor-pointer shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px] text-luxury-gold">save</span>
            <span>انتشار تغییرات</span>
          </button>
        </div>
      </div>

      {/* Quick Nav Pills */}
      <div className="flex flex-wrap gap-2">
        {SECTIONS.map((sec) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => scrollToSection(sec.id)}
            className="px-3.5 py-1.5 rounded-full bg-surface-container-lowest hover:bg-primary hover:text-on-primary font-label-md text-on-surface-variant transition-colors cursor-pointer shadow-[0_2px_8px_rgba(0,0,0,0.02)]"
          >
            {sec.label}
          </button>
        ))}
      </div>

      {/* 01 Hero */}
      <section
        id="sec-hero"
        className="bg-surface-container-lowest rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden"
      >
        <button
          type="button"
          onClick={() => toggleSection('sec-hero')}
          className="w-full px-space-lg py-space-md flex items-center justify-between text-start cursor-pointer hover:bg-soft-surface/40"
        >
          <div className="flex items-center gap-2">
            <span className="text-luxury-gold font-label-lg">۰۱</span>
            <h2 className="font-title-lg text-on-surface">بخش هیرو و بنر اول صفحه اصلی</h2>
          </div>
          <span className="material-symbols-outlined text-on-surface-variant">
            {openSections['sec-hero'] ? 'expand_less' : 'expand_more'}
          </span>
        </button>

        {openSections['sec-hero'] && (
          <div className="p-space-lg pt-0 grid grid-cols-1 lg:grid-cols-12 gap-gutter">
            <div className="lg:col-span-7 flex flex-col gap-space-md">
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">زیرتیتر بالای عنوان</label>
                <input
                  type="text"
                  value={form.heroEyebrow}
                  onChange={(e) => setForm((p) => ({ ...p, heroEyebrow: e.target.value }))}
                  className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">تیتر اصلی هیرو</label>
                <input
                  type="text"
                  value={form.heroTitle}
                  onChange={(e) => setForm((p) => ({ ...p, heroTitle: e.target.value }))}
                  className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">توضیح کوتاه هیرو</label>
                <input
                  type="text"
                  value={form.heroSubtitle}
                  onChange={(e) => setForm((p) => ({ ...p, heroSubtitle: e.target.value }))}
                  className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-space-md">
                <div className="flex flex-col gap-1">
                  <label className="font-label-md text-on-surface-variant">متن دکمه فراخوان</label>
                  <input
                    type="text"
                    value={form.heroCtaText}
                    onChange={(e) => setForm((p) => ({ ...p, heroCtaText: e.target.value }))}
                    className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label-md text-on-surface-variant">لینک مقصد</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.heroCtaTarget}
                    onChange={(e) => setForm((p) => ({ ...p, heroCtaTarget: e.target.value }))}
                    className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                  />
                </div>
              </div>
            </div>
            <div className="lg:col-span-5 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="font-label-md text-on-surface-variant">تصویر پس‌زمینه هیرو</label>
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, heroImage: ASSETS.heroBg }))}
                  className="font-label-sm text-luxury-gold cursor-pointer"
                >
                  بازگردانی تصویر پیش‌فرض
                </button>
              </div>
              <div className="h-48 rounded-xl overflow-hidden bg-soft-surface">
                <WatchImage
                  src={form.heroImage}
                  alt="پیش‌نمایش هیرو"
                  className="w-full h-full object-cover"
                />
              </div>
              <input
                type="text"
                dir="ltr"
                value={form.heroImage}
                onChange={(e) => setForm((p) => ({ ...p, heroImage: e.target.value }))}
                className="bg-soft-surface rounded-xl px-3 py-2 text-xs text-on-surface outline-none"
              />
            </div>
          </div>
        )}
      </section>

      {/* 02 Campaign 1 */}
      <section
        id="sec-camp1"
        className="bg-surface-container-lowest rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden"
      >
        <button
          type="button"
          onClick={() => toggleSection('sec-camp1')}
          className="w-full px-space-lg py-space-md flex items-center justify-between text-start cursor-pointer hover:bg-soft-surface/40"
        >
          <div className="flex items-center gap-2">
            <span className="text-luxury-gold font-label-lg">۰۲</span>
            <h2 className="font-title-lg text-on-surface">بنر کمپین اختصاصی اول</h2>
          </div>
          <span className="material-symbols-outlined text-on-surface-variant">
            {openSections['sec-camp1'] ? 'expand_less' : 'expand_more'}
          </span>
        </button>

        {openSections['sec-camp1'] && (
          <div className="p-space-lg pt-0 grid grid-cols-1 lg:grid-cols-12 gap-gutter">
            <div className="lg:col-span-7 flex flex-col gap-space-md">
              <div className="grid grid-cols-2 gap-space-md">
                <div className="flex flex-col gap-1">
                  <label className="font-label-md text-on-surface-variant">برچسب کمپین</label>
                  <input
                    type="text"
                    value={form.campaign1Eyebrow}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, campaign1Eyebrow: e.target.value }))
                    }
                    className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label-md text-on-surface-variant">عنوان کمپین</label>
                  <input
                    type="text"
                    value={form.campaign1Title}
                    onChange={(e) => setForm((p) => ({ ...p, campaign1Title: e.target.value }))}
                    className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">توضیحات</label>
                <textarea
                  rows={2}
                  value={form.campaign1Desc}
                  onChange={(e) => setForm((p) => ({ ...p, campaign1Desc: e.target.value }))}
                  className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-space-md">
                <div className="flex flex-col gap-1">
                  <label className="font-label-md text-on-surface-variant">متن دکمه</label>
                  <input
                    type="text"
                    value={form.campaign1CtaText}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, campaign1CtaText: e.target.value }))
                    }
                    className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label-md text-on-surface-variant">محصول مرتبط</label>
                  <select
                    value={form.campaign1ProductId}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        campaign1ProductId: Number(e.target.value),
                      }))
                    }
                    className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none cursor-pointer"
                  >
                    {products.map((pr) => (
                      <option key={pr.id} value={pr.id}>
                        {pr.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="lg:col-span-5 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="font-label-md text-on-surface-variant">تصویر کمپین اول</label>
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, campaign1Image: ASSETS.campaign1 }))}
                  className="font-label-sm text-luxury-gold cursor-pointer"
                >
                  پیش‌فرض
                </button>
              </div>
              <div className="h-44 rounded-xl overflow-hidden bg-soft-surface">
                <WatchImage
                  src={form.campaign1Image}
                  alt={form.campaign1Title}
                  className="w-full h-full object-cover"
                />
              </div>
              <input
                type="text"
                dir="ltr"
                value={form.campaign1Image}
                onChange={(e) => setForm((p) => ({ ...p, campaign1Image: e.target.value }))}
                className="bg-soft-surface rounded-xl px-3 py-2 text-xs text-on-surface outline-none"
              />
            </div>
          </div>
        )}
      </section>

      {/* 03 Campaign 2 */}
      <section
        id="sec-camp2"
        className="bg-surface-container-lowest rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden"
      >
        <button
          type="button"
          onClick={() => toggleSection('sec-camp2')}
          className="w-full px-space-lg py-space-md flex items-center justify-between text-start cursor-pointer hover:bg-soft-surface/40"
        >
          <div className="flex items-center gap-2">
            <span className="text-luxury-gold font-label-lg">۰۳</span>
            <h2 className="font-title-lg text-on-surface">بنر کمپین اختصاصی دوم</h2>
          </div>
          <span className="material-symbols-outlined text-on-surface-variant">
            {openSections['sec-camp2'] ? 'expand_less' : 'expand_more'}
          </span>
        </button>

        {openSections['sec-camp2'] && (
          <div className="p-space-lg pt-0 grid grid-cols-1 lg:grid-cols-12 gap-gutter">
            <div className="lg:col-span-7 flex flex-col gap-space-md">
              <div className="grid grid-cols-2 gap-space-md">
                <div className="flex flex-col gap-1">
                  <label className="font-label-md text-on-surface-variant">برچسب کمپین</label>
                  <input
                    type="text"
                    value={form.campaign2Eyebrow}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, campaign2Eyebrow: e.target.value }))
                    }
                    className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label-md text-on-surface-variant">عنوان کمپین</label>
                  <input
                    type="text"
                    value={form.campaign2Title}
                    onChange={(e) => setForm((p) => ({ ...p, campaign2Title: e.target.value }))}
                    className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">توضیحات</label>
                <textarea
                  rows={2}
                  value={form.campaign2Desc}
                  onChange={(e) => setForm((p) => ({ ...p, campaign2Desc: e.target.value }))}
                  className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-space-md">
                <div className="flex flex-col gap-1">
                  <label className="font-label-md text-on-surface-variant">متن دکمه</label>
                  <input
                    type="text"
                    value={form.campaign2CtaText}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, campaign2CtaText: e.target.value }))
                    }
                    className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label-md text-on-surface-variant">محصول مرتبط</label>
                  <select
                    value={form.campaign2ProductId}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        campaign2ProductId: Number(e.target.value),
                      }))
                    }
                    className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none cursor-pointer"
                  >
                    {products.map((pr) => (
                      <option key={pr.id} value={pr.id}>
                        {pr.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="lg:col-span-5 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="font-label-md text-on-surface-variant">تصویر کمپین دوم</label>
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, campaign2Image: ASSETS.campaign2 }))}
                  className="font-label-sm text-luxury-gold cursor-pointer"
                >
                  پیش‌فرض
                </button>
              </div>
              <div className="h-44 rounded-xl overflow-hidden bg-soft-surface">
                <WatchImage
                  src={form.campaign2Image}
                  alt={form.campaign2Title}
                  className="w-full h-full object-cover"
                />
              </div>
              <input
                type="text"
                dir="ltr"
                value={form.campaign2Image}
                onChange={(e) => setForm((p) => ({ ...p, campaign2Image: e.target.value }))}
                className="bg-soft-surface rounded-xl px-3 py-2 text-xs text-on-surface outline-none"
              />
            </div>
          </div>
        )}
      </section>

      {/* 04 Featured Products Picker */}
      <section
        id="sec-featured"
        className="bg-surface-container-lowest rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden"
      >
        <button
          type="button"
          onClick={() => toggleSection('sec-featured')}
          className="w-full px-space-lg py-space-md flex items-center justify-between text-start cursor-pointer hover:bg-soft-surface/40"
        >
          <div className="flex items-center gap-2">
            <span className="text-luxury-gold font-label-lg">۰۴</span>
            <h2 className="font-title-lg text-on-surface">
              انتخاب ساعت‌های منتخب صفحه اصلی ({toPersianDigits(form.featuredProductIds.length)} مورد)
            </h2>
          </div>
          <span className="material-symbols-outlined text-on-surface-variant">
            {openSections['sec-featured'] ? 'expand_less' : 'expand_more'}
          </span>
        </button>

        {openSections['sec-featured'] && (
          <div className="p-space-lg pt-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {products.map((prod) => {
              const checked = form.featuredProductIds.includes(prod.id);
              return (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => toggleFeaturedProduct(prod.id)}
                  className={`flex items-center gap-3 p-3 rounded-xl text-start transition-all cursor-pointer border ${
                    checked
                      ? 'bg-soft-surface border-luxury-gold shadow-xs'
                      : 'bg-pure-white border-surface-container-high hover:bg-soft-surface/40'
                  }`}
                >
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-soft-surface shrink-0">
                    <WatchImage
                      src={prod.image}
                      alt={prod.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-label-lg text-xs text-on-surface truncate">
                      {prod.name}
                    </p>
                    <p className="font-label-sm text-on-surface-variant tabular-nums mt-0.5">
                      {formatPrice(prod.price)}
                    </p>
                  </div>
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      checked ? 'text-luxury-gold' : 'text-outline-variant'
                    }`}
                  >
                    {checked ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 05 About + 06 Contact */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter">
        <section
          id="sec-about"
          className="bg-surface-container-lowest rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden"
        >
          <button
            type="button"
            onClick={() => toggleSection('sec-about')}
            className="w-full px-space-lg py-space-md flex items-center justify-between text-start cursor-pointer hover:bg-soft-surface/40"
          >
            <div className="flex items-center gap-2">
              <span className="text-luxury-gold font-label-lg">۰۵</span>
              <h2 className="font-title-lg text-on-surface">داستان و فلسفه {BRAND_NAME}</h2>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant">
              {openSections['sec-about'] ? 'expand_less' : 'expand_more'}
            </span>
          </button>

          {openSections['sec-about'] && (
            <div className="p-space-lg pt-0 flex flex-col gap-space-md">
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">تیتر بخش</label>
                <input
                  type="text"
                  value={form.aboutTitle}
                  onChange={(e) => setForm((p) => ({ ...p, aboutTitle: e.target.value }))}
                  className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">متن معرفی برند</label>
                <textarea
                  rows={4}
                  value={form.aboutBody}
                  onChange={(e) => setForm((p) => ({ ...p, aboutBody: e.target.value }))}
                  className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none resize-none"
                />
              </div>
            </div>
          )}
        </section>

        <section
          id="sec-contact"
          className="bg-surface-container-lowest rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden"
        >
          <button
            type="button"
            onClick={() => toggleSection('sec-contact')}
            className="w-full px-space-lg py-space-md flex items-center justify-between text-start cursor-pointer hover:bg-soft-surface/40"
          >
            <div className="flex items-center gap-2">
              <span className="text-luxury-gold font-label-lg">۰۶</span>
              <h2 className="font-title-lg text-on-surface">اطلاعات تماس بوتیک</h2>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant">
              {openSections['sec-contact'] ? 'expand_less' : 'expand_more'}
            </span>
          </button>

          {openSections['sec-contact'] && (
            <div className="p-space-lg pt-0 flex flex-col gap-space-md">
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">تلفن پشتیبانی</label>
                <input
                  type="text"
                  value={form.contactPhone}
                  onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))}
                  className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">ایمیل رسمی</label>
                <input
                  type="email"
                  dir="ltr"
                  value={form.contactEmail}
                  onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))}
                  className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-on-surface-variant">آدرس بوتیک حضوری</label>
                <input
                  type="text"
                  value={form.contactAddress}
                  onChange={(e) => setForm((p) => ({ ...p, contactAddress: e.target.value }))}
                  className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
                />
              </div>
            </div>
          )}
        </section>
      </div>

      {/* 07 Dynamic FAQ */}
      <section
        id="sec-faq"
        className="bg-surface-container-lowest rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden"
      >
        <div className="px-space-lg py-space-md flex items-center justify-between">
          <button
            type="button"
            onClick={() => toggleSection('sec-faq')}
            className="flex items-center gap-2 text-start cursor-pointer"
          >
            <span className="text-luxury-gold font-label-lg">۰۷</span>
            <h2 className="font-title-lg text-on-surface">
              سوالات متداول ({toPersianDigits(form.faqs.length)} پرسش)
            </h2>
          </button>
          <button
            type="button"
            onClick={addFaq}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-soft-surface hover:bg-surface-container-high font-label-md text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            <span>افزودن پرسش</span>
          </button>
        </div>

        {openSections['sec-faq'] && (
          <div className="p-space-lg pt-0 flex flex-col gap-space-md">
            {form.faqs.map((faq, idx) => (
              <div
                key={faq.id}
                className="p-space-md bg-soft-surface rounded-xl flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label-md text-luxury-gold tabular-nums">
                    پرسش {toPersianDigits(idx + 1)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFaq(faq.id)}
                    className="text-xs text-error hover:underline cursor-pointer"
                  >
                    حذف پرسش
                  </button>
                </div>
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) => updateFaq(faq.id, 'question', e.target.value)}
                  className="bg-pure-white rounded-xl px-3 py-2 font-label-lg text-on-surface outline-none"
                />
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) => updateFaq(faq.id, 'answer', e.target.value)}
                  className="bg-pure-white rounded-xl px-3 py-2 font-body-md text-sm text-on-surface-variant outline-none resize-none"
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 08 Footer & Socials */}
      <section
        id="sec-footer"
        className="bg-surface-container-lowest rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden"
      >
        <button
          type="button"
          onClick={() => toggleSection('sec-footer')}
          className="w-full px-space-lg py-space-md flex items-center justify-between text-start cursor-pointer hover:bg-soft-surface/40"
        >
          <div className="flex items-center gap-2">
            <span className="text-luxury-gold font-label-lg">۰۸</span>
            <h2 className="font-title-lg text-on-surface">فوتر و شبکه‌های اجتماعی</h2>
          </div>
          <span className="material-symbols-outlined text-on-surface-variant">
            {openSections['sec-footer'] ? 'expand_less' : 'expand_more'}
          </span>
        </button>

        {openSections['sec-footer'] && (
          <div className="p-space-lg pt-0 grid grid-cols-1 md:grid-cols-2 gap-space-md">
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">توضیح کوتاه فوتر</label>
              <input
                type="text"
                value={form.footerAbout}
                onChange={(e) => setForm((p) => ({ ...p, footerAbout: e.target.value }))}
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">متن کپی‌رایت</label>
              <input
                type="text"
                value={form.footerCopyright}
                onChange={(e) => setForm((p) => ({ ...p, footerCopyright: e.target.value }))}
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">لینک اینستاگرام</label>
              <input
                type="url"
                dir="ltr"
                value={form.instagramUrl}
                onChange={(e) => setForm((p) => ({ ...p, instagramUrl: e.target.value }))}
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label-md text-on-surface-variant">لینک تلگرام</label>
              <input
                type="url"
                dir="ltr"
                value={form.telegramUrl}
                onChange={(e) => setForm((p) => ({ ...p, telegramUrl: e.target.value }))}
                className="bg-soft-surface rounded-xl px-4 py-2.5 font-body-md text-on-surface outline-none"
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
