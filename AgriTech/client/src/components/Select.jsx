import React from 'react';

const Select = ({
  label,
  name,
  value,
  onChange,
  options = [],
  error,
  required = false,
  className = '',
  placeholder = 'Select an option',
  ...props
}) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-[#4b6355] mb-1.5">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <select
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className={`w-full bg-white border ${
          error
            ? 'border-red-400 focus:ring-red-500'
            : 'border-[#dcd5c3] focus:ring-agri-500 focus:border-agri-500'
        } text-[#1c2b22] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 transition-all duration-200`}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const lbl = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={val} value={val}>
              {lbl}
            </option>
          );
        })}
      </select>
      {error && <span className="text-xs text-red-600 mt-1 block">{error}</span>}
    </div>
  );
};

export default Select;
