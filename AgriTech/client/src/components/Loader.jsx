import React from 'react';

const Loader = ({ size = 'md', text = '' }) => {
  const sizeClasses = {
    sm: 'h-5 w-5 border-2',
    md: 'h-10 w-10 border-4',
    lg: 'h-14 w-14 border-4',
  };

  return (
    <div className="flex flex-col justify-center items-center gap-3 py-4">
      <div
        className={`${sizeClasses[size] || sizeClasses.md} animate-spin rounded-full border-agri-600 border-t-transparent`}
      ></div>
      {text && <p className="text-sm font-medium text-[#4b6355]">{text}</p>}
    </div>
  );
};

export default Loader;
