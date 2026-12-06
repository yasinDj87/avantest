import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../../components/ProductCard';
import { useRepository } from '../../context/RepositoryContext';
import { toPersianDigits } from '../../utils/persian';

interface CatalogPageProps {
  autofocusSearch?: boolean;
}

export function CatalogPage({ autofocusSearch = false }: CatalogPageProps) {
  const { pages, products, categories } = useRepository();
  const copy = pages.catalog;
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedCategory = searchParams.get('category') || copy.allCategoriesLabel;
  const searchQuery = searchParams.get('q') || '';

  const [priceRange, setPriceRange] = useState<'all' | 'under-1b' | '1b-2b' | 'over-2b'>('all');
  const [sortBy, setSortBy] = useState<'bestselling' | 'newest' | 'cheapest' | 'expensive'>('bestselling');
  const [onlyInStock, setOnlyInStock] = useState(false);

  useEffect(() => {
    if (autofocusSearch) {
      searchInputRef.current?.focus();
    }
  }, [autofocusSearch]);

  const setCategoryFilter = (cat: string) => {
    const next = new URLSearchParams(searchParams);
    if (!cat || cat === copy.allCategoriesLabel) {
      next.delete('category');
    } else {
      next.set('category', cat);
    }
    setSearchParams(next, { replace: true });
  };

  const setSearchQuery = (q: string) => {
    const next = new URLSearchParams(searchParams);
    if (!q.trim()) {
      next.delete('q');
    } else {
      next.set('q', q);
    }
    setSearchParams(next, { replace: true });
  };

  const chipCategories = useMemo(() => {
    const activeCats = categories
      .filter((c) => c.active)
      .sort((a, b) => a.order - b.order)
      .map((c) => c.name);
    return [copy.allCategoriesLabel, ...activeCats];
  }, [categories, copy.allCategoriesLabel]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products
      .filter((p) => p.status !== 'پیش‌نویس')
      .filter((p) => {
        const matchSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.brand ?? '').toLowerCase().includes(q) ||
          p.shortDesc.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.modelCode.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q);

        const matchCat =
          selectedCategory === copy.allCategoriesLabel ||
          selectedCategory === 'all' ||
          p.category === selectedCategory ||
          selectedCategory === 'اتوماتیک' ||
          selectedCategory === 'کلکسیونی' ||
          (selectedCategory === 'اسپرت لوکس' &&
            (p.category === 'غواصی' || p.category === 'کرونوگراف'));

        const matchStock = !onlyInStock || (p.stockCount > 0 && p.status === 'فعال');

        let matchPrice = true;
        if (priceRange === 'under-1b') matchPrice = p.price < 1_000_000_000;
        else if (priceRange === '1b-2b')
          matchPrice = p.price >= 1_000_000_000 && p.price <= 2_000_000_000;
        else if (priceRange === 'over-2b') matchPrice = p.price > 2_000_000_000;

        return matchSearch && matchCat && matchStock && matchPrice;
      });

    if (sortBy === 'bestselling') {
      return [...list].sort((a, b) => b.bestsellerScore - a.bestsellerScore);
    }
    if (sortBy === 'newest') {
      return [...list].sort((a, b) => b.id - a.id);
    }
    if (sortBy === 'cheapest') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    return [...list].sort((a, b) => b.price - a.price);
  }, [
    products,
    searchQuery,
    selectedCategory,
    copy.allCategoriesLabel,
    onlyInStock,
    priceRange,
    sortBy,
  ]);

  const handleResetFilters = () => {
    setSearchParams({}, { replace: true });
    setPriceRange('all');
    setSortBy('bestselling');
    setOnlyInStock(false);
  };

  return (
    <div className="flex flex-col w-full">
      {/* Header Banner */}
      <section className="w-full max-w-7xl mx-auto px-margin pt-space-xl pb-space-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-lg">
          <div className="max-w-2xl">
            <div className="flex items-center gap-space-sm mb-space-sm">
              <span className="w-2 h-2 rounded-full bg-luxury-gold" />
              <span className="font-label-md text-label-md text-on-surface-variant tracking-wide">
                {copy.badgeLabel}
              </span>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              {copy.heading}
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mt-space-sm">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-space-md bg-soft-surface rounded-xl px-space-lg py-space-md self-start md:self-auto">
            <div className="flex flex-col">
              <span className="font-label-md text-label-md text-on-surface-variant">
                {copy.countLabel}
              </span>
              <span className="font-headline-sm text-headline-sm text-on-surface tabular-nums">
                {toPersianDigits(filteredProducts.length)} {copy.countUnit}
              </span>
            </div>
            <div className="w-px h-8 bg-surface-dim" />
            <div className="flex flex-col">
              <span className="font-label-md text-label-md text-on-surface-variant">
                {copy.shippingLabel}
              </span>
              <span className="font-label-lg text-label-lg text-luxury-gold">
                {copy.shippingValue}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="w-full max-w-7xl mx-auto px-margin pb-space-lg">
        <div className="bg-soft-surface rounded-xl p-space-lg flex flex-col gap-space-lg shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md items-center">
            <div className="lg:col-span-5 relative">
              <span className="material-symbols-outlined absolute start-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                search
              </span>
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="w-full bg-pure-white text-on-surface placeholder:text-on-surface-variant font-body-md text-body-md rounded-xl ps-12 pe-4 py-3 focus:outline-none shadow-sm transition-shadow focus:shadow-md"
              />
            </div>

            <div className="lg:col-span-4 flex items-center gap-space-sm bg-pure-white rounded-xl px-4 py-2.5 shadow-sm">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px] shrink-0">
                payments
              </span>
              <span className="font-label-md text-label-md text-on-surface-variant shrink-0">
                {copy.priceFilterLabel}
              </span>
              <select
                value={priceRange}
                onChange={(e) =>
                  setPriceRange(e.target.value as typeof priceRange)
                }
                className="w-full bg-transparent font-label-lg text-label-lg text-on-surface focus:outline-none cursor-pointer"
              >
                {copy.priceOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3 flex items-center gap-space-sm bg-pure-white rounded-xl px-4 py-2.5 shadow-sm">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px] shrink-0">
                sort
              </span>
              <span className="font-label-md text-label-md text-on-surface-variant shrink-0">
                {copy.sortLabel}
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="w-full bg-transparent font-label-lg text-label-lg text-on-surface focus:outline-none cursor-pointer"
              >
                {copy.sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md">
            <div className="flex flex-wrap items-center gap-space-sm">
              {chipCategories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`rounded-full px-5 py-2 font-label-lg text-label-lg transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-pure-white text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <label className="flex items-center gap-space-sm cursor-pointer select-none bg-pure-white rounded-full px-4 py-2 shadow-sm self-start md:self-auto">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-surface-container-highest rounded-full peer peer-checked:bg-primary relative transition-colors after:content-[''] after:absolute after:top-0.5 after:start-0.5 after:bg-pure-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:-translate-x-4" />
              <span className="font-label-lg text-label-lg text-on-surface">
                {copy.inStockToggleLabel}
              </span>
            </label>
          </div>
        </div>
      </section>

      {/* Product Grid / Empty State */}
      <section className="w-full max-w-7xl mx-auto px-margin pb-space-xl">
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">
            {filteredProducts.map((p) => (
              <ProductCard key={p.id} product={p} variant="catalog" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-space-xl text-center bg-soft-surface rounded-xl">
            <span className="material-symbols-outlined text-on-surface-variant text-[48px] mb-space-sm">
              watch_off
            </span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-space-xs">
              {copy.emptyTitle}
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant mb-space-md">
              {copy.emptySubtitle}
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="bg-primary text-on-primary rounded-full px-6 py-2.5 font-label-lg text-label-lg hover:bg-primary-container transition-colors cursor-pointer"
            >
              {copy.resetFiltersText}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
