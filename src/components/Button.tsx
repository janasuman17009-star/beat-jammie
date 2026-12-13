import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'neon' | 'secondary' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  hero?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  hero = false,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  const variantClass =
    variant === 'primary'
      ? 'btn-primary'
      : variant === 'neon'
        ? 'btn-neon'
        : variant === 'secondary'
          ? 'btn-secondary'
          : 'btn-ghost';

  return (
    <button
      type={type}
      className={`btn-base ${variantClass} ${hero ? 'btn-hero' : ''} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
