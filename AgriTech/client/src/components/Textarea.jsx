import React from 'react';

const Textarea = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  rows = 3,
  className = '',
  ...props
}) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-[#4b6355] mb-1.5">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        rows={rows}
        className={`w-full bg-white border ${
          error
            ? 'border-red-400 focus:ring-red-500'
            : 'border-[#dcd5c3] focus:ring-agri-500 focus:border-agri-500'
        } text-[#1c2b22] placeholder-[#8ca094] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 transition-all duration-200`}
        {...props}
      />
      {error && <span className="text-xs text-red-600 mt-1 block">{error}</span>}
    </div>
  );
};

export default Textarea;
