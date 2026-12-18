import React from 'react';

const StatCard = ({ title, value, subtitle, icon: Icon, accent = 'green' }) => {
  const accents = {
    green: 'bg-agri-100 text-agri-700',
    amber: 'bg-amber-100 text-amber-700',
    emerald: 'bg-emerald-100 text-emerald-700',
    sky: 'bg-sky-100 text-sky-700',
    earth: 'bg-[#f3efe4] text-earth-700',
  };

  return (
    <div className="agri-card p-5 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-[#5b7766]">
          {title}
        </p>
        <p className="text-2xl sm:text-3xl font-extrabold text-[#1c2b22] mt-1.5 tracking-tight truncate">
          {value}
        </p>
        {subtitle && (
          <p className="text-xs text-[#4b6355] mt-1 font-medium">{subtitle}</p>
        )}
      </div>
      {Icon && (
        <div className={`p-3 rounded-2xl shrink-0 ${accents[accent] || accents.green}`}>
          <Icon size={22} />
        </div>
      )}
    </div>
  );
};

export default StatCard;
