import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { WatchImage } from '../../components/WatchImage';
import { BRAND_NAME } from '../../content';
import { ASSETS } from '../../content/assets';
import { Product } from '../../content/types';
import { useRepository } from '../../context/RepositoryContext';
import { toPersianDigits } from '../../utils/persian';

export function AdminProductEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, categories, saveProduct, settings } = useRepository();

  const existing = useMemo(() => {
    if (!id || id === 'new') return null;
    return products.find((p) => p.id === Number(id)) ?? null;
  }, [products, id]);

  const [name, setName] = useState(existing?.name ?? '');
  const [brand, setBrand] = useState(existing?.brand ?? 'Rolex');
  const [modelCode, setModelCode] = useState(existing?.modelCode ?? 'Ref. 126610LN');
  const [category, setCategory] = useState(existing?.category ?? 'غواصی حرفه‌ای');
  const [shortDesc, setShortDesc] = useState(existing?.shortDesc ?? '');
  const [fullDesc, setFullDesc] = useState(existing?.fullDesc ?? '');
  const [originalPrice, setOriginalPrice] = useState<number>(
    existing?.originalPrice ?? existing?.price ?? 1_320_000_000
  );
  const [price, setPrice] = useState<number>(existing?.price ?? 1_240_000_000);
  const [stockCount, setStockCount] = useState<number>(existing?.stockCount ?? 3);
  const [sku, setSku] = useState(existing?.sku ?? `AV-RLX-${products.length + 1}`);
  const [image, setImage] = useState(existing?.image ?? ASSETS.rolexSubmariner);
  const [gallery, setGallery] = useState<string[]>(
    existing?.gallery ?? [ASSETS.rolexSubmariner, ASSETS.craftsmanship, ASSETS.heroBg]
  );
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [telegramUrl, setTelegramUrl] = useState(
    existing?.telegramUrl ?? settings.telegramSupportUrl
  );
  const [seoTitle, setSeoTitle] = useState(existing?.seoTitle ?? '');
  const [slug, setSlug] = useState(existing?.slug ?? 'avan-rolex-new-watch');
  const [metaDescription, setMetaDescription] = useState(
    existing?.metaDescription ?? ''
  );
  const [imageAlt, setImageAlt] = useState(existing?.imageAlt ?? '');
  const [status, setStatus] = useState<Product['status']>(existing?.status ?? 'فعال');
  const [featured, setFeatured] = useState<boolean>(existing?.featured ?? true);
  const [isBestseller, setIsBestseller] = useState<boolean>(
    (existing?.bestsellerScore ?? 0) >= 90
  );
  const [isNew, setIsNew] = useState<boolean>(existing?.isNew ?? true);

  // Reset fields whenever route :id changes
  useEffect(() => {
    setName(existing?.name ?? '');
    setBrand(existing?.brand ?? 'Rolex');
    setModelCode(existing?.modelCode ?? 'Ref. 126610LN');
    setCategory(existing?.category ?? 'غواصی حرفه‌ای');
    setShortDesc(existing?.shortDesc ?? '');
    setFullDesc(existing?.fullDesc ?? '');
    setOriginalPrice(existing?.originalPrice ?? existing?.price ?? 1_320_000_000);
    setPrice(existing?.price ?? 1_240_000_000);
    setStockCount(existing?.stockCount ?? 3);
    setSku(existing?.sku ?? `AV-RLX-${products.length + 1}`);
    setImage(existing?.image ?? ASSETS.rolexSubmariner);
    setGallery(
      existing?.gallery ?? [ASSETS.rolexSubmariner, ASSETS.craftsmanship, ASSETS.heroBg]
    );
    setTelegramUrl(existing?.telegramUrl ?? settings.telegramSupportUrl);
    setSeoTitle(existing?.seoTitle ?? '');
    setSlug(existing?.slug ?? 'avan-rolex-new-watch');
    setMetaDescription(existing?.metaDescription ?? '');
    setImageAlt(existing?.imageAlt ?? '');
    setStatus(existing?.status ?? 'فعال');
    setFeatured(existing?.featured ?? true);
    setIsBestseller((existing?.bestsellerScore ?? 0) >= 90);
    setIsNew(existing?.isNew ?? true);
  }, [existing?.id]);

  const discountPct =
    originalPrice > 0 && price > 0 && price < originalPrice
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  const completionScore = useMemo(() => {
    let score = 40;
    if (name.trim()) score += 15;
    if (shortDesc.trim()) score += 15;
    if (fullDesc.trim()) score += 15;
    if (image.trim()) score += 10;
    if (seoTitle.trim() || slug.trim()) score += 5;
    return Math.min(100, score);
  }, [name, shortDesc, fullDesc, image, seoTitle, slug]);

  const handleSave = (andViewStore: boolean) => {
    const saved = saveProduct({
      id: existing?.id,
      name: name.trim() || `ساعت کلکسیونی ${BRAND_NAME}`,
      brand: brand.trim() || 'Rolex',
      modelCode: modelCode.trim() || 'Ref. AV-NEW',
      category,
      shortDesc: shortDesc.trim() || 'کالیبر مکانیکی سوئیسی با بازبینی فنی بوتیک آوان',
      fullDesc:
        fullDesc.trim() ||
        'ساخته‌شده با استانداردهای بالای ساعت‌سازی سوئیس و ارائه همراه با گواهی اصالت مستقل بوتیک آوان.',
      price: Number(price) || 0,
      originalPrice: originalPrice > price ? Number(originalPrice) : undefined,
      discountPercent: discountPct > 0 ? discountPct : undefined,
      stockCount: Math.max(0, Number(stockCount) || 0),
      sku: sku.trim() || 'AV-NEW-01',
      image: image.trim() || ASSETS.rolexSubmariner,
      gallery: gallery.length ? gallery : [ASSETS.rolexSubmariner],
      telegramUrl: telegramUrl.trim() || settings.telegramSupportUrl,
      seoTitle:
        seoTitle.trim() ||
        `${name.trim() || `ساعت ${BRAND_NAME}`} | بوتیک ${BRAND_NAME} (AVAN)`,
      slug: slug.trim() || `avan-watch-${Date.now()}`,
      metaDescription: metaDescription.trim(),
      imageAlt: imageAlt.trim() || name.trim(),
      status,
      featured,
      bestsellerScore: isBestseller ? 96 : existing?.bestsellerScore ?? 80,
      isNew,
      badgeText: isNew ? 'جدید' : existing?.badgeText,
      specs: existing?.specs ?? [
        { label: 'برند سازنده', value: brand.trim() || 'Rolex' },
        { label: 'شماره رفرنس', value: modelCode },
        { label: 'نوع موتور', value: 'اتوماتیک مکانیکی سوئیسی' },
        { label: 'گارانتی بوتیک', value: `۵ سال گارانتی تخصصی ${BRAND_NAME} (AVAN)` },
      ],
      reviews: existing?.reviews ?? [],
    });

    if (andViewStore) {
      navigate(`/product/${saved.id}`);
    } else {
      navigate('/admin/products');
    }
  };

  const presetImages = [
    ASSETS.rolexSubmariner,
    ASSETS.rolexDatejust,
    ASSETS.rolexDaytona,
    ASSETS.craftsmanship,
    ASSETS.heroBg,
  ];

  return (
    <div className="flex flex-col w-full gap-space-lg">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div className="flex flex-col gap-space-xs">
          <div className="flex items-center gap-space-sm text-on-surface-variant font-label-md text-label-md">
            <Link to="/admin/products" className="hover:text-on-surface cursor-pointer">
              محصولات
            </Link>
            <span>/</span>
            <span className="text-luxury-gold">افزودن / ویرایش محصول</span>
          </div>
          <h1 className="font-headline-md text-headline-md text-on-surface">
            {existing ? `ویرایش محصول: ${existing.name}` : 'افزودن محصول جدید'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-space-sm">
          <Link
            to="/admin/products"
            className="px-space-md py-space-sm rounded-full font-label-lg text-label-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors cursor-pointer"
          >
            لغو
          </Link>
          <button
            type="button"
            onClick={() => handleSave(true)}
            className="px-space-lg py-space-sm rounded-full bg-soft-surface text-on-surface font-label-lg text-label-lg hover:bg-surface-container-high transition-colors flex items-center gap-space-xs cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">visibility</span>
            <span>ذخیره و مشاهده</span>
          </button>
          <button
            type="button"
            onClick={() => handleSave(false)}
            className="px-space-lg py-space-sm rounded-full bg-primary text-on-primary font-label-lg text-label-lg hover:bg-primary-container shadow-sm transition-all flex items-center gap-space-xs cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">check</span>
            <span>ذخیره</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
        <div className="lg:col-span-8 flex flex-col gap-space-lg">
          {/* 1. Basic Info */}
          <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <span className="w-8 h-8 rounded-lg bg-soft-surface flex items-center justify-center text-on-surface">
                  <span className="material-symbols-outlined text-[20px]">watch</span>
                </span>
                <h2 className="font-title-lg text-title-lg text-on-surface">
                  اطلاعات پایه محصول
                </h2>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                ۰۱
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-lg text-label-lg text-on-surface">
                  نام محصول
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={`مثلاً: ${BRAND_NAME} توربیلون کلاسیک`}
                  className="w-full bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-low transition-colors"
                />
              </div>
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-lg text-label-lg text-on-surface">
                  مدل
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={modelCode}
                  onChange={(e) => setModelCode(e.target.value)}
                  placeholder="کد یا شناسه مدل"
                  className="w-full bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-low transition-colors text-start"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-lg text-label-lg text-on-surface">
                  برند ساعت
                </label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="مثلاً: Rolex"
                  className="w-full bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-low transition-colors"
                />
              </div>
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-lg text-label-lg text-on-surface">
                  دسته‌بندی
                </label>
                <div className="relative">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full appearance-none bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-low transition-colors cursor-pointer"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined absolute end-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">
                    expand_more
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-space-xs">
              <label className="font-label-lg text-label-lg text-on-surface">
                توضیح کوتاه
              </label>
              <input
                type="text"
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                placeholder="یک خط توضیح جذاب برای نمایش در کارت محصول..."
                className="w-full bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-low transition-colors"
              />
            </div>

            <div className="flex flex-col gap-space-xs">
              <label className="font-label-lg text-label-lg text-on-surface">
                توضیح کامل
              </label>
              <div className="bg-soft-surface rounded-xl overflow-hidden flex flex-col">
                <div className="flex flex-wrap items-center gap-space-xs px-space-md py-space-sm bg-surface-container-low">
                  {[
                    { icon: 'format_bold', snippet: ' **متن مهم** ' },
                    { icon: 'format_italic', snippet: ' *متن مورب* ' },
                    { icon: 'format_list_bulleted', snippet: '\n• ویژگی کلیدی' },
                  ].map((b, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setFullDesc((prev) => prev + b.snippet)}
                      className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {b.icon}
                      </span>
                    </button>
                  ))}
                </div>
                <textarea
                  rows={5}
                  value={fullDesc}
                  onChange={(e) => setFullDesc(e.target.value)}
                  placeholder="مشخصات فنی، داستان طراحی و جزئیات ساخت ساعت را بنویسید..."
                  className="w-full bg-transparent px-space-md py-space-md font-body-md text-body-md text-on-surface outline-none resize-y"
                />
              </div>
            </div>
          </section>

          {/* 2. Pricing & Stock */}
          <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <span className="w-8 h-8 rounded-lg bg-soft-surface flex items-center justify-center text-on-surface">
                  <span className="material-symbols-outlined text-[20px]">payments</span>
                </span>
                <h2 className="font-title-lg text-title-lg text-on-surface">
                  قیمت‌گذاری و موجودی
                </h2>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                ۰۲
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md items-end">
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-lg text-label-lg text-on-surface">
                  قیمت اصلی (تومان)
                </label>
                <input
                  type="number"
                  dir="ltr"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(Number(e.target.value))}
                  className="w-full bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-low transition-colors text-start tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-lg text-label-lg text-on-surface">
                  قیمت با تخفیف / فروش (تومان)
                </label>
                <input
                  type="number"
                  dir="ltr"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-low transition-colors text-start tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-lg text-label-lg text-on-surface">
                  درصد تخفیف
                </label>
                <div className="h-[48px] bg-secondary-container text-on-secondary-container rounded-xl px-space-md flex items-center justify-between">
                  <span className="font-label-md text-label-md">محاسبه خودکار</span>
                  <span className="font-title-lg text-title-lg font-bold tabular-nums">
                    {toPersianDigits(discountPct)}٪
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-lg text-label-lg text-on-surface">
                  موجودی انبار (عدد)
                </label>
                <input
                  type="number"
                  dir="ltr"
                  value={stockCount}
                  onChange={(e) => setStockCount(Number(e.target.value))}
                  className="w-full bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-low transition-colors text-start tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-lg text-label-lg text-on-surface">
                  کد محصول (SKU)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="w-full bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-low transition-colors text-start"
                />
              </div>
            </div>
          </section>

          {/* 3. Media */}
          <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <span className="w-8 h-8 rounded-lg bg-soft-surface flex items-center justify-center text-on-surface">
                  <span className="material-symbols-outlined text-[20px]">
                    photo_library
                  </span>
                </span>
                <h2 className="font-title-lg text-title-lg text-on-surface">
                  تصاویر محصول
                </h2>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                ۰۳
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-space-md items-center bg-soft-surface rounded-xl p-space-md">
              <div className="md:col-span-4 rounded-xl overflow-hidden bg-surface-container-lowest aspect-square p-2">
                <WatchImage
                  src={image}
                  alt={name || 'پیش‌نمایش ساعت'}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="md:col-span-8 flex flex-col gap-space-sm">
                <label className="font-label-lg text-label-lg text-on-surface">
                  نشانی تصویر اصلی (URL)
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full bg-pure-white rounded-xl px-space-md py-2.5 font-body-md text-xs text-on-surface outline-none text-start"
                />
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="font-label-sm text-on-surface-variant">
                    انتخاب سریع تصویر استودیویی:
                  </span>
                  {presetImages.map((url, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setImage(url)}
                      className="w-10 h-10 rounded-lg bg-pure-white p-1 border border-surface-container-high hover:border-luxury-gold cursor-pointer"
                    >
                      <WatchImage
                        src={url}
                        alt={`نمونه ${idx + 1}`}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Gallery */}
            <div className="flex flex-col gap-space-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="font-label-lg text-label-lg text-on-surface">
                  گالری تصاویر
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    dir="ltr"
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                    placeholder="https://..."
                    className="bg-soft-surface rounded-full px-3 py-1.5 text-xs w-48 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newGalleryUrl.trim()) return;
                      setGallery((prev) => [...prev, newGalleryUrl.trim()]);
                      setNewGalleryUrl('');
                    }}
                    className="px-space-md py-1.5 rounded-full bg-soft-surface text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-colors flex items-center gap-space-xs cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      add_photo_alternate
                    </span>
                    <span>افزودن تصویر</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-md">
                {gallery.map((gUrl, idx) => (
                  <div
                    key={idx}
                    className="relative group bg-soft-surface rounded-xl overflow-hidden aspect-square p-2"
                  >
                    <WatchImage
                      src={gUrl}
                      alt={`گالری ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setGallery((prev) => prev.filter((_, i) => i !== idx))
                      }
                      title="حذف"
                      className="absolute bottom-2 end-2 w-7 h-7 rounded-full bg-error text-on-error opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        delete
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 4. Telegram */}
          <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <span className="w-8 h-8 rounded-lg bg-soft-surface flex items-center justify-center text-on-surface">
                  <span className="material-symbols-outlined text-[20px]">send</span>
                </span>
                <h2 className="font-title-lg text-title-lg text-on-surface">
                  لینک خرید مستقیم تلگرام
                </h2>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                ۰۴
              </span>
            </div>

            <div className="flex items-center gap-space-sm bg-soft-surface rounded-xl px-space-md py-2">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                link
              </span>
              <input
                type="url"
                dir="ltr"
                value={telegramUrl}
                onChange={(e) => setTelegramUrl(e.target.value)}
                className="w-full bg-transparent py-1.5 font-body-md text-body-md text-on-surface outline-none text-start"
              />
              <a
                href={telegramUrl || settings.telegramSupportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-space-md py-1.5 rounded-lg bg-surface-container-lowest text-on-surface font-label-md text-label-md shadow-sm hover:bg-surface-container-high transition-colors shrink-0"
              >
                تست لینک
              </a>
            </div>
          </section>

          {/* 5. SEO */}
          <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <span className="w-8 h-8 rounded-lg bg-soft-surface flex items-center justify-center text-on-surface">
                  <span className="material-symbols-outlined text-[20px]">
                    travel_explore
                  </span>
                </span>
                <h2 className="font-title-lg text-title-lg text-on-surface">
                  تنظیمات سئو (SEO)
                </h2>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                ۰۵
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-lg text-label-lg text-on-surface">
                  عنوان سئو (SEO Title)
                </label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  className="w-full bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-low transition-colors"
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
                  className="w-full bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-low transition-colors text-start"
                />
              </div>
            </div>

            <div className="flex flex-col gap-space-xs">
              <label className="font-label-lg text-label-lg text-on-surface">
                توضیحات متا (Meta Description)
              </label>
              <textarea
                rows={2}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                className="w-full bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-low transition-colors resize-none"
              />
            </div>

            <div className="flex flex-col gap-space-xs">
              <label className="font-label-lg text-label-lg text-on-surface">
                متن جایگزین تصویر اصلی (Alt Text)
              </label>
              <input
                type="text"
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
                className="w-full bg-soft-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-low transition-colors"
              />
            </div>
          </section>
        </div>

        {/* End Side Panel */}
        <div className="lg:col-span-4 flex flex-col gap-space-lg">
          {/* Status */}
          <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
            <h2 className="font-title-lg text-title-lg text-on-surface">
              وضعیت انتشار
            </h2>
            <div className="flex flex-col gap-space-sm">
              {[
                { id: 'فعال', label: 'فعال (منتشر شده)', dot: 'bg-luxury-gold' },
                { id: 'پیش‌نویس', label: 'پیش‌نویس', dot: 'bg-outline' },
                { id: 'ناموجود', label: 'ناموجود', dot: 'bg-error' },
              ].map((opt) => {
                const active = status === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatus(opt.id as Product['status'])}
                    className={`flex items-center justify-between px-space-md py-3 rounded-xl transition-all cursor-pointer ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'bg-soft-surface text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    <div className="flex items-center gap-space-sm">
                      <span className={`w-2.5 h-2.5 rounded-full ${opt.dot}`} />
                      <span className="font-label-lg text-label-lg">{opt.label}</span>
                    </div>
                    {active && (
                      <span className="material-symbols-outlined text-[18px]">
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Visibility Switches */}
          <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
            <h2 className="font-title-lg text-title-lg text-on-surface">
              برچسب‌ها و نمایش
            </h2>
            <div className="flex flex-col gap-space-md">
              {[
                {
                  label: 'محصول ویژه',
                  sub: 'نمایش در بخش برگزیده صفحه اصلی',
                  checked: featured,
                  toggle: () => setFeatured((v) => !v),
                },
                {
                  label: 'پرفروش',
                  sub: 'نشان «پرفروش» روی کارت محصول',
                  checked: isBestseller,
                  toggle: () => setIsBestseller((v) => !v),
                },
                {
                  label: 'محصول جدید',
                  sub: 'نمایش در کلکسیون تازه‌ها',
                  checked: isNew,
                  toggle: () => setIsNew((v) => !v),
                },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-label-lg text-label-lg text-on-surface">
                      {item.label}
                    </span>
                    <span className="font-label-md text-label-md text-on-surface-variant">
                      {item.sub}
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.checked}
                    onClick={item.toggle}
                    className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center cursor-pointer ${
                      item.checked
                        ? 'bg-primary justify-start'
                        : 'bg-surface-container-highest justify-end'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-surface-container-lowest shadow-sm transition-transform" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Publish Card */}
          <section className="bg-soft-surface rounded-xl p-space-lg flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <span className="font-label-lg text-label-lg text-on-surface">
                آماده‌سازی انتشار
              </span>
              <span className="font-label-md text-label-md text-luxury-gold font-bold tabular-nums">
                {toPersianDigits(completionScore)}٪ تکمیل
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
              <div
                className="h-full bg-luxury-gold rounded-full transition-all"
                style={{ width: `${completionScore}%` }}
              />
            </div>
            <div className="flex flex-col gap-space-sm pt-space-xs">
              <button
                type="button"
                onClick={() => handleSave(false)}
                className="w-full py-3 rounded-full bg-primary text-on-primary font-label-lg text-label-lg hover:bg-primary-container shadow-sm transition-all flex items-center justify-center gap-space-xs cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">check</span>
                <span>ذخیره</span>
              </button>
              <button
                type="button"
                onClick={() => handleSave(true)}
                className="w-full py-3 rounded-full bg-surface-container-lowest text-on-surface font-label-lg text-label-lg hover:bg-surface-container-high transition-colors flex items-center justify-center gap-space-xs cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">visibility</span>
                <span>ذخیره و مشاهده</span>
              </button>
              <Link
                to="/admin/products"
                className="w-full py-2.5 rounded-full text-on-surface-variant font-label-lg text-label-lg hover:bg-surface-container-high hover:text-on-surface transition-colors text-center cursor-pointer"
              >
                لغو
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
