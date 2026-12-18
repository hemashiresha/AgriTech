import React from 'react';

export const HorizontalBarChart = ({ data = [], color = 'bg-agri-600', valueSuffix = '' }) => {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-3">
      {data.map((item) => {
        const pct = Math.round((item.value / max) * 100);
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[#1c2b22] truncate pr-2">{item.label}</span>
              <span className="text-agri-800 shrink-0">
                {item.value}
                {valueSuffix}
              </span>
            </div>
            <div className="w-full h-2.5 bg-[#f3efe4] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${color}`}
                style={{ width: `${Math.max(pct, item.value > 0 ? 6 : 0)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const VerticalBarChart = ({ data = [] }) => {
  const max = Math.max(...data.map((d) => d.value), 1);
  const colors = [
    'bg-amber-500',
    'bg-sky-500',
    'bg-indigo-500',
    'bg-emerald-500',
    'bg-agri-600',
    'bg-red-500',
  ];

  return (
    <div className="flex items-end justify-between gap-2 h-48 pt-6 px-2">
      {data.map((item, idx) => {
        const heightPct = Math.round((item.value / max) * 100);
        return (
          <div key={item.label} className="flex-1 flex flex-col items-center h-full justify-end gap-2">
            <span className="text-xs font-bold text-[#1c2b22]">{item.value}</span>
            <div className="w-full max-w-[44px] flex-1 flex items-end bg-[#f3efe4]/70 rounded-t-xl overflow-hidden">
              <div
                className={`w-full rounded-t-xl transition-all duration-500 ${
                  colors[idx % colors.length]
                }`}
                style={{ height: `${Math.max(heightPct, item.value > 0 ? 8 : 0)}%` }}
              />
            </div>
            <span className="text-[11px] font-semibold text-[#4b6355] text-center leading-tight truncate w-full">
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};
