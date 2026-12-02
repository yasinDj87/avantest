import { Link } from 'react-router-dom';
import { WatchImage } from '../../components/WatchImage';
import { useRepository } from '../../context/RepositoryContext';
import { formatPrice, toPersianDigits } from '../../utils/persian';

export function CartPage() {
  const {
    pages,
    cart,
    products,
    settings,
    cartCount,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useRepository();

  const copy = pages.cart;

  const cartEntries = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { item, product } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const isFreeShipping = cartSubtotal >= settings.freeShippingThreshold;
  const shippingCost =
    cartEntries.length === 0 || isFreeShipping ? 0 : settings.standardShippingCost;
  const finalTotal = Math.max(0, cartSubtotal + shippingCost);

  return (
    <div className="flex flex-col w-full">
      <section className="max-w-7xl mx-auto w-full px-margin py-space-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-xl">
          <div>
            <div className="flex items-center gap-space-sm mb-space-xs">
              <span className="font-label-md text-label-md text-luxury-gold tracking-widest uppercase">
                {copy.brandEyebrow}
              </span>
              <span className="w-1 h-1 rounded-full bg-outline-variant" />
              <span className="font-label-md text-label-md text-on-surface-variant">
                {copy.stepLabel}
              </span>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              {copy.heading}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-space-md">
            <div className="flex items-center gap-space-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-luxury-gold text-[20px]">
                verified_user
              </span>
              <span className="font-label-lg text-label-lg">{copy.trustNotice}</span>
            </div>
            {cartEntries.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-soft-surface hover:bg-error-container hover:text-on-error-container text-on-surface-variant font-label-md transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">delete_sweep</span>
                <span>پاک کردن سبد</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
          {/* Items List */}
          <div className="lg:col-span-8 flex flex-col gap-space-lg">
            {cartEntries.length > 0 ? (
              cartEntries.map(({ item, product }) => {
                const maxReached = item.quantity >= product.stockCount;
                const lineTotal = product.price * item.quantity;

                return (
                  <article
                    key={product.id}
                    className="bg-surface-container-low rounded-xl p-space-lg flex flex-col sm:flex-row items-center gap-space-lg transition-all duration-300 hover:shadow-md"
                  >
                    <Link
                      to={`/product/${product.id}`}
                      className="w-full sm:w-40 h-44 bg-surface-container-lowest rounded-lg overflow-hidden shrink-0 flex items-center justify-center p-space-sm cursor-pointer"
                    >
                      <WatchImage
                        src={product.image}
                        alt={product.imageAlt || product.name}
                        className="w-full h-full object-contain"
                      />
                    </Link>

                    <div className="flex-1 w-full min-w-0 flex flex-col justify-between gap-space-md">
                      <div className="flex items-start justify-between gap-space-md">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-space-xs">
                            <span className="font-label-md text-label-md text-luxury-gold">
                              {copy.collectionPrefix} {product.category}
                            </span>
                            <span className="font-label-sm text-label-sm text-on-surface-variant" dir="ltr">
                              {product.modelCode}
                            </span>
                          </div>
                          <Link
                            to={`/product/${product.id}`}
                            className="font-title-lg text-title-lg text-on-surface truncate block text-start hover:text-luxury-gold transition-colors cursor-pointer"
                          >
                            {product.name}
                          </Link>
                          <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs line-clamp-1">
                            {product.shortDesc}
                          </p>
                        </div>

                        <button
                          type="button"
                          aria-label="حذف محصول"
                          onClick={() => removeFromCart(product.id)}
                          className="w-9 h-9 rounded-full bg-surface-container hover:bg-error-container text-on-surface-variant hover:text-on-error-container flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            delete_outline
                          </span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-space-md pt-space-sm">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center bg-surface-container-lowest rounded-full p-space-xs shadow-sm">
                            <button
                              type="button"
                              aria-label="افزایش تعداد"
                              disabled={maxReached}
                              onClick={() =>
                                updateCartQuantity(product.id, item.quantity + 1)
                              }
                              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                                maxReached
                                  ? 'text-on-surface-variant/40 cursor-not-allowed'
                                  : 'hover:bg-surface-container text-on-surface cursor-pointer'
                              }`}
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                add
                              </span>
                            </button>
                            <span className="font-label-lg text-label-lg text-on-surface w-10 text-center tabular-nums">
                              {toPersianDigits(item.quantity)}
                            </span>
                            <button
                              type="button"
                              aria-label="کاهش تعداد"
                              onClick={() =>
                                updateCartQuantity(product.id, item.quantity - 1)
                              }
                              className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                remove
                              </span>
                            </button>
                          </div>
                          {maxReached && (
                            <span className="font-label-sm text-luxury-gold text-[11px]">
                              حداکثر موجودی انبار ({toPersianDigits(product.stockCount)} عدد)
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-space-lg text-end">
                          <div>
                            <span className="font-label-sm text-label-sm text-on-surface-variant block">
                              {copy.unitPriceLabel}
                            </span>
                            <span className="font-label-lg text-label-lg text-on-surface-variant tabular-nums">
                              {formatPrice(product.price, false)} {copy.currencyUnit}
                            </span>
                          </div>
                          <div>
                            <span className="font-label-sm text-label-sm text-on-surface-variant block">
                              جمع ردیف
                            </span>
                            <span className="font-title-lg text-title-lg text-on-surface tabular-nums">
                              {formatPrice(lineTotal, false)}{' '}
                              <span className="font-label-md text-label-md text-on-surface-variant">
                                {copy.currencyUnit}
                              </span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="bg-surface-container-low rounded-xl p-space-xl text-center flex flex-col items-center justify-center gap-space-md">
                <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant mb-space-xs">
                  <span className="material-symbols-outlined text-[32px]">
                    shopping_bag
                  </span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  {copy.emptyTitle}
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
                  {copy.emptySubtitle}
                </p>
                <Link
                  to="/catalog"
                  className="mt-space-sm bg-primary text-on-primary hover:bg-primary-container rounded-full px-space-lg py-space-sm font-label-lg text-label-lg transition-colors cursor-pointer"
                >
                  {copy.emptyCtaText}
                </Link>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-4 w-full bg-surface-container-low rounded-xl p-space-lg lg:sticky lg:top-24 shadow-sm">
            <div className="flex items-center justify-between mb-space-lg">
              <h2 className="font-headline-sm text-headline-sm text-on-surface">
                {copy.summaryHeading}
              </h2>
              <span className="font-label-md text-label-md bg-surface-container-lowest text-on-surface-variant px-space-md py-space-xs rounded-full tabular-nums">
                {toPersianDigits(cartCount)} {copy.itemsCountSuffix}
              </span>
            </div>

            <div className="flex flex-col gap-space-md mb-space-lg">
              <div className="flex items-center justify-between">
                <span className="font-body-md text-body-md text-on-surface-variant">
                  {copy.subtotalLabel}
                </span>
                <span className="font-label-lg text-label-lg text-on-surface tabular-nums">
                  {formatPrice(cartSubtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body-md text-body-md text-on-surface-variant">
                  {copy.shippingLabel}
                </span>
                <span className="font-label-lg text-label-lg text-luxury-gold tabular-nums">
                  {cartEntries.length === 0
                    ? `۰ ${copy.currencyUnit}`
                    : shippingCost === 0
                    ? copy.freeShippingLabel
                    : formatPrice(shippingCost)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body-md text-body-md text-on-surface-variant">
                  {copy.vipDiscountLabel}
                </span>
                <span className="font-label-md text-label-md text-on-surface-variant">
                  قابل اعمال در مرحله بعد
                </span>
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-space-md mb-space-lg flex items-center justify-between">
              <span className="font-title-lg text-title-lg text-on-surface">
                {copy.finalTotalLabel}
              </span>
              <div className="text-end">
                <span className="font-headline-sm text-headline-sm text-on-surface block tabular-nums">
                  {formatPrice(finalTotal, false)}
                </span>
                <span className="font-label-md text-label-md text-on-surface-variant">
                  {copy.currencyUnit}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-space-sm">
              {cartEntries.length === 0 ? (
                <button
                  type="button"
                  disabled
                  className="w-full rounded-full py-space-md px-space-lg font-label-lg text-label-lg flex items-center justify-center gap-space-sm bg-surface-container-highest text-on-surface-variant opacity-50 cursor-not-allowed shadow-md"
                >
                  <span>{copy.checkoutCtaText}</span>
                  <span className="material-symbols-outlined text-luxury-gold text-[20px]">
                    arrow_back
                  </span>
                </button>
              ) : (
                <Link
                  to="/checkout"
                  className="w-full rounded-full py-space-md px-space-lg font-label-lg text-label-lg flex items-center justify-center gap-space-sm transition-all duration-200 shadow-md bg-primary text-on-primary hover:bg-primary-container hover:shadow-lg cursor-pointer"
                >
                  <span>{copy.checkoutCtaText}</span>
                  <span className="material-symbols-outlined text-luxury-gold text-[20px]">
                    arrow_back
                  </span>
                </Link>
              )}

              <Link
                to="/catalog"
                className="w-full bg-surface-container-lowest text-on-surface hover:bg-surface-container rounded-full py-space-md px-space-lg font-label-lg text-label-lg flex items-center justify-center transition-colors cursor-pointer"
              >
                {copy.continueShoppingText}
              </Link>
            </div>

            <div className="mt-space-lg pt-space-md flex items-center justify-center gap-space-sm text-on-surface-variant text-center">
              <span className="material-symbols-outlined text-luxury-gold text-[18px]">
                lock
              </span>
              <span className="font-label-md text-label-md">
                {copy.secureNoticeText}
              </span>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
