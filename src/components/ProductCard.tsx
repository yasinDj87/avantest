import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../content/types';
import { useRepository } from '../context/RepositoryContext';
import { formatPrice, toPersianDigits } from '../utils/persian';
import { WatchImage } from './WatchImage';

interface ProductCardProps {
  product: Product;
  variant?: 'home' | 'catalog';
  telegramCtaText?: string;
}

export function ProductCard({
  product,
  variant = 'catalog',
  telegramCtaText = 'استعلام تلگرام',
}: ProductCardProps) {
  const { addToCart, settings, cart, userAuth, toggleWishlist } = useRepository();
  const [addedFeedback, setAddedFeedback] = useState(false);

  const inStock = product.stockCount > 0 && product.status === 'فعال';
  const isLowStock = product.stockCount > 0 && product.stockCount <= 3;
  const currentInCart = cart.find((c) => c.productId === product.id)?.quantity ?? 0;
  const atMaxStock = inStock && currentInCart >= product.stockCount;
  const isWishlisted = userAuth.wishlistIds.includes(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    addToCart(product.id, 1);
    if (!atMaxStock) {
      setAddedFeedback(true);
      window.setTimeout(() => setAddedFeedback(false), 1800);
    }
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  if (variant === 'home') {
    return (
      <div className="group bg-soft-surface rounded-xl p-space-md flex flex-col justify-between transition-all duration-300 hover:shadow-xl">
        <Link
          to={`/product/${product.id}`}
          className="relative w-full aspect-square rounded-lg bg-pure-white overflow-hidden flex items-center justify-center mb-space-md cursor-pointer"
        >
          <WatchImage
            src={product.image}
            alt={product.imageAlt || product.name}
            fallbackTitle={product.name}
            className="w-[88%] h-[88%] object-contain group-hover:scale-105 transition-transform duration-500"
          />
          {settings.showStockBadges && (
            <span
              className={`absolute top-3 start-3 px-space-sm py-space-xs rounded-full font-label-sm text-label-sm ${
                !inStock
                  ? 'bg-surface-container-highest text-on-surface-variant'
                  : isLowStock
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'bg-surface-container-low text-on-surface'
              }`}
            >
              {!inStock
                ? 'ناموجود'
                : isLowStock
                ? `تنها ${toPersianDigits(product.stockCount)} عدد`
                : 'موجود'}
            </span>
          )}
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={isWishlisted ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
            className="absolute top-3 end-3 w-8 h-8 rounded-full bg-surface/90 backdrop-blur-sm flex items-center justify-center text-on-surface hover:scale-110 transition-transform shadow-sm cursor-pointer"
          >
            <span
              className={`material-symbols-outlined text-[18px] ${
                isWishlisted ? 'text-luxury-gold' : 'text-on-surface-variant'
              }`}
              style={isWishlisted ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              favorite
            </span>
          </button>
        </Link>

        <div className="flex flex-col gap-space-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label-md text-label-md text-luxury-gold">
              {product.brand || 'Rolex'} • {product.category}
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant" dir="ltr">
              {product.modelCode}
            </span>
          </div>
          <Link
            to={`/product/${product.id}`}
            className="font-title-lg text-title-lg text-on-surface truncate hover:text-luxury-gold transition-colors"
          >
            {product.name}
          </Link>
          <p className="font-body-md text-body-md text-on-surface-variant line-clamp-1">
            {product.shortDesc}
          </p>
          <div className="mt-space-sm flex items-center justify-between">
            <span className="font-title-lg text-title-lg text-on-surface tabular-nums">
              {formatPrice(product.price)}
            </span>
          </div>
          <div className="mt-space-md grid grid-cols-2 gap-space-sm">
            <button
              type="button"
              disabled={!inStock}
              onClick={handleQuickAdd}
              className={`rounded-full py-space-sm px-space-md font-label-lg text-label-lg transition-colors flex items-center justify-center gap-space-xs whitespace-nowrap ${
                !inStock
                  ? 'bg-surface-container-highest text-on-surface-variant cursor-not-allowed'
                  : addedFeedback
                  ? 'bg-primary-container text-on-primary cursor-pointer'
                  : 'bg-primary text-on-primary hover:bg-primary-container cursor-pointer'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[18px] ${
                  addedFeedback ? 'text-luxury-gold' : ''
                }`}
              >
                {addedFeedback ? 'check' : 'shopping_bag'}
              </span>
              <span>
                {!inStock
                  ? 'ناموجود'
                  : atMaxStock
                  ? 'حداکثر در سبد'
                  : addedFeedback
                  ? 'افزوده شد'
                  : 'افزودن به سبد'}
              </span>
            </button>

            <a
              href={product.telegramUrl || settings.telegramSupportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-pure-white text-on-surface hover:bg-surface-container-high rounded-full py-space-sm px-space-md font-label-lg text-label-lg transition-colors flex items-center justify-center gap-space-xs whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-luxury-gold text-[18px]">
                send
              </span>
              <span>{telegramCtaText}</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article className="group bg-soft-surface rounded-xl p-space-lg flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      <div>
        <div className="flex items-center justify-between gap-space-sm mb-space-md">
          <span className="font-label-md text-label-md text-luxury-gold">
            {product.brand || 'Rolex'} • {product.category}
          </span>
          {settings.showStockBadges &&
            (inStock ? (
              <span className="inline-flex items-center gap-1.5 bg-pure-white text-on-surface rounded-full px-3 py-1 font-label-md text-label-md shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-luxury-gold" />
                موجود در بوتیک ({toPersianDigits(product.stockCount)})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-surface-container-highest text-on-surface-variant rounded-full px-3 py-1 font-label-md text-label-md">
                ناموجود
              </span>
            ))}
        </div>

        <Link
          to={`/product/${product.id}`}
          className="relative w-full h-72 flex items-center justify-center overflow-hidden rounded-xl bg-pure-white mb-space-md p-4 cursor-pointer"
        >
          <WatchImage
            src={product.image}
            alt={product.imageAlt || product.name}
            fallbackTitle={product.name}
            className="w-4/5 h-4/5 object-contain transition-transform duration-500 group-hover:scale-105"
          />
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={isWishlisted ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
            className="absolute top-3 end-3 w-9 h-9 rounded-full bg-soft-surface/90 flex items-center justify-center hover:scale-110 transition-transform shadow-sm cursor-pointer"
          >
            <span
              className={`material-symbols-outlined text-[19px] ${
                isWishlisted ? 'text-luxury-gold' : 'text-on-surface-variant'
              }`}
              style={isWishlisted ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              favorite
            </span>
          </button>
        </Link>

        <div className="flex items-center justify-between gap-2 mb-space-xs">
          <Link
            to={`/product/${product.id}`}
            className="font-title-lg text-title-lg text-on-surface truncate hover:text-luxury-gold transition-colors"
          >
            {product.name}
          </Link>
        </div>
        <span className="inline-block font-label-sm text-label-sm text-on-surface-variant mb-1" dir="ltr">
          {product.modelCode}
        </span>
        <p className="font-body-md text-body-md text-on-surface-variant line-clamp-2 mb-space-md">
          {product.shortDesc}
        </p>
      </div>

      <div className="pt-space-sm flex flex-col gap-space-md">
        <div className="flex items-center justify-between">
          <span className="font-label-md text-label-md text-on-surface-variant">
            قیمت
          </span>
          <span className="font-title-lg text-title-lg text-on-surface tabular-nums">
            {formatPrice(product.price)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-space-sm">
          <button
            type="button"
            disabled={!inStock}
            onClick={handleQuickAdd}
            className={`rounded-full py-2.5 px-3 font-label-lg text-label-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
              inStock
                ? 'bg-primary text-on-primary hover:bg-primary-container cursor-pointer'
                : 'bg-surface-container-highest text-on-surface-variant cursor-not-allowed'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {addedFeedback ? 'check' : 'shopping_bag'}
            </span>
            <span>
              {!inStock
                ? 'ناموجود'
                : atMaxStock
                ? 'حداکثر در سبد'
                : addedFeedback
                ? 'افزوده شد'
                : 'افزودن به سبد'}
            </span>
          </button>

          <a
            href={product.telegramUrl || settings.telegramSupportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-pure-white text-on-surface hover:bg-surface-container-high rounded-full py-2.5 px-3 font-label-lg text-label-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-luxury-gold text-[18px]">
              send
            </span>
            <span>{telegramCtaText}</span>
          </a>
        </div>
      </div>
    </article>
  );
}
