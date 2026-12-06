import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { WatchImage } from '../../components/WatchImage';
import { ASSETS } from '../../content';
import { Order } from '../../content/types';
import { useRepository } from '../../context/RepositoryContext';
import { formatPrice, toPersianDigits } from '../../utils/persian';

type ProfileTab = 'info' | 'orders' | 'addresses' | 'wishlist';

function getOrderStatusBadge(status: Order['orderStatus']) {
  switch (status) {
    case 'جدید':
      return 'bg-secondary-container text-on-secondary-container';
    case 'در حال پردازش':
      return 'bg-primary text-on-primary';
    case 'ارسال شده':
      return 'bg-soft-surface text-on-surface border border-outline-variant/40';
    case 'تحویل شده':
      return 'bg-emerald-50 text-emerald-700';
    case 'لغو شده':
      return 'bg-error-container text-on-error-container';
  }
}

export function ProfilePage() {
  const {
    userAuth,
    orders,
    products,
    updateUserProfile,
    addUserAddress,
    removeUserAddress,
    toggleWishlist,
    addToCart,
    logoutUser,
  } = useRepository();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<ProfileTab>('info');
  const [editing, setEditing] = useState(false);

  const [nameDraft, setNameDraft] = useState(userAuth.profile.name);
  const [emailDraft, setEmailDraft] = useState(userAuth.profile.email);
  const [phoneDraft, setPhoneDraft] = useState(userAuth.profile.phone);
  const [cityDraft, setCityDraft] = useState(userAuth.profile.city);
  const [avatarDraft, setAvatarDraft] = useState(userAuth.profile.avatarUrl);

  const [newAddress, setNewAddress] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  if (!userAuth.isAuthenticated) {
    return <Navigate to="/auth" state={{ from: '/profile' }} replace />;
  }

  const profile = userAuth.profile;

  const userOrders = orders.filter(
    (o) =>
      o.customerId === profile.id ||
      (profile.phone && o.customerPhone === profile.phone)
  );

  const wishlistProducts = products.filter((p) =>
    userAuth.wishlistIds.includes(p.id)
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: nameDraft.trim() || profile.name,
      email: emailDraft.trim() || profile.email,
      phone: phoneDraft.trim() || profile.phone,
      city: cityDraft.trim() || profile.city,
      avatarUrl: avatarDraft.trim() || ASSETS.collectorAvatar,
    });
    setEditing(false);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddress.trim()) return;
    addUserAddress(newAddress.trim());
    setNewAddress('');
  };

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  const tabs: { id: ProfileTab; label: string; icon: string; badge?: number }[] = [
    { id: 'info', label: 'اطلاعات کاربری', icon: 'person' },
    {
      id: 'orders',
      label: 'سفارش‌های من',
      icon: 'shopping_bag',
      badge: userOrders.length,
    },
    {
      id: 'addresses',
      label: 'آدرس‌های ثبت‌شده',
      icon: 'location_on',
      badge: profile.addresses.length,
    },
    {
      id: 'wishlist',
      label: 'علاقه‌مندی‌ها',
      icon: 'favorite',
      badge: wishlistProducts.length,
    },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-margin py-space-xl flex flex-col gap-space-lg">
      {/* Luxury Profile Header Banner */}
      <section className="bg-primary text-on-primary rounded-2xl p-space-lg md:p-space-xl shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-space-lg relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center gap-space-lg relative z-10">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-luxury-gold bg-primary-container shrink-0 shadow-md">
            <WatchImage
              src={profile.avatarUrl || ASSETS.collectorAvatar}
              alt={profile.name}
              fallbackTitle={profile.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-0.5 rounded-full bg-luxury-gold/20 text-luxury-gold font-label-sm border border-luxury-gold/30">
                {profile.vipTier}
              </span>
              <span className="font-label-sm text-on-primary/70 tabular-nums">
                عضویت از {profile.joinedDate}
              </span>
            </div>
            <h1 className="font-headline-md text-headline-md text-pure-white">
              {profile.name}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-on-primary/80 font-label-md text-label-md">
              <span className="inline-flex items-center gap-1.5" dir="ltr">
                <span className="material-symbols-outlined text-[16px] text-luxury-gold">
                  mail
                </span>
                {profile.email}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <span className="material-symbols-outlined text-[16px] text-luxury-gold">
                  call
                </span>
                {profile.phone}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-space-sm relative z-10">
          <button
            type="button"
            onClick={() => {
              setActiveTab('info');
              setEditing(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-pure-white/10 hover:bg-pure-white/20 text-pure-white font-label-lg transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-luxury-gold">
              edit
            </span>
            <span>ویرایش پروفایل</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-error text-on-error hover:opacity-90 font-label-lg transition-opacity cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>خروج از حساب</span>
          </button>
        </div>
      </section>

      {/* Navigation Tabs */}
      <div className="bg-surface-container-lowest p-2 rounded-2xl shadow-sm flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-label-lg whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:bg-soft-surface hover:text-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[18px] ${
                  active ? 'text-luxury-gold' : ''
                }`}
              >
                {tab.icon}
              </span>
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                    active
                      ? 'bg-luxury-gold text-on-primary'
                      : 'bg-soft-surface text-on-surface-variant'
                  }`}
                >
                  {toPersianDigits(tab.badge)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Personal Info & Edit */}
      {activeTab === 'info' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
          <div className="lg:col-span-8 bg-surface-container-lowest rounded-2xl p-space-lg md:p-space-xl shadow-sm">
            <div className="flex items-center justify-between mb-space-lg">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  مشخصات حساب کاربری
                </h2>
                <p className="font-body-md text-on-surface-variant mt-1">
                  اطلاعات شما به صورت خودکار در مرحله تسویه حساب و ارسال فاکتور استفاده می‌شود.
                </p>
              </div>
              {!editing && (
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(profile.name);
                    setEmailDraft(profile.email);
                    setPhoneDraft(profile.phone);
                    setCityDraft(profile.city);
                    setAvatarDraft(profile.avatarUrl);
                    setEditing(true);
                  }}
                  className="px-4 py-2 rounded-full bg-soft-surface hover:bg-surface-container-high font-label-lg text-on-surface transition-colors cursor-pointer"
                >
                  ویرایش اطلاعات
                </button>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleSaveProfile} className="flex flex-col gap-space-md">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                  <div className="flex flex-col gap-1">
                    <label className="font-label-lg text-on-surface">نام و نام خانوادگی</label>
                    <input
                      type="text"
                      required
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      className="bg-soft-surface rounded-xl px-4 py-3 font-body-md text-on-surface outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-label-lg text-on-surface">شماره تماس</label>
                    <input
                      type="tel"
                      dir="ltr"
                      required
                      value={phoneDraft}
                      onChange={(e) => setPhoneDraft(e.target.value)}
                      className="bg-soft-surface rounded-xl px-4 py-3 font-body-md text-on-surface outline-none text-start"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-label-lg text-on-surface">ایمیل</label>
                    <input
                      type="email"
                      dir="ltr"
                      required
                      value={emailDraft}
                      onChange={(e) => setEmailDraft(e.target.value)}
                      className="bg-soft-surface rounded-xl px-4 py-3 font-body-md text-on-surface outline-none text-start"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-label-lg text-on-surface">شهر محل سکونت</label>
                    <input
                      type="text"
                      value={cityDraft}
                      onChange={(e) => setCityDraft(e.target.value)}
                      className="bg-soft-surface rounded-xl px-4 py-3 font-body-md text-on-surface outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-label-lg text-on-surface">تصویر پروفایل (URL)</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={avatarDraft}
                    onChange={(e) => setAvatarDraft(e.target.value)}
                    placeholder={ASSETS.collectorAvatar}
                    className="bg-soft-surface rounded-xl px-4 py-3 font-body-md text-on-surface outline-none text-start"
                  />
                </div>

                <div className="flex items-center gap-space-sm pt-2">
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-full bg-primary text-on-primary hover:bg-primary-container font-label-lg transition-colors cursor-pointer"
                  >
                    ذخیره تغییرات
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="px-6 py-3 rounded-full bg-soft-surface text-on-surface-variant hover:bg-surface-container-high font-label-lg transition-colors cursor-pointer"
                  >
                    انصراف
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                <div className="bg-soft-surface rounded-xl p-space-md">
                  <span className="font-label-md text-on-surface-variant block mb-1">
                    نام و نام خانوادگی
                  </span>
                  <span className="font-title-lg text-on-surface">{profile.name}</span>
                </div>
                <div className="bg-soft-surface rounded-xl p-space-md">
                  <span className="font-label-md text-on-surface-variant block mb-1">
                    شماره موبایل
                  </span>
                  <span className="font-title-lg text-on-surface tabular-nums">
                    {profile.phone}
                  </span>
                </div>
                <div className="bg-soft-surface rounded-xl p-space-md">
                  <span className="font-label-md text-on-surface-variant block mb-1">
                    نشانی ایمیل
                  </span>
                  <span className="font-title-lg text-on-surface" dir="ltr">
                    {profile.email}
                  </span>
                </div>
                <div className="bg-soft-surface rounded-xl p-space-md">
                  <span className="font-label-md text-on-surface-variant block mb-1">
                    شهر
                  </span>
                  <span className="font-title-lg text-on-surface">{profile.city}</span>
                </div>
              </div>
            )}
          </div>

          {/* Summary Side Card */}
          <aside className="lg:col-span-4 bg-soft-surface rounded-2xl p-space-lg flex flex-col gap-space-md">
            <h3 className="font-title-lg text-on-surface">خلاصه فعالیت در بوتیک آوان</h3>
            <div className="grid grid-cols-2 gap-space-sm">
              <div className="bg-pure-white rounded-xl p-space-md text-center">
                <span className="font-headline-sm text-on-surface block tabular-nums">
                  {toPersianDigits(userOrders.length)}
                </span>
                <span className="font-label-md text-on-surface-variant">سفارش ثبت‌شده</span>
              </div>
              <div className="bg-pure-white rounded-xl p-space-md text-center">
                <span className="font-headline-sm text-luxury-gold block tabular-nums">
                  {toPersianDigits(wishlistProducts.length)}
                </span>
                <span className="font-label-md text-on-surface-variant">علاقه‌مندی‌ها</span>
              </div>
            </div>
            <Link
              to="/catalog"
              className="w-full py-3 rounded-full bg-primary text-on-primary hover:bg-primary-container font-label-lg text-center transition-colors"
            >
              مشاهده کلکسیون جدید رولکس
            </Link>
          </aside>
        </section>
      )}

      {/* Tab 2: Order History */}
      {activeTab === 'orders' && (
        <section className="flex flex-col gap-space-md">
          {userOrders.length === 0 ? (
            <div className="bg-soft-surface rounded-2xl p-space-xl text-center flex flex-col items-center gap-space-md">
              <span className="material-symbols-outlined text-[42px] text-on-surface-variant">
                receipt_long
              </span>
              <h3 className="font-headline-sm text-on-surface">هنوز سفارشی ثبت نکرده‌اید</h3>
              <Link
                to="/catalog"
                className="px-6 py-3 rounded-full bg-primary text-on-primary font-label-lg"
              >
                مشاهده کلکسیون ساعت‌ها
              </Link>
            </div>
          ) : (
            userOrders.map((ord) => {
              const isOpen = expandedOrderId === ord.id;
              return (
                <article
                  key={ord.id}
                  className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-space-md">
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className="font-title-lg text-on-surface bg-soft-surface px-3 py-1 rounded-lg tabular-nums"
                        dir="ltr"
                      >
                        {ord.id}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full font-label-md ${getOrderStatusBadge(
                          ord.orderStatus
                        )}`}
                      >
                        {ord.orderStatus}
                      </span>
                      <span className="font-label-md text-on-surface-variant tabular-nums">
                        {ord.date} • ساعت {ord.time}
                      </span>
                    </div>

                    <div className="flex items-center gap-space-md">
                      <span className="font-title-lg text-on-surface tabular-nums">
                        {formatPrice(ord.totalAmount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setExpandedOrderId(isOpen ? null : ord.id)}
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-soft-surface hover:bg-surface-container-high font-label-md text-on-surface transition-colors cursor-pointer"
                      >
                        <span>{isOpen ? 'بستن جزئیات' : 'مشاهده جزئیات'}</span>
                        <span className="material-symbols-outlined text-[18px]">
                          {isOpen ? 'expand_less' : 'expand_more'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="pt-space-md border-t border-surface-container-high flex flex-col gap-space-md">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md bg-soft-surface rounded-xl p-space-md">
                        <div>
                          <span className="font-label-sm text-on-surface-variant block">
                            نشانی ارسال
                          </span>
                          <p className="font-body-md text-on-surface mt-1">{ord.address}</p>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="font-label-sm text-on-surface-variant">
                            روش ارسال: {ord.shippingMethod}
                          </span>
                          <span className="font-label-sm text-on-surface-variant">
                            پرداخت: {ord.paymentMethod} ({ord.paymentStatus})
                          </span>
                          <span className="font-label-sm text-on-surface-variant tabular-nums">
                            کد پستی: {ord.postalCode}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        {ord.items.map((it, idx) => (
                          <div
                            key={`${ord.id}-item-${idx}`}
                            className="flex items-center justify-between gap-3 bg-soft-surface/60 p-3 rounded-xl"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <WatchImage
                                src={it.image}
                                alt={it.name}
                                className="w-12 h-12 rounded-lg bg-pure-white object-contain p-1 shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-label-lg text-on-surface truncate">{it.name}</p>
                                <p className="font-label-sm text-on-surface-variant">
                                  {it.subtitle} • تعداد: {toPersianDigits(it.quantity)}
                                </p>
                              </div>
                            </div>
                            <span className="font-label-lg text-on-surface tabular-nums whitespace-nowrap">
                              {formatPrice(it.price * it.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>
      )}

      {/* Tab 3: Saved Addresses */}
      {activeTab === 'addresses' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
          <div className="lg:col-span-7 flex flex-col gap-space-md">
            {profile.addresses.length === 0 ? (
              <div className="bg-soft-surface rounded-2xl p-space-xl text-center text-on-surface-variant">
                هنوز آدرسی ذخیره نشده است. از فرم روبه‌رو نشانی جدید اضافه کنید.
              </div>
            ) : (
              profile.addresses.map((addr, idx) => (
                <div
                  key={idx}
                  className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex items-start justify-between gap-space-md"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-9 h-9 rounded-full bg-soft-surface flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-luxury-gold text-[20px]">
                        location_on
                      </span>
                    </span>
                    <div>
                      <span className="font-label-md text-luxury-gold block mb-1">
                        نشانی شماره {toPersianDigits(idx + 1)}
                      </span>
                      <p className="font-body-md text-on-surface leading-relaxed">{addr}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeUserAddress(idx)}
                    aria-label="حذف نشانی"
                    className="p-2 rounded-full bg-soft-surface hover:bg-error-container hover:text-on-error-container text-on-surface-variant transition-colors cursor-pointer shrink-0"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleAddAddress}
            className="lg:col-span-5 bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md"
          >
            <h3 className="font-title-lg text-on-surface">افزودن نشانی تحویل جدید</h3>
            <textarea
              rows={3}
              required
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              placeholder="استان، شهر، خیابان، کوچه، پلاک، واحد..."
              className="w-full bg-soft-surface rounded-xl px-4 py-3 font-body-md text-on-surface outline-none resize-none"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-primary text-on-primary hover:bg-primary-container font-label-lg transition-colors cursor-pointer"
            >
              ذخیره نشانی جدید
            </button>
          </form>
        </section>
      )}

      {/* Tab 4: Wishlist */}
      {activeTab === 'wishlist' && (
        <section>
          {wishlistProducts.length === 0 ? (
            <div className="bg-soft-surface rounded-2xl p-space-xl text-center flex flex-col items-center gap-space-md">
              <span className="material-symbols-outlined text-[42px] text-luxury-gold">
                favorite_border
              </span>
              <h3 className="font-headline-sm text-on-surface">
                لیست علاقه‌مندی‌های شما خالی است
              </h3>
              <Link
                to="/catalog"
                className="px-6 py-3 rounded-full bg-primary text-on-primary font-label-lg"
              >
                مشاهده کلکسیون آوان
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">
              {wishlistProducts.map((prod) => {
                const inStock = prod.stockCount > 0 && prod.status === 'فعال';
                return (
                  <article
                    key={prod.id}
                    className="bg-soft-surface rounded-2xl p-space-lg flex flex-col justify-between gap-space-md"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-space-sm">
                        <span className="font-label-md text-luxury-gold">{prod.modelCode}</span>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(prod.id)}
                          className="text-on-surface-variant hover:text-error font-label-sm cursor-pointer"
                        >
                          حذف از لیست
                        </button>
                      </div>
                      <Link
                        to={`/product/${prod.id}`}
                        className="w-full h-56 rounded-xl bg-pure-white flex items-center justify-center p-4 mb-space-md overflow-hidden"
                      >
                        <WatchImage
                          src={prod.image}
                          alt={prod.name}
                          className="w-4/5 h-4/5 object-contain"
                        />
                      </Link>
                      <Link
                        to={`/product/${prod.id}`}
                        className="font-title-lg text-on-surface hover:text-luxury-gold block truncate"
                      >
                        {prod.name}
                      </Link>
                      <span className="font-title-lg text-on-surface mt-2 block tabular-nums">
                        {formatPrice(prod.price)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-space-sm">
                      <button
                        type="button"
                        disabled={!inStock}
                        onClick={() => addToCart(prod.id, 1)}
                        className={`rounded-full py-2.5 px-3 font-label-lg transition-colors ${
                          inStock
                            ? 'bg-primary text-on-primary hover:bg-primary-container cursor-pointer'
                            : 'bg-surface-container-highest text-on-surface-variant cursor-not-allowed'
                        }`}
                      >
                        افزودن به سبد
                      </button>
                      <Link
                        to={`/product/${prod.id}`}
                        className="rounded-full py-2.5 px-3 bg-pure-white hover:bg-surface-container-high font-label-lg text-center text-on-surface transition-colors"
                      >
                        جزئیات
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
