import React from 'react';
import { Link } from 'react-router-dom';

type ButtonVariant = 'primary' | 'surface' | 'soft' | 'ghost' | 'danger' | 'gold';
type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
}

type ActionButtonProps = BaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & {
    to?: undefined;
  };

type RouterLinkButtonProps = BaseProps & {
  to: string;
  title?: string;
  'aria-label'?: string;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-container',
  surface:
    'bg-pure-white text-primary hover:bg-soft-surface border border-surface-container-high',
  soft: 'bg-soft-surface text-on-surface hover:bg-surface-container-high',
  ghost: 'bg-transparent text-on-surface-variant hover:text-on-surface hover:bg-soft-surface',
  danger: 'bg-error-container text-on-error-container hover:bg-error-container/80',
  gold: 'bg-luxury-gold text-on-primary hover:bg-secondary-container hover:text-on-secondary-container',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-1.5 font-label-md text-label-md',
  md: 'px-space-lg py-space-sm font-label-lg text-label-lg',
  lg: 'px-space-xl py-space-md font-label-lg text-label-lg',
};

export function Button(props: ActionButtonProps | RouterLinkButtonProps) {
  const { variant = 'primary', size = 'md', className = '', children } = props;
  const composed = `inline-flex items-center justify-center gap-2 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

  if ('to' in props && props.to !== undefined) {
    return (
      <Link
        to={props.to}
        title={props.title}
        aria-label={props['aria-label']}
        className={composed}
      >
        {children}
      </Link>
    );
  }

  const { variant: _v, size: _s, className: _c, children: _ch, ...rest } = props;
  return (
    <button className={composed} {...rest}>
      {children}
    </button>
  );
}
