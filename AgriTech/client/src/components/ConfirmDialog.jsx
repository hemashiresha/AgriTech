import React from 'react';
import Button from './Button';
import { AlertTriangle } from 'lucide-react';

const ConfirmDialog = ({
  isOpen,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  variant = 'danger',
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14532d]/40 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl border border-[#e6e1d3] p-6">
        <div className="flex items-center space-x-3 mb-3">
          <div className="p-2.5 rounded-xl bg-red-50 text-red-600">
            <AlertTriangle size={22} />
          </div>
          <h3 className="text-lg font-bold text-[#1c2b22]">{title}</h3>
        </div>
        <p className="text-sm text-[#4b6355] mb-6 leading-relaxed">{message}</p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onCancel} size="sm">
            {cancelText}
          </Button>
          <Button variant={variant} onClick={onConfirm} size="sm">
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
