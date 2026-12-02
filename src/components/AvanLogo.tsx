import React from 'react';

interface AvanLogoProps {
  variant?: 'dark' | 'light' | 'auto';
  size?: 'sm' | 'md' | 'lg';
  showPersian?: boolean;
}

export const AvanLogo: React.FC<AvanLogoProps> = ({
  variant = 'auto',
  size = 'md',
  showPersian = true,
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
  };

  const wordColor =
    variant === 'light'
      ? 'text-pure-white'
      : variant === 'dark'
      ? 'text-on-surface'
      : 'text-on-surface';

  const subColor =
    variant === 'light'
      ? 'text-luxury-gold'
      : 'text-luxury-gold';

  return (
    <span className="inline-flex items-center gap-2.5 select-none shrink-0">
      <span
        className={`${iconSizes[size]} rounded-xl bg-primary text-luxury-gold flex items-center justify-center shadow-sm border border-luxury-gold/30 shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" className="w-5 h-5" fill="none">
          <circle cx="18" cy="18" r="13.5" stroke="#C5A059" strokeWidth="1.75" />
          <path
            d="M18 8.5L24.5 25H21.6L20.1 20.8H15.9L14.4 25H11.5L18 8.5ZM16.8 18.2H19.2L18 14.5L16.8 18.2Z"
            fill="#C5A059"
          />
          <circle cx="18" cy="4.5" r="1.2" fill="#FFFFFF" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-[0.14em] uppercase ${textSizes[size]} ${wordColor}`}
          dir="ltr"
        >
          AVAN
        </span>
        {showPersian && (
          <span className={`text-[10px] font-medium tracking-wide mt-0.5 ${subColor}`}>
            بوتیک ساعت آوان
          </span>
        )}
      </span>
    </span>
  );
};
