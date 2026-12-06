import React, { useState } from 'react';

interface WatchImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackTitle?: string;
}

export const WatchImage: React.FC<WatchImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  ...rest
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-soft-surface via-surface-container-low to-surface-container text-on-surface-variant p-4 text-center ${className}`}
        role="img"
        aria-label={alt || fallbackTitle || 'ساعت لوکس آوان (AVAN)'}
      >
        <span className="material-symbols-outlined text-luxury-gold text-[32px] mb-1">watch</span>
        {fallbackTitle && (
          <span className="font-label-sm text-label-sm text-on-surface-variant line-clamp-1">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
};
