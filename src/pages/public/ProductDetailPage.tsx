import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { WatchImage } from '../../components/WatchImage';
import { BOUTIQUE_DISCLAIMER } from '../../content';
import { useRepository } from '../../context/RepositoryContext';
import {
  computeDiscountPercent,
  formatPrice,
  toPersianDigits,
} from '../../utils/persian';

export function ProductDetailPage() {
  const { id } = useParams();
  const {
    pages,
    products,
    cart,
    userAuth,
    toggleWishlist,
    addToCart,
    settings,
  } = useRepository();
  const copy = pages['product-detail'];

  const productId = Number(id);
  const product = products.find((p) => p.id === productId);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<
    'features' | 'specs' | 'description' | 'reviews'
  >('features');
  const [addedRecently, setAddedRecently] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    setActiveImageIdx(0);
    setQuantity(1);
    setAddedRecently(false);
    setZoomOpen(false);
  }, [productId]);

  if (!product) {
    return (
      <section className="max-w-3xl mx-auto px-margin py-space-xl text-center flex flex-col items-center gap-space-md">
        <div className="w-16 h-16 rounded-full bg-soft-surface flex items-center justify-center">
          <span className="material-symbols-outlined text-[32px] text-luxury-gold">
            watch_off
          </span>
        </div>
        <h1 className="font-headline-md text-headline-md text-on-surface">
          مدل ساعت مورد نظر یافت نشد
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant">
          ممکن است این رفرنس از کلکسیون حذف شده باشد یا نشانی صفحه صحیح نباشد.
        </p>
        <Link
          to="/catalog"
          className="bg-primary text-on-primary rounded-full px-6 py-3 font-label-lg text-label-lg hover:bg-primary-container transition-colors"
        >
          مشاهده کلکسیون ساعت‌ها
        </Link>
      </section>
    );
  }

  const allImages = [
    product.image,
    ...product.gallery.filter((img) => img && img !== product.image),
  ].slice(0, 4);

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.status !== 'پیش‌نویس')
    .slice(0, 3);

  const inStock = product.stockCount > 0 && product.status === 'فعال';
  const existingInCart = cart.find((c) => c.productId === product.id)?.quantity ?? 0;
  const remainingAvailable = Math.max(0, product.stockCount - existingInCart);
  const wishlisted = userAuth.wishlistIds.includes(product.id);

  const discountPct =
    product.discountPercent ??
    computeDiscountPercent(product.price, product.originalPrice);

  const handleAdd = () => {
    if (!inStock || remainingAvailable <= 0) return;
    addToCart(product.id, Math.min(quantity, remainingAvailable));
    setAddedRecently(true);
    window.setTimeout(() => setAddedRecently(false), 2000);
  };

  const reviewsToRender =
    product.reviews.length > 0 ? product.reviews : copy.defaultReviews;

  return (
    <div className="flex flex-col w-full">
      {/* Breadcrumb */}
      <section className="w-full max-w-7xl mx-auto px-margin pt-space-lg pb-space-md">
        <nav
          aria-label="مسیر صفحه"
          className="flex items-center gap-space-sm font-label-md text-label-md text-on-surface-variant flex-wrap"
        >
          <Link to="/" className="hover:text-on-surface transition-colors">
            {copy.homeCrumbLabel}
          </Link>
          <span className="material-symbols-outlined text-[16px]">
            chevron_left
          </span>
          <Link
            to={`/catalog?category=${encodeURIComponent(product.category)}`}
            className="hover:text-on-surface transition-colors"
          >
            {product.category}
          </Link>
          <span className="material-symbols-outlined text-[16px]">
            chevron_left
          </span>
          <span className="text-on-surface font-semibold">{product.name}</span>
        </nav>
      </section>

      {/* Main Showcase */}
      <section className="w-full max-w-7xl mx-auto px-margin pb-space-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          {/* Gallery */}
          <div className="lg:col-span-7 flex flex-col gap-space-md">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              title="بزرگ‌نمایی تصویر ساعت"
              className="relative w-full aspect-[4/3] lg:aspect-square bg-soft-surface rounded-xl overflow-hidden flex items-center justify-center p-space-lg shadow-sm group cursor-zoom-in"
            >
              {product.badgeText && (
                <div className="absolute top-space-md start-space-md z-10 flex items-center gap-space-xs bg-surface/90 backdrop-blur-md px-space-md py-space-xs rounded-full shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-luxury-gold" />
                  <span className="font-label-md text-label-md text-on-surface">
                    {product.badgeText}
                  </span>
                </div>
              )}
              <span className="absolute bottom-space-md end-space-md z-10 w-9 h-9 rounded-full bg-surface/85 backdrop-blur-md flex items-center justify-center text-on-surface opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                <span className="material-symbols-outlined text-[18px]">zoom_in</span>
              </span>
              <WatchImage
                src={allImages[activeImageIdx] || product.image}
                alt={product.imageAlt || product.name}
                className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
              />
            </button>

            {/* Thumbnails */}
            <div className="grid grid-cols-4 gap-space-md">
              {allImages.map((imgUrl, idx) => {
                const active = activeImageIdx === idx;
                return (
                  <button
                    key={`${product.id}-thumb-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`aspect-square bg-soft-surface rounded-xl p-space-sm overflow-hidden transition-all duration-300 cursor-pointer ${
                      active
                        ? 'opacity-100 scale-[1.02] shadow-md ring-2 ring-luxury-gold/40'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <WatchImage
                      src={imgUrl}
                      alt={`${product.name} نمای ${toPersianDigits(idx + 1)}`}
                      className="w-full h-full object-contain"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sticky Product Info */}
          <div className="lg:col-span-5 flex flex-col gap-space-lg lg:sticky lg:top-24">
            <div className="flex flex-wrap items-center justify-between gap-space-sm">
              <div className="flex items-center gap-2">
                <span className="font-label-lg text-label-lg text-luxury-gold tracking-wide">
                  {product.brand || 'Rolex'} • {product.category}
                </span>
                <span
                  className="font-label-sm bg-soft-surface px-2.5 py-0.5 rounded-full text-on-surface-variant"
                  dir="ltr"
                >
                  {product.modelCode}
                </span>
              </div>
              <div className="flex items-center gap-space-xs bg-surface-container-low px-space-md py-space-xs rounded-full">
                <span
                  className={`material-symbols-outlined text-[16px] ${
                    inStock ? 'text-on-surface' : 'text-error'
                  }`}
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  {inStock ? 'check_circle' : 'cancel'}
                </span>
                <span className="font-label-md text-label-md text-on-surface tabular-nums">
                  {inStock
                    ? `موجود در ویترین (${toPersianDigits(product.stockCount)} عدد) • ${copy.inStockSuffix}`
                    : copy.outOfStockLabel}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-space-sm">
              <h1 className="font-headline-lg text-headline-lg text-on-surface">
                {product.name}
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant">
                {product.shortDesc}
              </p>
            </div>

            {/* Pricing Block */}
            <div className="bg-soft-surface rounded-xl p-space-lg flex flex-col gap-space-sm">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md text-on-surface-variant">
                  {copy.specialPriceLabel}
                </span>
                {discountPct > 0 && (
                  <span className="bg-error-container text-on-error-container px-space-sm py-space-xs rounded-full font-label-md text-label-md font-bold tabular-nums">
                    {toPersianDigits(discountPct)}٪ {copy.discountBadgeSuffix}
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-space-md flex-wrap">
                <span className="font-headline-md text-headline-md text-on-surface tabular-nums">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="font-body-md text-body-md text-on-surface-variant line-through tabular-nums">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
              </div>
            </div>

            {/* Quantity & CTA Buttons */}
            <div className="flex flex-col gap-space-md">
              <div className="flex items-center justify-between bg-surface-container-low rounded-xl px-space-md py-space-sm">
                <div className="flex flex-col">
                  <span className="font-label-lg text-label-lg text-on-surface">
                    {copy.quantityLabel}
                  </span>
                  {existingInCart > 0 && (
                    <span className="font-label-sm text-luxury-gold tabular-nums">
                      {toPersianDigits(existingInCart)} عدد در سبد خرید شماست
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-space-md">
                  <button
                    type="button"
                    aria-label="کاهش تعداد"
                    disabled={!inStock || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-full bg-surface-container-lowest text-on-surface flex items-center justify-center shadow-sm hover:bg-primary hover:text-on-primary disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      remove
                    </span>
                  </button>
                  <span className="font-title-lg text-title-lg text-on-surface w-6 text-center tabular-nums">
                    {toPersianDigits(quantity)}
                  </span>
                  <button
                    type="button"
                    aria-label="افزایش تعداد"
                    disabled={!inStock || quantity >= Math.max(1, remainingAvailable)}
                    onClick={() =>
                      setQuantity((q) =>
                        Math.min(Math.max(1, remainingAvailable), q + 1)
                      )
                    }
                    className="w-9 h-9 rounded-full bg-surface-container-lowest text-on-surface flex items-center justify-center shadow-sm hover:bg-primary hover:text-on-primary disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      add
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-space-sm">
                <button
                  type="button"
                  disabled={!inStock || remainingAvailable <= 0}
                  onClick={handleAdd}
                  className={`flex-1 rounded-full py-space-md px-space-lg font-label-lg text-label-lg flex items-center justify-center gap-space-sm shadow-md transition-all active:scale-[0.98] whitespace-nowrap ${
                    inStock && remainingAvailable > 0
                      ? 'bg-primary text-on-primary hover:bg-primary-container cursor-pointer'
                      : 'bg-surface-container-highest text-on-surface-variant cursor-not-allowed'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {addedRecently ? 'check' : 'shopping_bag'}
                  </span>
                  <span>
                    {!inStock
                      ? copy.outOfStockLabel
                      : remainingAvailable <= 0
                      ? 'حداکثر موجودی در سبد است'
                      : addedRecently
                      ? copy.addedToCartLabel
                      : copy.addToCartLabel}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="افزودن به علاقه‌مندی‌ها"
                  className={`px-4 py-space-md rounded-full flex items-center justify-center gap-1.5 font-label-lg transition-colors cursor-pointer ${
                    wishlisted
                      ? 'bg-error-container text-on-error-container'
                      : 'bg-soft-surface text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-[20px]"
                    style={{ fontVariationSettings: wishlisted ? "'FILL' 1" : "'FILL' 0" }}
                  >
                    favorite
                  </span>
                  <span className="sm:hidden">علاقه‌مندی</span>
                </button>

                <a
                  href={product.telegramUrl || settings.telegramSupportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-soft-surface text-on-surface hover:bg-surface-container-high rounded-full py-space-md px-space-lg font-label-lg text-label-lg flex items-center justify-center gap-space-sm transition-colors whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[20px] text-luxury-gold">
                    send
                  </span>
                  <span>{copy.buyTelegramLabel}</span>
                </a>
              </div>
            </div>

            {/* Trust Grid */}
            <div className="grid grid-cols-3 gap-space-sm pt-space-sm">
              {copy.trustBadges.map((badge, i) => (
                <div
                  key={i}
                  className="bg-surface-container-low rounded-xl p-space-md flex flex-col items-center text-center gap-space-xs"
                >
                  <span className="material-symbols-outlined text-luxury-gold text-[22px]">
                    {badge.icon}
                  </span>
                  <span className="font-label-md text-label-md text-on-surface">
                    {badge.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Independent Boutique Disclaimer */}
            <div className="bg-soft-surface/70 border border-outline-variant/20 rounded-xl p-space-md flex items-start gap-2.5">
              <span className="material-symbols-outlined text-luxury-gold text-[18px] shrink-0 mt-0.5">
                info
              </span>
              <p className="font-label-md text-label-md text-on-surface-variant leading-relaxed">
                {product.disclaimer || BOUTIQUE_DISCLAIMER}
              </p>
            </div>
          </div>
        </div>
      </section>

      {zoomOpen && (
        <div
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 bg-on-surface/80 backdrop-blur-sm flex items-center justify-center p-6 cursor-zoom-out"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-pure-white rounded-2xl p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="absolute top-4 end-4 w-9 h-9 rounded-full bg-soft-surface flex items-center justify-center text-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <div className="aspect-square max-h-[75vh] w-full flex items-center justify-center">
              <WatchImage
                src={allImages[activeImageIdx] || product.image}
                alt={product.imageAlt || product.name}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tabbed Details Section */}
      <section className="w-full bg-surface-container-low py-space-xl">
        <div className="max-w-7xl mx-auto px-margin flex flex-col gap-space-lg">
          <div className="flex flex-wrap items-center gap-space-sm" role="tablist">
            {[
              { id: 'features', label: copy.tabs.features },
              { id: 'specs', label: copy.tabs.specs },
              { id: 'description', label: copy.tabs.description },
              {
                id: 'reviews',
                label: `${copy.tabs.reviews} (${toPersianDigits(
                  reviewsToRender.length
                )})`,
              },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`rounded-full px-space-lg py-space-sm font-label-lg text-label-lg transition-all cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'features' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md">
              {copy.featureCards.map((fc, idx) => (
                <div
                  key={idx}
                  className="bg-surface-container-lowest rounded-xl p-space-lg flex flex-col gap-space-md shadow-sm"
                >
                  {fc.hasGauge ? (
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-full bg-soft-surface flex items-center justify-center">
                        <span className="material-symbols-outlined text-luxury-gold text-[24px]">
                          {fc.icon}
                        </span>
                      </div>
                      <svg className="w-12 h-12 text-luxury-gold" viewBox="0 0 36 36">
                        <path
                          className="text-surface-container-high"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                        />
                        <path
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="currentColor"
                          strokeDasharray="85, 100"
                          strokeLinecap="round"
                          strokeWidth="3"
                        />
                      </svg>
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-soft-surface flex items-center justify-center">
                      <span className="material-symbols-outlined text-luxury-gold text-[24px]">
                        {fc.icon}
                      </span>
                    </div>
                  )}
                  <h3 className="font-title-lg text-title-lg text-on-surface">
                    {fc.title}
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    {fc.description}
                  </p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                {product.specs.map((spec, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between bg-soft-surface rounded-lg px-space-md py-space-md gap-space-sm"
                  >
                    <span className="font-label-lg text-label-lg text-on-surface-variant">
                      {spec.label}
                    </span>
                    <span className="font-body-md text-body-md text-on-surface font-semibold text-end">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'description' && (
            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
                <div className="lg:col-span-7 flex flex-col gap-space-md">
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">
                    {copy.descriptionHeading}
                  </h3>
                  <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
                    {product.fullDesc}
                  </p>
                </div>
                <div className="lg:col-span-5 aspect-[4/3] bg-soft-surface rounded-xl overflow-hidden">
                  <WatchImage
                    src={copy.craftsmanshipImage}
                    alt={copy.craftsmanshipAlt}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
              {reviewsToRender.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-surface-container-lowest rounded-xl p-space-lg flex flex-col gap-space-sm shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-title-lg text-title-lg text-on-surface">
                      {rev.author}
                    </span>
                    <div className="flex items-center text-luxury-gold">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <span
                          key={idx}
                          className="material-symbols-outlined text-[18px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          star
                        </span>
                      ))}
                    </div>
                  </div>
                  <span className="font-label-md text-label-md text-on-surface-variant">
                    {rev.verified ? copy.verifiedBuyerLabel : copy.guestBuyerLabel} •{' '}
                    {rev.date}
                  </span>
                  <p className="font-body-md text-body-md text-on-surface mt-space-xs">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      <section className="w-full max-w-7xl mx-auto px-margin py-space-xl">
        <div className="flex items-center justify-between mb-space-lg">
          <h2 className="font-headline-md text-headline-md text-on-surface">
            {copy.relatedHeading}
          </h2>
          <Link
            to="/catalog"
            className="font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface flex items-center gap-space-xs transition-colors"
          >
            <span>{copy.viewAllLabel}</span>
            <span className="material-symbols-outlined text-[18px]">
              arrow_back
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
          {relatedProducts.map((rel) => (
            <Link
              key={rel.id}
              to={`/product/${rel.id}`}
              className="group bg-soft-surface rounded-xl p-space-lg flex flex-col gap-space-md hover:shadow-xl transition-all duration-300 text-start cursor-pointer"
            >
              <div className="aspect-square w-full bg-pure-white flex items-center justify-center overflow-hidden rounded-lg p-4">
                <WatchImage
                  src={rel.image}
                  alt={rel.imageAlt || rel.name}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="flex flex-col gap-space-xs">
                <h3 className="font-title-lg text-title-lg text-on-surface">
                  {rel.name}
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant line-clamp-1">
                  {rel.shortDesc}
                </p>
                <span className="font-title-lg text-title-lg text-on-surface mt-space-xs tabular-nums">
                  {formatPrice(rel.price)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
