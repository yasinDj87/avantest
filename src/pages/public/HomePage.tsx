import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../../components/ProductCard';
import { WatchImage } from '../../components/WatchImage';
import { BOUTIQUE_DISCLAIMER } from '../../content';
import { ASSETS } from '../../content/assets';
import { useRepository } from '../../context/RepositoryContext';

export function HomePage() {
  const { pages, products, categories, siteContent, settings, showToast } =
    useRepository();
  const copy = pages.home;

  const [openFaqId, setOpenFaqId] = useState<string | null>(
    siteContent.faqs[0]?.id ?? null
  );
  const [contactName, setContactName] = useState('');
  const [contactHandle, setContactHandle] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const activeProducts = products.filter((p) => p.status !== 'پیش‌نویس');
  const featuredList = activeProducts
    .filter((p) => siteContent.featuredProductIds.includes(p.id))
    .slice(0, 3);
  const featuredCards =
    featuredList.length >= 3 ? featuredList : activeProducts.slice(0, 3);

  const extraProducts = activeProducts.filter(
    (p) => !featuredCards.some((f) => f.id === p.id)
  );

  const homeCategories = categories
    .filter((c) => c.active)
    .sort((a, b) => a.order - b.order)
    .slice(0, 6);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
    setContactName('');
    setContactHandle('');
    setContactMsg('');
    showToast(copy.contactFeedbackText);
  };

  return (
    <div className="flex flex-col w-full">
      {/* 1. Hero Section */}
      <section className="relative w-full min-h-[88vh] lg:h-screen -mt-16 flex items-center justify-center overflow-hidden bg-surface">
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-center opacity-40 scale-105 transition-transform duration-1000"
          style={{ backgroundImage: `url('${siteContent.heroImage}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-surface/60 via-surface/30 to-surface" />
        <div className="relative z-10 max-w-4xl mx-auto px-margin pt-16 text-center flex flex-col items-center gap-space-md">
          <span className="font-label-md text-label-md text-luxury-gold tracking-widest uppercase">
            {siteContent.heroEyebrow}
          </span>
          <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
            {siteContent.heroTitle}
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
            {siteContent.heroSubtitle}
          </p>
          <div className="mt-space-sm flex flex-wrap items-center justify-center gap-space-md">
            <Link
              to={siteContent.heroCtaTarget || '/catalog'}
              className="inline-flex items-center gap-space-sm bg-primary text-on-primary hover:bg-primary-container rounded-full px-space-lg py-space-md font-label-lg text-label-lg transition-all duration-300 shadow-md hover:shadow-xl cursor-pointer"
            >
              <span>{siteContent.heroCtaText}</span>
              <span className="material-symbols-outlined text-luxury-gold text-[20px]">
                arrow_back
              </span>
            </Link>
            <Link
              to="/profile"
              className="inline-flex items-center gap-space-xs bg-pure-white/85 backdrop-blur-md text-on-surface hover:bg-pure-white rounded-full px-space-lg py-space-md font-label-lg text-label-lg transition-all shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px] text-luxury-gold">
                person
              </span>
              <span>پروفایل کلکسیونرها</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Categories Section */}
      <section className="w-full py-space-xl bg-surface">
        <div className="max-w-7xl mx-auto px-margin">
          <div className="flex items-end justify-between mb-space-lg">
            <div>
              <span className="font-label-md text-label-md text-on-surface-variant">
                {copy.categoriesEyebrow}
              </span>
              <h2 className="font-headline-md text-headline-md text-on-surface mt-space-xs">
                {copy.categoriesHeading}
              </h2>
            </div>
            <Link
              to="/catalog"
              className="font-label-lg text-label-lg text-on-surface hover:text-luxury-gold transition-colors inline-flex items-center gap-space-xs cursor-pointer"
            >
              <span>{copy.viewAllText}</span>
              <span className="material-symbols-outlined text-[18px]">
                chevron_left
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-gutter">
            {homeCategories.map((cat) => (
              <Link
                key={cat.id}
                to={`/catalog?category=${encodeURIComponent(cat.name)}`}
                className="group bg-soft-surface hover:bg-surface-container-low rounded-xl p-space-md flex flex-col items-center justify-center text-center gap-space-sm transition-all duration-300 hover:shadow-md cursor-pointer"
              >
                <div className="w-20 h-20 rounded-xl bg-pure-white overflow-hidden flex items-center justify-center shadow-sm p-1.5 group-hover:scale-105 transition-transform">
                  {cat.image ? (
                    <WatchImage
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-contain rounded-lg"
                    />
                  ) : (
                    <span
                      className={`material-symbols-outlined text-[24px] ${
                        cat.icon === 'diamond' ? 'text-luxury-gold' : 'text-on-surface'
                      }`}
                    >
                      {cat.icon || 'watch'}
                    </span>
                  )}
                </div>
                <span className="font-title-lg text-title-lg text-on-surface">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. First Promotional Campaign */}
      <section className="w-full py-space-xl bg-soft-surface">
        <div className="max-w-7xl mx-auto px-margin">
          <div className="relative rounded-xl overflow-hidden bg-pure-white shadow-sm grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 p-space-xl flex flex-col items-start gap-space-md">
              <span className="font-label-md text-label-md text-luxury-gold">
                {siteContent.campaign1Eyebrow}
              </span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface">
                {siteContent.campaign1Title}
              </h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant">
                {siteContent.campaign1Desc}
              </p>
              <Link
                to={`/product/${siteContent.campaign1ProductId || 1}`}
                className="mt-space-sm inline-flex items-center gap-space-sm bg-primary text-on-primary hover:bg-primary-container rounded-full px-space-lg py-space-sm font-label-lg text-label-lg transition-colors cursor-pointer"
              >
                <span>{siteContent.campaign1CtaText}</span>
                <span className="material-symbols-outlined text-[18px]">
                  arrow_back
                </span>
              </Link>
            </div>
            <div className="lg:col-span-6 h-80 lg:h-[440px] w-full overflow-hidden bg-pure-white flex items-center justify-center p-4">
              <WatchImage
                src={siteContent.campaign1Image}
                alt={siteContent.campaign1Title}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Products */}
      {settings.showFeaturedSection && (
        <section className="w-full py-space-xl bg-surface" id="featured-products">
          <div className="max-w-7xl mx-auto px-margin">
            <div className="flex items-end justify-between mb-space-lg">
              <div>
                <span className="font-label-md text-label-md text-luxury-gold">
                  {copy.featuredEyebrow}
                </span>
                <h2 className="font-headline-md text-headline-md text-on-surface mt-space-xs">
                  {copy.featuredHeading}
                </h2>
              </div>
              <Link
                to="/catalog"
                className="font-label-lg text-label-lg text-on-surface hover:text-luxury-gold transition-colors inline-flex items-center gap-space-xs cursor-pointer"
              >
                <span>{copy.viewAllText}</span>
                <span className="material-symbols-outlined text-[18px]">
                  chevron_left
                </span>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
              {featuredCards.map((product) => (
                <ProductCard key={product.id} product={product} variant="home" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Second Promotional Campaign */}
      <section className="w-full py-space-xl bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-margin">
          <div className="relative rounded-xl overflow-hidden bg-pure-white shadow-sm grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 h-80 lg:h-[420px] w-full overflow-hidden bg-pure-white flex items-center justify-center p-4 order-2 lg:order-1">
              <WatchImage
                src={siteContent.campaign2Image}
                alt={siteContent.campaign2Title}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="lg:col-span-6 p-space-xl flex flex-col items-start gap-space-md order-1 lg:order-2">
              <span className="font-label-md text-label-md text-luxury-gold">
                {siteContent.campaign2Eyebrow}
              </span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface">
                {siteContent.campaign2Title}
              </h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant">
                {siteContent.campaign2Desc}
              </p>
              <Link
                to={`/product/${siteContent.campaign2ProductId || 2}`}
                className="mt-space-sm inline-flex items-center gap-space-sm bg-primary text-on-primary hover:bg-primary-container rounded-full px-space-lg py-space-sm font-label-lg text-label-lg transition-colors cursor-pointer"
              >
                <span>{siteContent.campaign2CtaText}</span>
                <span className="material-symbols-outlined text-luxury-gold text-[18px]">
                  arrow_back
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Horology Craftsmanship / Additional Collection */}
      <section className="w-full py-space-xl bg-surface">
        <div className="max-w-7xl mx-auto px-margin">
          <div className="flex items-end justify-between mb-space-lg">
            <div>
              <span className="font-label-md text-label-md text-on-surface-variant">
                {copy.popularEyebrow}
              </span>
              <h2 className="font-headline-md text-headline-md text-on-surface mt-space-xs">
                {copy.popularHeading}
              </h2>
            </div>
            <Link
              to="/catalog"
              className="font-label-lg text-label-lg text-on-surface hover:text-luxury-gold transition-colors inline-flex items-center gap-space-xs cursor-pointer"
            >
              <span>{copy.viewAllText}</span>
              <span className="material-symbols-outlined text-[18px]">
                chevron_left
              </span>
            </Link>
          </div>

          {extraProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
              {extraProducts.slice(0, 3).map((product) => (
                <ProductCard key={product.id} product={product} variant="home" />
              ))}
            </div>
          ) : (
            <div className="rounded-xl overflow-hidden bg-primary text-on-primary grid grid-cols-1 lg:grid-cols-12 items-center shadow-lg">
              <div className="lg:col-span-6 p-space-xl flex flex-col gap-space-md">
                <span className="font-label-md text-label-md text-luxury-gold tracking-wider">
                  کرونوگراف مسابقه‌ای • REF. 126500LN
                </span>
                <h3 className="font-headline-md text-headline-md text-on-primary">
                  Rolex Cosmograph Daytona &amp; مهندسی کالیبر ۴۱۳۱
                </h3>
                <p className="font-body-lg text-body-lg text-on-primary/80 leading-relaxed">
                  در کنار سابمارینر دیت و دیت‌جاست ۴۱، مدل کلکسیونی دیتونا پاندا با کالیبر ۴۱۳۱ و چرخ ستونی دقیقاً با آزمون تایموگراف، تست فشار آب‌بندی و تطبیق شماره سریال در بوتیک آوان عرضه می‌شود.
                </p>
                <div className="grid grid-cols-3 gap-space-sm pt-2">
                  <div className="bg-on-primary/10 rounded-xl p-3">
                    <span className="font-label-sm text-luxury-gold block">Calibre 3235</span>
                    <span className="font-label-md text-on-primary mt-0.5 block">۷۰ ساعت ذخیره</span>
                  </div>
                  <div className="bg-on-primary/10 rounded-xl p-3">
                    <span className="font-label-sm text-luxury-gold block">Calibre 4131</span>
                    <span className="font-label-md text-on-primary mt-0.5 block">کرونوگراف ۷۲ ساعت</span>
                  </div>
                  <div className="bg-on-primary/10 rounded-xl p-3">
                    <span className="font-label-sm text-luxury-gold block">دقت -۲/+۲</span>
                    <span className="font-label-md text-on-primary mt-0.5 block">ثانیه در روز</span>
                  </div>
                </div>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Link
                    to="/product/3"
                    className="inline-flex items-center gap-2 bg-luxury-gold text-on-primary rounded-full px-6 py-2.5 font-label-lg text-label-lg hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <span>مشاهده Rolex Cosmograph Daytona</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-6 h-80 lg:h-[420px] w-full bg-pure-white flex items-center justify-center p-6">
                <WatchImage
                  src={ASSETS.rolexDaytona}
                  alt="Rolex Cosmograph Daytona (Ref. 126500LN)"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          )}

          <p className="mt-space-md text-center font-label-md text-on-surface-variant">
            {BOUTIQUE_DISCLAIMER}
          </p>
        </div>
      </section>

      {/* 7. Store Benefits */}
      <section className="w-full py-space-xl bg-soft-surface">
        <div className="max-w-7xl mx-auto px-margin">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
            {copy.benefits.map((b) => (
              <div
                key={b.id}
                className="bg-pure-white rounded-xl p-space-lg flex flex-col items-start gap-space-sm shadow-sm"
              >
                <span className="material-symbols-outlined text-luxury-gold text-[32px]">
                  {b.icon}
                </span>
                <h3 className="font-title-lg text-title-lg text-on-surface">
                  {b.title}
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {b.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. About Us */}
      <section className="w-full py-space-xl bg-surface">
        <div className="max-w-4xl mx-auto px-margin text-center flex flex-col items-center gap-space-md">
          <span className="font-label-md text-label-md text-luxury-gold">
            {copy.aboutEyebrow}
          </span>
          <h2 className="font-headline-md text-headline-md text-on-surface">
            {siteContent.aboutTitle}
          </h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
            {siteContent.aboutBody}
          </p>
        </div>
      </section>

      {/* 9. Contact Us */}
      <section className="w-full py-space-xl bg-soft-surface">
        <div className="max-w-7xl mx-auto px-margin grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
          <div className="lg:col-span-5 flex flex-col items-start gap-space-md">
            <span className="font-label-md text-label-md text-luxury-gold">
              {copy.contactEyebrow}
            </span>
            <h2 className="font-headline-md text-headline-md text-on-surface">
              {copy.contactHeading}
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              {copy.contactDescription}
            </p>
            <div className="flex flex-col gap-1.5 text-label-md text-on-surface-variant">
              <span>تلفن بوتیک: {siteContent.contactPhone}</span>
              <span>نشانی: {siteContent.contactAddress}</span>
            </div>
            <a
              href={settings.telegramSupportUrl || siteContent.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-space-sm inline-flex items-center gap-space-sm bg-primary text-on-primary hover:bg-primary-container rounded-full px-space-lg py-space-md font-label-lg text-label-lg transition-colors"
            >
              <span className="material-symbols-outlined text-luxury-gold text-[20px]">
                send
              </span>
              <span>{copy.contactTelegramCta}</span>
            </a>
          </div>

          <div className="lg:col-span-7 bg-pure-white rounded-xl p-space-xl shadow-sm">
            <form
              className="flex flex-col gap-space-md"
              onSubmit={handleContactSubmit}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                <div className="flex flex-col gap-space-xs">
                  <label className="font-label-lg text-label-lg text-on-surface">
                    {copy.contactNameLabel}
                  </label>
                  <input
                    className="bg-soft-surface rounded-xl px-space-md py-space-sm font-body-md text-body-md text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder={copy.contactNamePlaceholder}
                    required
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-space-xs">
                  <label className="font-label-lg text-label-lg text-on-surface">
                    {copy.contactHandleLabel}
                  </label>
                  <input
                    className="bg-soft-surface rounded-xl px-space-md py-space-sm font-body-md text-body-md text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder={copy.contactHandlePlaceholder}
                    required
                    type="text"
                    value={contactHandle}
                    onChange={(e) => setContactHandle(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-lg text-label-lg text-on-surface">
                  {copy.contactMessageLabel}
                </label>
                <textarea
                  className="bg-soft-surface rounded-xl px-space-md py-space-sm font-body-md text-body-md text-on-surface focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                  placeholder={copy.contactMessagePlaceholder}
                  required
                  rows={4}
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                />
              </div>
              <button
                className="self-start bg-primary text-on-primary hover:bg-primary-container rounded-full px-space-lg py-space-sm font-label-lg text-label-lg transition-colors cursor-pointer"
                type="submit"
              >
                {copy.contactSubmitText}
              </button>
              {contactSubmitted && (
                <p className="font-label-md text-label-md text-luxury-gold">
                  {copy.contactFeedbackText}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* 10. FAQ Section */}
      <section className="w-full py-space-xl bg-surface">
        <div className="max-w-4xl mx-auto px-margin">
          <div className="text-center mb-space-lg">
            <span className="font-label-md text-label-md text-luxury-gold">
              {copy.faqEyebrow}
            </span>
            <h2 className="font-headline-md text-headline-md text-on-surface mt-space-xs">
              {copy.faqHeading}
            </h2>
          </div>
          <div className="flex flex-col gap-space-md">
            {siteContent.faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="bg-soft-surface rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full px-space-lg py-space-md flex items-center justify-between text-start font-title-lg text-title-lg text-on-surface cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <span
                      className={`material-symbols-outlined transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    >
                      expand_more
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-space-lg pb-space-md font-body-md text-body-md text-on-surface-variant">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
