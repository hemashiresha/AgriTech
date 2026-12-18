import React from 'react';

const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  className = '',
  ...props
}) => {
  const baseStyle =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#faf8f2] disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99]';

  const variants = {
    primary:
      'bg-agri-600 hover:bg-agri-700 text-white shadow-sm shadow-agri-700/20 focus:ring-agri-500',
    secondary:
      'bg-[#f3efe4] hover:bg-[#e8e0ce] text-[#1c2b22] border border-[#e0d8c3] focus:ring-agri-500',
    danger:
      'bg-red-600 hover:bg-red-700 text-white shadow-sm shadow-red-700/20 focus:ring-red-500',
    success:
      'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm focus:ring-emerald-500',
    warning:
      'bg-amber-600 hover:bg-amber-700 text-white shadow-sm focus:ring-amber-500',
    outline:
      'border border-agri-600/40 text-agri-800 bg-white hover:bg-agri-50 focus:ring-agri-500',
    ghost:
      'text-[#4b6355] hover:bg-agri-50 hover:text-agri-800 focus:ring-agri-500',
  };

  const sizes = {
    xs: 'px-2.5 py-1 text-xs',
    sm: 'px-3.5 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      type={type}
      className={`${baseStyle} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
