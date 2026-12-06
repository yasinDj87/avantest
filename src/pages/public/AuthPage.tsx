import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AvanLogo } from '../../components/AvanLogo';
import { WatchImage } from '../../components/WatchImage';
import { useRepository } from '../../context/RepositoryContext';

export function AuthPage() {
  const { pages, loginUser, registerUser, showToast } = useRepository();
  const navigate = useNavigate();
  const location = useLocation();
  const copy = pages.auth;

  const redirectTarget =
    (location.state as { from?: string } | null)?.from || '/profile';

  const [tab, setTab] = useState<'login' | 'register'>('login');

  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);

  const [regName, setRegName] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPw, setRegPw] = useState('');
  const [regPwConfirm, setRegPwConfirm] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [showRegPwConfirm, setShowRegPwConfirm] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginUser({ identifier: loginIdentifier });
    navigate(redirectTarget, { replace: true });
  };

  const handleDemoLogin = () => {
    loginUser({ identifier: 'arash.karimi@gmail.com' });
    navigate(redirectTarget, { replace: true });
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (regPw !== regPwConfirm) {
      showToast('رمز عبور و تکرار آن مطابقت ندارند', 'error');
      return;
    }
    registerUser({
      name: regName,
      phone: regMobile,
      email: regEmail,
    });
    navigate(redirectTarget, { replace: true });
  };

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface font-body-md flex items-center justify-center">
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-pure-white rounded-xl shadow-xl overflow-hidden">
          {/* Form Column */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-14 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-10">
                <Link to="/" className="flex items-center gap-3 cursor-pointer">
                  <AvanLogo size="md" />
                </Link>
                <div className="flex items-center gap-2">
                  <Link
                    to="/"
                    className="font-label-md text-label-md text-on-surface-variant hover:text-on-surface bg-soft-surface px-3 py-1.5 rounded-full transition-colors"
                  >
                    {copy.backHomeLabel}
                  </Link>
                  <span className="hidden sm:inline-block font-label-md text-label-md text-on-surface-variant bg-soft-surface px-3 py-1.5 rounded-full">
                    {copy.badgeText}
                  </span>
                </div>
              </div>

              <div className="mb-8">
                <h1 className="font-headline-md text-headline-md text-on-surface mb-2">
                  {tab === 'login' ? copy.loginHeading : copy.registerHeading}
                </h1>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {tab === 'login'
                    ? copy.loginSubheading
                    : copy.registerSubheading}
                </p>
              </div>

              <div className="bg-soft-surface p-1.5 rounded-full grid grid-cols-2 gap-1.5 mb-8">
                <button
                  type="button"
                  onClick={() => setTab('login')}
                  className={`py-2.5 px-4 rounded-full font-label-lg text-label-lg transition-all duration-300 cursor-pointer ${
                    tab === 'login'
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {copy.loginTabLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setTab('register')}
                  className={`py-2.5 px-4 rounded-full font-label-lg text-label-lg transition-all duration-300 cursor-pointer ${
                    tab === 'register'
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {copy.registerTabLabel}
                </button>
              </div>

              {tab === 'login' ? (
                <form className="flex flex-col gap-5" onSubmit={handleLogin}>
                  <div className="flex flex-col gap-2">
                    <label
                      className="font-label-lg text-label-lg text-on-surface"
                      htmlFor="login-identifier"
                    >
                      {copy.loginIdentifierLabel}
                    </label>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute start-4 text-on-surface-variant pointer-events-none">
                        person
                      </span>
                      <input
                        id="login-identifier"
                        type="text"
                        required
                        value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        placeholder={copy.loginIdentifierPlaceholder}
                        className="w-full bg-soft-surface text-on-surface placeholder:text-on-surface-variant/60 font-body-md text-body-md rounded-xl ps-12 pe-4 py-3.5 focus:outline-none focus:bg-surface-container-low transition-colors"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <label
                        className="font-label-lg text-label-lg text-on-surface"
                        htmlFor="login-password"
                      >
                        {copy.passwordLabel}
                      </label>
                      <button
                        type="button"
                        onClick={() => showToast(copy.forgotPasswordToast, 'info')}
                        className="font-label-md text-label-md text-secondary hover:text-luxury-gold transition-colors cursor-pointer"
                      >
                        {copy.forgotPasswordLabel}
                      </button>
                    </div>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute start-4 text-on-surface-variant pointer-events-none">
                        lock
                      </span>
                      <input
                        id="login-password"
                        type={showLoginPw ? 'text' : 'password'}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-soft-surface text-on-surface placeholder:text-on-surface-variant/60 font-body-md text-body-md rounded-xl ps-12 pe-12 py-3.5 focus:outline-none focus:bg-surface-container-low transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPw((v) => !v)}
                        className="absolute end-4 text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer flex items-center"
                      >
                        <span className="material-symbols-outlined">
                          {showLoginPw ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-3 w-full bg-primary text-on-primary font-label-lg text-label-lg py-4 rounded-full hover:bg-primary-container shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{copy.loginSubmitLabel}</span>
                    <span className="material-symbols-outlined text-luxury-gold">
                      arrow_back
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDemoLogin}
                    className="w-full bg-soft-surface text-on-surface hover:bg-surface-container-high font-label-lg text-label-lg py-3.5 rounded-full transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-luxury-gold text-[18px]">
                      auto_awesome
                    </span>
                    <span>ورود سریع با حساب دمو (آرش کریمی)</span>
                  </button>
                </form>
              ) : (
                <form className="flex flex-col gap-4" onSubmit={handleRegister}>
                  <div className="flex flex-col gap-2">
                    <label
                      className="font-label-lg text-label-lg text-on-surface"
                      htmlFor="reg-name"
                    >
                      {copy.registerNameLabel}
                    </label>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute start-4 text-on-surface-variant pointer-events-none">
                        badge
                      </span>
                      <input
                        id="reg-name"
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder={copy.registerNamePlaceholder}
                        className="w-full bg-soft-surface text-on-surface placeholder:text-on-surface-variant/60 font-body-md text-body-md rounded-xl ps-12 pe-4 py-3.5 focus:outline-none focus:bg-surface-container-low transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <label
                        className="font-label-lg text-label-lg text-on-surface"
                        htmlFor="reg-mobile"
                      >
                        {copy.registerMobileLabel}
                      </label>
                      <div className="relative flex items-center">
                        <span className="material-symbols-outlined absolute start-4 text-on-surface-variant pointer-events-none">
                          smartphone
                        </span>
                        <input
                          id="reg-mobile"
                          type="tel"
                          required
                          value={regMobile}
                          onChange={(e) => setRegMobile(e.target.value)}
                          placeholder={copy.registerMobilePlaceholder}
                          className="w-full bg-soft-surface text-on-surface placeholder:text-on-surface-variant/60 font-body-md text-body-md rounded-xl ps-12 pe-4 py-3.5 focus:outline-none focus:bg-surface-container-low transition-colors"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label
                        className="font-label-lg text-label-lg text-on-surface"
                        htmlFor="reg-email"
                      >
                        {copy.registerEmailLabel}
                      </label>
                      <div className="relative flex items-center">
                        <span className="material-symbols-outlined absolute start-4 text-on-surface-variant pointer-events-none">
                          mail
                        </span>
                        <input
                          id="reg-email"
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder={copy.registerEmailPlaceholder}
                          className="w-full bg-soft-surface text-on-surface placeholder:text-on-surface-variant/60 font-body-md text-body-md rounded-xl ps-12 pe-4 py-3.5 focus:outline-none focus:bg-surface-container-low transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <label
                        className="font-label-lg text-label-lg text-on-surface"
                        htmlFor="reg-password"
                      >
                        {copy.passwordLabel}
                      </label>
                      <div className="relative flex items-center">
                        <span className="material-symbols-outlined absolute start-4 text-on-surface-variant pointer-events-none">
                          lock
                        </span>
                        <input
                          id="reg-password"
                          type={showRegPw ? 'text' : 'password'}
                          required
                          value={regPw}
                          onChange={(e) => setRegPw(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-soft-surface text-on-surface placeholder:text-on-surface-variant/60 font-body-md text-body-md rounded-xl ps-12 pe-12 py-3.5 focus:outline-none focus:bg-surface-container-low transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPw((v) => !v)}
                          className="absolute end-4 text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer flex items-center"
                        >
                          <span className="material-symbols-outlined">
                            {showRegPw ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label
                        className="font-label-lg text-label-lg text-on-surface"
                        htmlFor="reg-password-confirm"
                      >
                        {copy.registerConfirmPasswordLabel}
                      </label>
                      <div className="relative flex items-center">
                        <span className="material-symbols-outlined absolute start-4 text-on-surface-variant pointer-events-none">
                          lock_reset
                        </span>
                        <input
                          id="reg-password-confirm"
                          type={showRegPwConfirm ? 'text' : 'password'}
                          required
                          value={regPwConfirm}
                          onChange={(e) => setRegPwConfirm(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-soft-surface text-on-surface placeholder:text-on-surface-variant/60 font-body-md text-body-md rounded-xl ps-12 pe-12 py-3.5 focus:outline-none focus:bg-surface-container-low transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPwConfirm((v) => !v)}
                          className="absolute end-4 text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer flex items-center"
                        >
                          <span className="material-symbols-outlined">
                            {showRegPwConfirm ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-3 w-full bg-primary text-on-primary font-label-lg text-label-lg py-4 rounded-full hover:bg-primary-container shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{copy.registerSubmitLabel}</span>
                    <span className="material-symbols-outlined text-luxury-gold">
                      verified
                    </span>
                  </button>
                </form>
              )}
            </div>

            <div className="mt-10 pt-6 flex items-center justify-between text-on-surface-variant border-t border-surface-container">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-luxury-gold">
                  verified_user
                </span>
                <span className="font-label-md text-label-md">
                  {copy.footerTrustLabel}
                </span>
              </div>
              <span className="font-label-sm text-label-sm">
                {copy.swissMadeLabel}
              </span>
            </div>
          </div>

          {/* Showcase Image Column */}
          <div className="lg:col-span-5 relative min-h-[320px] lg:min-h-full bg-primary-container overflow-hidden flex flex-col justify-end p-8 sm:p-10">
            <WatchImage
              src={copy.showcaseImage}
              alt={copy.showcaseTitle}
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/50 to-transparent" />
            <div className="relative z-10 flex flex-col gap-3 text-on-primary">
              <div className="flex items-center gap-2">
                <span className="w-6 h-0.5 bg-luxury-gold inline-block" />
                <span className="font-label-sm text-label-sm text-luxury-gold tracking-widest">
                  {copy.showcaseBadge}
                </span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-on-primary">
                {copy.showcaseTitle}
              </h2>
              <p className="font-body-md text-body-md text-on-primary/80">
                {copy.showcaseDescription}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
