import React from 'react';
import { Search } from 'lucide-react';

const SearchBar = ({
  value,
  onChange,
  placeholder = 'Search...',
  onSearch,
  className = '',
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(value);
  };

  return (
    <form onSubmit={handleSubmit} className={`relative flex items-center ${className}`}>
      <div className="absolute left-3.5 pointer-events-none text-[#648270]">
        <Search size={18} />
      </div>
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-white border border-[#dcd5c3] focus:border-agri-500 focus:ring-2 focus:ring-agri-500/30 rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#1c2b22] placeholder-[#8ca094] focus:outline-none transition-all duration-200"
      />
    </form>
  );
};

export default SearchBar;
