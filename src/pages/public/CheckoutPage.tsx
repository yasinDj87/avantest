import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { WatchImage } from '../../components/WatchImage';
import { Order } from '../../content/types';
import { useRepository } from '../../context/RepositoryContext';
import { formatPrice, toPersianDigits } from '../../utils/persian';

export function CheckoutPage() {
  const {
    pages,
    cart,
    products,
    cartSubtotal,
    cartCount,
    settings,
    userAuth,
    validateCoupon,
    placeOrder,
    showToast,
  } = useRepository();

  const copy = pages.checkout;

  const [fullName, setFullName] = useState(
    userAuth.isAuthenticated ? userAuth.profile.name : 'آرش کریمی'
  );
  const [phone, setPhone] = useState(
    userAuth.isAuthenticated ? userAuth.profile.phone : '۰۹۱۲۳۴۵۶۷۸۹'
  );
  const [email, setEmail] = useState(
    userAuth.isAuthenticated ? userAuth.profile.email : 'arash.karimi@gmail.com'
  );
  const [province, setProvince] = useState(copy.provinces[0] || 'تهران');
  const [city, setCity] = useState(
    userAuth.isAuthenticated ? userAuth.profile.city : 'تهران'
  );
  const [address, setAddress] = useState(
    userAuth.isAuthenticated && userAuth.profile.addresses[0]
      ? userAuth.profile.addresses[0]
      : 'تهران، الهیه، خیابان فرشته، پلاک ۴۲، واحد ۶'
  );
  const [postalCode, setPostalCode] = useState('1964934511');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (userAuth.isAuthenticated) {
      setFullName(userAuth.profile.name);
      setPhone(userAuth.profile.phone);
      setEmail(userAuth.profile.email);
      setCity(userAuth.profile.city);
      if (userAuth.profile.addresses[0]) {
        setAddress(userAuth.profile.addresses[0]);
      }
    }
  }, [userAuth.isAuthenticated, userAuth.profile]);

  const [shippingMethod, setShippingMethod] = useState<'vip' | 'express'>('vip');
  const [paymentMethod, setPaymentMethod] = useState<'shaparak' | 'cod'>('shaparak');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponMessage, setCouponMessage] = useState<{
    text: string;
    ok: boolean;
  } | null>(null);

  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const cartEntries = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { item, product } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const shippingCost =
    shippingMethod === 'express' && cartSubtotal < settings.freeShippingThreshold
      ? settings.expressShippingCost
      : 0;

  const finalTotal = Math.max(0, cartSubtotal + shippingCost - discountAmount);

  const handleApplyCoupon = () => {
    const res = validateCoupon(couponInput, cartSubtotal);
    setCouponMessage({ text: res.message, ok: res.valid });
    if (res.valid && res.coupon) {
      setDiscountAmount(res.discountAmount);
      setAppliedCouponCode(res.coupon.code);
    } else {
      setDiscountAmount(0);
      setAppliedCouponCode('');
    }
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartEntries.length === 0) {
      showToast('سبد خرید شما خالی است', 'error');
      return;
    }
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      showToast('لطفاً نام، شماره تماس و نشانی را کامل وارد نمایید', 'error');
      return;
    }
    const order = placeOrder({
      fullName: fullName.trim(),
      phone: phone.trim(),
      city: `${province}، ${city}`.trim(),
      address: address.trim(),
      postalCode: postalCode.trim(),
      note: note.trim(),
      shippingMethod,
      paymentMethod,
      couponCode: appliedCouponCode || undefined,
    });
    setCompletedOrder(order);
  };

  return (
    <div className="flex flex-col w-full">
      <div className="max-w-7xl mx-auto w-full px-margin py-space-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-xl">
          <div>
            <div className="flex items-center gap-space-sm mb-space-xs">
              <span className="font-label-sm text-label-sm text-luxury-gold tracking-widest uppercase">
                {copy.brandEyebrow}
              </span>
              <span className="text-on-surface-variant/40">/</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                {copy.stepText}
              </span>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              {copy.heading}
            </h1>
          </div>

          <div className="flex items-center gap-space-md bg-surface-container-low px-space-lg py-space-sm rounded-full self-start md:self-auto">
            <div className="flex items-center gap-space-xs">
              <span className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center font-label-sm text-label-sm">
                ۱
              </span>
              <span className="font-label-md text-label-md text-on-surface">
                {copy.steps[0]}
              </span>
            </div>
            <span className="text-on-surface-variant/40">•</span>
            <div className="flex items-center gap-space-xs">
              <span className="w-6 h-6 rounded-full bg-luxury-gold text-on-primary flex items-center justify-center font-label-sm text-label-sm">
                ۲
              </span>
              <span className="font-label-md text-label-md text-on-surface font-bold">
                {copy.steps[1]}
              </span>
            </div>
            <span className="text-on-surface-variant/40">•</span>
            <div className="flex items-center gap-space-xs opacity-50">
              <span className="w-6 h-6 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center font-label-sm text-label-sm">
                ۳
              </span>
              <span className="font-label-md text-label-md text-on-surface-variant">
                {copy.steps[2]}
              </span>
            </div>
          </div>
        </div>

        {cartEntries.length === 0 && !completedOrder ? (
          <div className="bg-surface-container-low rounded-xl p-space-xl text-center flex flex-col items-center gap-space-md">
            <span className="material-symbols-outlined text-[40px] text-on-surface-variant">
              shopping_bag
            </span>
            <h2 className="font-headline-sm text-headline-sm text-on-surface">
              {copy.emptyHeading}
            </h2>
            <Link
              to="/catalog"
              className="bg-primary text-on-primary rounded-full px-6 py-3 font-label-lg text-label-lg cursor-pointer"
            >
              {copy.emptyCtaText}
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmitOrder}
            className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start"
          >
            {/* Start Forms */}
            <div className="lg:col-span-7 flex flex-col gap-space-xl">
              {/* Customer Address */}
              <section className="bg-surface-container-lowest rounded-xl p-space-lg md:p-space-xl shadow-sm">
                <div className="flex items-center justify-between mb-space-lg">
                  <div className="flex items-center gap-space-md">
                    <span className="w-10 h-10 rounded-full bg-soft-surface flex items-center justify-center text-on-surface">
                      <span className="material-symbols-outlined text-[20px]">
                        person_pin_circle
                      </span>
                    </span>
                    <div>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface">
                        {copy.customerSectionTitle}
                      </h2>
                      <p className="font-body-md text-body-md text-on-surface-variant">
                        {copy.customerSectionSubtitle}
                      </p>
                    </div>
                  </div>
                  <span className="font-label-sm text-label-sm text-on-surface-variant hidden sm:inline">
                    {copy.customerSectionIndex}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                  <div className="flex flex-col gap-space-xs md:col-span-2">
                    <label className="font-label-lg text-label-lg text-on-surface">
                      {copy.fullNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={copy.fullNamePlaceholder}
                      className="w-full bg-soft-surface text-on-surface rounded-xl px-space-md py-3 font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:shadow-md transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-space-xs">
                    <label className="font-label-lg text-label-lg text-on-surface">
                      {copy.phoneLabel}
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={copy.phonePlaceholder}
                      className="w-full bg-soft-surface text-on-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-start focus:outline-none focus:bg-surface-container-lowest focus:shadow-md transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-space-xs">
                    <label className="font-label-lg text-label-lg text-on-surface">
                      {copy.emailLabel}
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={copy.emailPlaceholder}
                      className="w-full bg-soft-surface text-on-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-start focus:outline-none focus:bg-surface-container-lowest focus:shadow-md transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-space-xs">
                    <label className="font-label-lg text-label-lg text-on-surface">
                      {copy.provinceLabel}
                    </label>
                    <div className="relative">
                      <select
                        value={province}
                        onChange={(e) => setProvince(e.target.value)}
                        className="w-full appearance-none bg-soft-surface text-on-surface rounded-xl px-space-md py-3 font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:shadow-md transition-all cursor-pointer"
                      >
                        {copy.provinces.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                      <span className="material-symbols-outlined absolute end-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">
                        expand_more
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-space-xs">
                    <label className="font-label-lg text-label-lg text-on-surface">
                      {copy.cityLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-soft-surface text-on-surface rounded-xl px-space-md py-3 font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:shadow-md transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-space-xs md:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="font-label-lg text-label-lg text-on-surface">
                        {copy.addressLabel}
                      </label>
                      {userAuth.isAuthenticated && userAuth.profile.addresses.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-label-sm text-on-surface-variant">
                            نشانی‌های ذخیره‌شده:
                          </span>
                          {userAuth.profile.addresses.map((savedAddr, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setAddress(savedAddr)}
                              className={`px-2.5 py-1 rounded-full font-label-sm transition-colors cursor-pointer ${
                                address === savedAddr
                                  ? 'bg-primary text-on-primary'
                                  : 'bg-soft-surface text-on-surface hover:bg-surface-container-high'
                              }`}
                            >
                              نشانی {toPersianDigits(idx + 1)}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <textarea
                      rows={3}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={copy.addressPlaceholder}
                      className="w-full bg-soft-surface text-on-surface rounded-xl px-space-md py-3 font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:shadow-md transition-all resize-none"
                    />
                  </div>
                  <div className="flex flex-col gap-space-xs">
                    <label className="font-label-lg text-label-lg text-on-surface">
                      {copy.postalCodeLabel}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      maxLength={10}
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full bg-soft-surface text-on-surface rounded-xl px-space-md py-3 font-body-md text-body-md text-start focus:outline-none focus:bg-surface-container-lowest focus:shadow-md transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-space-xs">
                    <label className="font-label-lg text-label-lg text-on-surface">
                      {copy.noteLabel}
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder={copy.notePlaceholder}
                      className="w-full bg-soft-surface text-on-surface rounded-xl px-space-md py-3 font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:shadow-md transition-all"
                    />
                  </div>
                </div>
              </section>

              {/* Shipping */}
              <section className="bg-surface-container-lowest rounded-xl p-space-lg md:p-space-xl shadow-sm">
                <div className="flex items-center justify-between mb-space-lg">
                  <div className="flex items-center gap-space-md">
                    <span className="w-10 h-10 rounded-full bg-soft-surface flex items-center justify-center text-on-surface">
                      <span className="material-symbols-outlined text-[20px]">
                        local_shipping
                      </span>
                    </span>
                    <div>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface">
                        {copy.shippingSectionTitle}
                      </h2>
                      <p className="font-body-md text-body-md text-on-surface-variant">
                        {copy.shippingSectionSubtitle}
                      </p>
                    </div>
                  </div>
                  <span className="font-label-sm text-label-sm text-on-surface-variant hidden sm:inline">
                    {copy.shippingSectionIndex}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                  <label
                    className={`relative flex items-start gap-space-md p-space-md rounded-xl bg-soft-surface cursor-pointer transition-all hover:shadow-md ${
                      shippingMethod === 'vip' ? 'ring-2 ring-primary' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="shipping"
                      checked={shippingMethod === 'vip'}
                      onChange={() => setShippingMethod('vip')}
                      className="sr-only"
                    />
                    <span
                      className={`w-5 h-5 mt-1 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        shippingMethod === 'vip'
                          ? 'bg-primary'
                          : 'bg-surface-container-lowest border border-outline-variant'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-on-primary" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-space-xs">
                        <span className="font-title-lg text-title-lg text-on-surface">
                          {copy.standardShippingTitle}
                        </span>
                        <span className="font-label-lg text-label-lg text-luxury-gold">
                          {copy.freeLabel}
                        </span>
                      </div>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
                        {settings.standardShippingEta}
                      </p>
                    </div>
                  </label>

                  <label
                    className={`relative flex items-start gap-space-md p-space-md rounded-xl bg-soft-surface cursor-pointer transition-all hover:shadow-md ${
                      shippingMethod === 'express' ? 'ring-2 ring-primary' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="shipping"
                      checked={shippingMethod === 'express'}
                      onChange={() => setShippingMethod('express')}
                      className="sr-only"
                    />
                    <span
                      className={`w-5 h-5 mt-1 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        shippingMethod === 'express'
                          ? 'bg-primary'
                          : 'bg-surface-container-lowest border border-outline-variant'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-on-primary" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-space-xs">
                        <span className="font-title-lg text-title-lg text-on-surface">
                          {copy.expressShippingTitle}
                        </span>
                        <span className="font-label-lg text-label-lg text-luxury-gold">
                          {cartSubtotal >= settings.freeShippingThreshold
                            ? copy.freeVipLabel
                            : formatPrice(settings.expressShippingCost)}
                        </span>
                      </div>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
                        {settings.expressShippingEta}
                      </p>
                    </div>
                  </label>
                </div>
              </section>

              {/* Payment */}
              <section className="bg-surface-container-lowest rounded-xl p-space-lg md:p-space-xl shadow-sm">
                <div className="flex items-center justify-between mb-space-lg">
                  <div className="flex items-center gap-space-md">
                    <span className="w-10 h-10 rounded-full bg-soft-surface flex items-center justify-center text-on-surface">
                      <span className="material-symbols-outlined text-[20px]">
                        payments
                      </span>
                    </span>
                    <div>
                      <h2 className="font-headline-sm text-headline-sm text-on-surface">
                        {copy.paymentSectionTitle}
                      </h2>
                      <p className="font-body-md text-body-md text-on-surface-variant">
                        {copy.paymentSectionSubtitle}
                      </p>
                    </div>
                  </div>
                  <span className="font-label-sm text-label-sm text-on-surface-variant hidden sm:inline">
                    {copy.paymentSectionIndex}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                  <label
                    className={`relative flex items-start gap-space-md p-space-md rounded-xl bg-soft-surface cursor-pointer transition-all hover:shadow-md ${
                      paymentMethod === 'shaparak' ? 'ring-2 ring-primary' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'shaparak'}
                      onChange={() => setPaymentMethod('shaparak')}
                      className="sr-only"
                    />
                    <span
                      className={`w-5 h-5 mt-1 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        paymentMethod === 'shaparak'
                          ? 'bg-primary'
                          : 'bg-surface-container-lowest border border-outline-variant'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-on-primary" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-space-xs">
                        <span className="font-title-lg text-title-lg text-on-surface">
                          {copy.shaparakTitle}
                        </span>
                        <span className="material-symbols-outlined text-[18px] text-luxury-gold">
                          credit_card
                        </span>
                      </div>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
                        {copy.shaparakSubtitle}
                      </p>
                    </div>
                  </label>

                  <label
                    className={`relative flex items-start gap-space-md p-space-md rounded-xl bg-soft-surface cursor-pointer transition-all hover:shadow-md ${
                      paymentMethod === 'cod' ? 'ring-2 ring-primary' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="sr-only"
                    />
                    <span
                      className={`w-5 h-5 mt-1 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        paymentMethod === 'cod'
                          ? 'bg-primary'
                          : 'bg-surface-container-lowest border border-outline-variant'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-on-primary" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-space-xs">
                        <span className="font-title-lg text-title-lg text-on-surface">
                          {copy.codTitle}
                        </span>
                        <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
                          point_of_sale
                        </span>
                      </div>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
                        {copy.codSubtitle}
                      </p>
                    </div>
                  </label>
                </div>
              </section>
            </div>

            {/* Sticky Order Summary */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-space-lg">
              <div className="bg-soft-surface rounded-xl p-space-lg md:p-space-xl shadow-sm">
                <div className="flex items-center justify-between mb-space-lg">
                  <h2 className="font-headline-sm text-headline-sm text-on-surface">
                    {copy.summaryTitle}
                  </h2>
                  <span className="font-label-md text-label-md text-on-surface-variant bg-surface-container-lowest px-space-md py-space-xs rounded-full tabular-nums">
                    {toPersianDigits(cartCount)} {copy.itemsCountSuffix}
                  </span>
                </div>

                <div className="flex flex-col gap-space-md mb-space-lg max-h-80 overflow-y-auto no-scrollbar">
                  {cartEntries.map(({ item, product }) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-space-md bg-surface-container-lowest p-space-md rounded-xl"
                    >
                      <div className="w-20 h-20 rounded-lg bg-soft-surface overflow-hidden shrink-0 p-1">
                        <WatchImage
                          src={product.image}
                          alt={product.imageAlt || product.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-title-lg text-title-lg text-on-surface truncate">
                          {product.name}
                        </h3>
                        <p className="font-label-md text-label-md text-on-surface-variant mt-space-xs truncate">
                          {product.category} • {product.modelCode}
                        </p>
                        <div className="flex items-center justify-between mt-space-sm">
                          <span className="font-label-md text-label-md text-on-surface-variant tabular-nums">
                            {copy.quantityPrefix} {toPersianDigits(item.quantity)}
                          </span>
                          <span className="font-label-lg text-label-lg text-on-surface tabular-nums">
                            {formatPrice(product.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Coupon */}
                <div className="mb-space-lg">
                  <label
                    className="font-label-lg text-label-lg text-on-surface block mb-space-xs"
                    htmlFor="coupon-input"
                  >
                    {copy.couponLabel}
                  </label>
                  <div className="flex items-center gap-space-sm">
                    <input
                      id="coupon-input"
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder={copy.couponPlaceholder}
                      className="flex-1 bg-surface-container-lowest text-on-surface rounded-xl px-space-md py-3 font-body-md text-body-md focus:outline-none focus:shadow-md transition-all"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="bg-primary text-on-primary hover:bg-primary-container rounded-full px-space-lg py-3 font-label-lg text-label-lg transition-colors shrink-0 cursor-pointer"
                    >
                      {copy.couponApplyText}
                    </button>
                  </div>
                  {couponMessage && (
                    <p
                      className={`font-label-md text-label-md mt-space-xs ${
                        couponMessage.ok ? 'text-luxury-gold' : 'text-error'
                      }`}
                    >
                      {couponMessage.text}
                    </p>
                  )}
                </div>

                {/* Totals */}
                <div className="flex flex-col gap-space-sm bg-surface-container-lowest p-space-md rounded-xl mb-space-lg">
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
                      {copy.shippingCostLabel}
                    </span>
                    <span className="font-label-lg text-label-lg text-luxury-gold tabular-nums">
                      {shippingCost === 0
                        ? copy.freeLabel
                        : formatPrice(shippingCost)}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="font-body-md text-body-md text-on-surface-variant">
                        {copy.discountLabel} ({appliedCouponCode})
                      </span>
                      <span className="font-label-lg text-label-lg text-error tabular-nums">
                        {formatPrice(discountAmount, false)}- تومان
                      </span>
                    </div>
                  )}
                  <div className="h-px bg-surface-container-high my-space-xs" />
                  <div className="flex items-center justify-between">
                    <span className="font-title-lg text-title-lg text-on-surface">
                      {copy.finalPayableLabel}
                    </span>
                    <span className="font-headline-sm text-headline-sm text-on-surface tabular-nums">
                      {formatPrice(finalTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-primary text-on-primary hover:bg-primary-container rounded-full py-4 px-space-lg font-title-lg text-title-lg flex items-center justify-center gap-space-sm shadow-md hover:shadow-xl transition-all cursor-pointer"
                >
                  <span>{copy.submitOrderText}</span>
                  <span className="material-symbols-outlined text-[20px]">
                    arrow_back
                  </span>
                </button>

                <div className="flex items-center justify-center gap-space-md mt-space-md text-on-surface-variant">
                  <div className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-[16px] text-luxury-gold">
                      verified_user
                    </span>
                    <span className="font-label-sm text-label-sm">
                      {copy.authenticityBadge}
                    </span>
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-[16px] text-luxury-gold">
                      lock
                    </span>
                    <span className="font-label-sm text-label-sm">
                      {copy.encryptionBadge}
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </form>
        )}
      </div>

      {/* Order Confirmation Modal */}
      {completedOrder && (
        <div className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-space-md">
          <div className="bg-surface-container-lowest rounded-xl p-space-xl max-w-md w-full shadow-xl text-center">
            <div className="w-16 h-16 rounded-full bg-luxury-gold/15 text-luxury-gold flex items-center justify-center mx-auto mb-space-md">
              <span
                className="material-symbols-outlined text-[32px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
            </div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-space-xs">
              {copy.modalTitle}
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant mb-space-lg">
              {copy.modalTrackingPrefix}{' '}
              <span
                className="font-label-lg text-label-lg text-on-surface font-bold"
                dir="ltr"
              >
                {completedOrder.id}
              </span>
              <br />
              {copy.modalBody}
            </p>
            <div className="flex flex-col gap-space-sm">
              <Link
                to="/profile"
                className="w-full bg-primary text-on-primary hover:bg-primary-container rounded-full py-3 font-label-lg text-label-lg transition-colors cursor-pointer"
              >
                {copy.modalViewCatalogText}
              </Link>
              <Link
                to="/catalog"
                className="w-full bg-soft-surface text-on-surface hover:bg-surface-container-high rounded-full py-3 font-label-lg text-label-lg transition-colors cursor-pointer"
              >
                ادامه مشاهده کلکسیون
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
