import React from 'react';
import { Sprout } from 'lucide-react';

const AgriLogo = ({ light = false, size = 'md' }) => {
  const sizes = {
    sm: { box: 'h-8 w-8', icon: 18, text: 'text-lg' },
    md: { box: 'h-10 w-10', icon: 20, text: 'text-xl' },
    lg: { box: 'h-12 w-12', icon: 24, text: 'text-2xl' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${s.box} rounded-xl bg-gradient-to-br from-agri-500 to-agri-700 flex items-center justify-center text-white shadow-md shadow-agri-700/20`}
      >
        <Sprout size={s.icon} />
      </div>
      <div className="leading-none">
        <span
          className={`${s.text} font-display font-extrabold tracking-tight ${
            light ? 'text-white' : 'text-agri-900'
          }`}
        >
          Agri<span className={light ? 'text-agri-300' : 'text-agri-600'}>Tech</span>
        </span>
        <span
          className={`block text-[10px] font-semibold tracking-widest uppercase mt-0.5 ${
            light ? 'text-agri-200' : 'text-[#5b7766]'
          }`}
        >
          Digital Agriculture
        </span>
      </div>
    </div>
  );
};

export default AgriLogo;
