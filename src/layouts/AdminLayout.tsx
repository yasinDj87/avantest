import { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AvanLogo } from '../components/AvanLogo';
import { useRepository } from '../context/RepositoryContext';
import { toPersianDigits } from '../utils/persian';

interface AdminNavItem {
  to: string;
  label: string;
  icon: string;
  badge?: number;
  end?: boolean;
  matchPrefix?: string;
}

export function AdminLayout() {
  const { orders, products, adminAuth, logoutAdmin } = useRepository();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  const newOrdersCount = orders.filter((o) => o.orderStatus === 'جدید').length;
  const lowStockCount = products.filter((p) => p.stockCount <= 2).length;

  const navItems: AdminNavItem[] = [
    { to: '/admin', label: 'داشبورد', icon: 'dashboard', end: true },
    { to: '/admin/products', label: 'محصولات', icon: 'watch', matchPrefix: '/admin/products' },
    { to: '/admin/categories', label: 'دسته‌بندی‌ها', icon: 'category' },
    {
      to: '/admin/orders',
      label: 'سفارش‌ها',
      icon: 'shopping_bag',
      badge: newOrdersCount || undefined,
    },
    { to: '/admin/customers', label: 'مشتریان', icon: 'group' },
    { to: '/admin/discounts', label: 'کدهای تخفیف', icon: 'sell' },
    { to: '/admin/site-content', label: 'محتوای سایت', icon: 'article' },
    { to: '/admin/settings', label: 'تنظیمات', icon: 'settings' },
    { to: '/admin/seo', label: 'SEO', icon: 'travel_explore' },
  ];

  const quickResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    const prodMatches = products
      .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
      .slice(0, 3)
      .map((p) => ({
        title: p.name,
        subtitle: `محصول • ${p.sku}`,
        to: `/admin/products/${p.id}`,
      }));
    const orderMatches = orders
      .filter(
        (o) => o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((o) => ({
        title: `سفارش ${o.id}`,
        subtitle: `${o.customerName} • ${o.orderStatus}`,
        to: '/admin/orders',
      }));
    return [...prodMatches, ...orderMatches];
  }, [globalQuery, products, orders]);

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body-md">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-on-surface/30 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Fixed Start RTL Sidebar */}
      <aside
        className={`fixed start-0 top-0 h-full w-72 bg-surface-container-low z-50 flex flex-col justify-between py-space-lg px-space-md transition-transform duration-300 shadow-[0_1px_8px_rgba(0,0,0,0.04)] ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col gap-space-lg overflow-y-auto no-scrollbar">
          <div className="flex items-center justify-between px-space-sm">
            <Link
              to="/admin"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-space-sm cursor-pointer"
            >
              <AvanLogo size="sm" />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-on-surface-variant"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <nav className="flex flex-col gap-space-xs">
            {navItems.map((item) => {
              const isCustomMatch = item.matchPrefix
                ? location.pathname.startsWith(item.matchPrefix)
                : false;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => {
                    const active = isActive || isCustomMatch;
                    return `flex items-center justify-between px-space-md py-space-sm rounded-xl transition-all cursor-pointer text-start ${
                      active
                        ? 'bg-primary text-on-primary font-bold shadow-sm'
                        : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                    }`;
                  }}
                >
                  {({ isActive }) => {
                    const active = isActive || isCustomMatch;
                    return (
                      <>
                        <span className="flex items-center gap-space-sm">
                          <span className="material-symbols-outlined text-[20px]">
                            {item.icon}
                          </span>
                          <span className="font-label-lg text-label-lg whitespace-nowrap">
                            {item.label}
                          </span>
                        </span>
                        {item.badge !== undefined && item.badge > 0 && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                              active
                                ? 'bg-luxury-gold text-on-primary'
                                : 'bg-secondary-container text-on-secondary-container'
                            }`}
                          >
                            {toPersianDigits(item.badge)}
                          </span>
                        )}
                      </>
                    );
                  }}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-space-xs pt-space-md border-t border-surface-container-high">
          <Link
            to="/"
            className="flex items-center gap-space-sm px-space-md py-space-sm rounded-xl text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">storefront</span>
            <span className="font-label-lg text-label-lg">مشاهده فروشگاه</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              logoutAdmin();
              navigate('/admin/login');
            }}
            className="flex items-center gap-space-sm px-space-md py-space-sm rounded-xl text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-all cursor-pointer text-start"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
            <span className="font-label-lg text-label-lg">خروج از پنل مدیریت</span>
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="lg:ps-72">
        <header className="fixed top-0 end-0 start-0 lg:start-72 h-16 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40">
          <div className="h-16 w-full px-margin flex items-center justify-between gap-space-md">
            <div className="flex items-center gap-space-sm lg:hidden">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="باز کردن منو"
                className="p-1.5 rounded-lg hover:bg-soft-surface text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">menu</span>
              </button>
              <AvanLogo size="sm" />
            </div>

            {/* Global Quick Search */}
            <div className="hidden md:block relative w-80">
              <div className="flex items-center gap-space-sm bg-soft-surface px-space-md py-space-sm rounded-xl">
                <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                  search
                </span>
                <input
                  type="text"
                  value={globalQuery}
                  onChange={(e) => setGlobalQuery(e.target.value)}
                  placeholder="جستجوی سریع محصول یا سفارش..."
                  className="bg-transparent outline-none w-full font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant"
                />
              </div>
              {quickResults.length > 0 && (
                <div className="absolute top-full mt-2 start-0 w-full bg-pure-white rounded-xl shadow-xl border border-surface-container-high p-2 z-50 flex flex-col gap-1">
                  {quickResults.map((res, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        navigate(res.to);
                        setGlobalQuery('');
                      }}
                      className="text-start px-3 py-2 rounded-lg hover:bg-soft-surface transition-colors flex flex-col cursor-pointer"
                    >
                      <span className="font-label-lg text-on-surface">{res.title}</span>
                      <span className="font-label-sm text-on-surface-variant">
                        {res.subtitle}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-space-md ms-auto">
              <Link
                to="/"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-soft-surface hover:bg-surface-container-high text-on-surface font-label-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[16px] text-luxury-gold">
                  storefront
                </span>
                <span>ویترین فروشگاه</span>
              </Link>

              {/* Notifications Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative p-space-xs rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[22px]">
                    notifications
                  </span>
                  {(newOrdersCount > 0 || lowStockCount > 0) && (
                    <span className="absolute top-1 end-1 w-2 h-2 rounded-full bg-luxury-gold" />
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute end-0 top-full mt-2 w-72 bg-pure-white rounded-xl shadow-xl border border-surface-container-high p-space-md z-50 flex flex-col gap-space-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-title-lg text-sm text-on-surface">
                        اعلان‌های سامانه
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-on-surface-variant hover:text-on-surface cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">close</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigate('/admin/orders');
                        setNotifOpen(false);
                      }}
                      className="bg-soft-surface rounded-lg p-2.5 text-start hover:bg-surface-container transition-colors cursor-pointer"
                    >
                      <span className="font-label-lg text-xs text-on-surface block">
                        {toPersianDigits(newOrdersCount)} سفارش جدید در انتظار تایید
                      </span>
                      <span className="font-label-sm text-on-surface-variant">
                        کلیک برای بررسی سفارش‌ها
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigate('/admin/products');
                        setNotifOpen(false);
                      }}
                      className="bg-error-container/40 rounded-lg p-2.5 text-start hover:bg-error-container/70 transition-colors cursor-pointer"
                    >
                      <span className="font-label-lg text-xs text-on-error-container block">
                        {toPersianDigits(lowStockCount)} ساعت با هشدار کمبود موجودی
                      </span>
                      <span className="font-label-sm text-on-error-container/80">
                        نیاز به شارژ انبار
                      </span>
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-space-sm">
                <div className="hidden sm:flex flex-col items-end">
                  <span className="font-label-lg text-label-lg text-on-surface">
                    مدیر بوتیک آوان
                  </span>
                  <span className="font-label-sm text-on-surface-variant" dir="ltr">
                    {adminAuth.email || 'admin@avan.ir'}
                  </span>
                </div>
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-luxury-gold text-[18px]">
                    admin_panel_settings
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="relative pt-16 bg-surface min-h-screen">
          <div className="w-full px-margin py-space-lg">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
