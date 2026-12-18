import React from 'react';

const Card = ({ children, className = '', title, subtitle, action, footer }) => {
  return (
    <div className={`agri-card overflow-hidden ${className}`}>
      {(title || subtitle || action) && (
        <div className="border-b border-[#efeade] px-6 py-4 bg-[#fdfcf9] flex flex-wrap items-center justify-between gap-3">
          <div>
            {title && <h3 className="text-lg font-bold text-[#1c2b22]">{title}</h3>}
            {subtitle && <p className="text-sm text-[#4b6355] mt-0.5">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="p-6">{children}</div>
      {footer && (
        <div className="border-t border-[#efeade] px-6 py-4 bg-[#fdfcf9]">{footer}</div>
      )}
    </div>
  );
};

export default Card;
