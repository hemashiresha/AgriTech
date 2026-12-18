import React from 'react';

const Badge = ({ children, variant = 'info', className = '' }) => {
  const variants = {
    primary: 'bg-agri-100 text-agri-800 border border-agri-200',
    secondary: 'bg-[#f3efe4] text-[#5c5342] border border-[#e5decb]',
    success: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
    danger: 'bg-red-100 text-red-700 border border-red-200',
    warning: 'bg-amber-100 text-amber-800 border border-amber-200',
    info: 'bg-sky-100 text-sky-800 border border-sky-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide ${
        variants[variant] || variants.primary
      } ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
