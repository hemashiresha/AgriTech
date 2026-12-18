import React from 'react';
import { Sprout } from 'lucide-react';
import Button from './Button';

const EmptyState = ({
  title = 'No records found',
  description = 'Try adjusting your search filters or create a new entry.',
  actionText,
  onAction,
  icon: Icon = Sprout,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-10 bg-white rounded-2xl border border-dashed border-[#dcd5c3]">
      <div className="p-4 bg-agri-50 rounded-full text-agri-600 mb-4 ring-8 ring-agri-50/50">
        <Icon size={30} />
      </div>
      <h3 className="text-lg font-bold text-[#1c2b22] mb-1">{title}</h3>
      <p className="text-sm text-[#4b6355] max-w-sm mb-5 leading-relaxed">
        {description}
      </p>
      {actionText && onAction && (
        <Button onClick={onAction} size="sm">
          {actionText}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
