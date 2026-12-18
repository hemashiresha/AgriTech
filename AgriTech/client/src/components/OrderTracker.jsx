import React from 'react';
import { CheckCircle2, Clock, Package, Truck, XCircle } from 'lucide-react';

const STEPS = ['Pending', 'Accepted', 'Processing', 'Shipped', 'Delivered'];

const OrderTracker = ({ status }) => {
  if (status === 'Cancelled') {
    return (
      <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
        <XCircle size={18} />
        <span>Order Cancelled</span>
      </div>
    );
  }

  const currentIdx = STEPS.indexOf(status);

  const icons = {
    Pending: Clock,
    Accepted: CheckCircle2,
    Processing: Package,
    Shipped: Truck,
    Delivered: CheckCircle2,
  };

  return (
    <div className="w-full py-2">
      <div className="grid grid-cols-5 gap-2 relative">
        {STEPS.map((step, idx) => {
          const Icon = icons[step];
          const done = idx <= currentIdx;
          const active = idx === currentIdx;
          return (
            <div key={step} className="flex flex-col items-center text-center relative">
              <div
                className={`h-9 w-9 rounded-full flex items-center justify-center border-2 transition-all ${
                  done
                    ? active
                      ? 'bg-agri-600 border-agri-600 text-white ring-4 ring-agri-100'
                      : 'bg-agri-100 border-agri-500 text-agri-700'
                    : 'bg-white border-[#dcd5c3] text-[#8ca094]'
                }`}
              >
                <Icon size={16} />
              </div>
              <span
                className={`text-[11px] mt-1.5 font-semibold ${
                  done ? 'text-agri-800' : 'text-[#8ca094]'
                }`}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderTracker;
