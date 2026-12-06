import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AvanLogo } from '../../components/AvanLogo';
import { useRepository } from '../../context/RepositoryContext';
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD } from '../../data/ContentRepository';

export function AdminLoginPage() {
  const { adminAuth, loginAdmin } = useRepository();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: string } | null)?.from || '/admin';

  const [email, setEmail] = useState(DEMO_ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (adminAuth.isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const ok = loginAdmin(email, password);
    if (ok) {
      navigate(from, { replace: true });
    } else {
      setErrorMsg('ایمیل یا رمز عبور مدیر دمو صحیح نیست.');
    }
  };

  const handleFillAndLogin = () => {
    setEmail(DEMO_ADMIN_EMAIL);
    setPassword(DEMO_ADMIN_PASSWORD);
    const ok = loginAdmin(DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD);
    if (ok) {
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-space-md">
      <div className="w-full max-w-md bg-pure-white rounded-2xl shadow-xl border border-surface-container-high p-space-xl flex flex-col gap-space-lg">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Link to="/" className="cursor-pointer">
            <AvanLogo size="md" />
          </Link>
          <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm font-bold">
            Demo Auth
          </span>
        </div>

        <div>
          <h1 className="font-headline-md text-headline-md text-on-surface">
            ورود به پنل مدیریت آوان
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            برای دسترسی به مدیریت محصولات، سفارش‌ها و تنظیمات فروشگاه وارد شوید.
          </p>
        </div>

        {/* Demo Security Notice */}
        <div className="bg-soft-surface border border-luxury-gold/30 rounded-xl p-space-md flex items-start gap-2.5">
          <span className="material-symbols-outlined text-luxury-gold text-[20px] shrink-0 mt-0.5">
            shield_person
          </span>
          <div className="flex flex-col gap-1">
            <span className="font-label-lg text-on-surface">
              احراز هویت نمایشی (Demo Authentication)
            </span>
            <p className="font-label-md text-on-surface-variant leading-relaxed">
              این ورود صرفاً برای نمایش حفاظت مسیرهای پنل در نسخه کلاینت است و جایگزین احراز هویت امن سمت سرور (Production) نیست.
            </p>
            <div className="mt-1.5 bg-pure-white rounded-lg px-3 py-2 font-label-sm text-on-surface flex flex-col gap-0.5" dir="ltr">
              <span>Email: {DEMO_ADMIN_EMAIL}</span>
              <span>Password: {DEMO_ADMIN_PASSWORD}</span>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="admin-email" className="font-label-lg text-on-surface">
              ایمیل مدیر
            </label>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute start-3.5 text-on-surface-variant text-[20px] pointer-events-none">
                mail
              </span>
              <input
                id="admin-email"
                type="email"
                dir="ltr"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={DEMO_ADMIN_EMAIL}
                className="w-full bg-soft-surface rounded-xl ps-11 pe-4 py-3 font-body-md text-on-surface outline-none focus:bg-surface-container-low transition-colors text-start"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="admin-password" className="font-label-lg text-on-surface">
              رمز عبور
            </label>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute start-3.5 text-on-surface-variant text-[20px] pointer-events-none">
                lock
              </span>
              <input
                id="admin-password"
                type={showPw ? 'text' : 'password'}
                dir="ltr"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-soft-surface rounded-xl ps-11 pe-11 py-3 font-body-md text-on-surface outline-none focus:bg-surface-container-low transition-colors text-start"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute end-3.5 text-on-surface-variant hover:text-on-surface cursor-pointer flex items-center"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {showPw ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          {errorMsg && (
            <p className="font-label-md text-error bg-error-container/50 rounded-xl px-3.5 py-2">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-full bg-primary text-on-primary hover:bg-primary-container font-label-lg shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>ورود به پنل مدیریت</span>
            <span className="material-symbols-outlined text-luxury-gold text-[18px]">
              admin_panel_settings
            </span>
          </button>

          <button
            type="button"
            onClick={handleFillAndLogin}
            className="w-full py-3 rounded-full bg-soft-surface text-on-surface hover:bg-surface-container-high font-label-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-luxury-gold text-[18px]">
              bolt
            </span>
            <span>ورود سریع با حساب دمو</span>
          </button>
        </form>

        <div className="pt-space-sm border-t border-surface-container-high flex items-center justify-between">
          <Link
            to="/"
            className="font-label-md text-on-surface-variant hover:text-on-surface inline-flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[16px]">storefront</span>
            <span>بازگشت به فروشگاه آوان</span>
          </Link>
          <span className="font-label-sm text-on-surface-variant">AVAN ADMIN</span>
        </div>
      </div>
    </div>
  );
}
