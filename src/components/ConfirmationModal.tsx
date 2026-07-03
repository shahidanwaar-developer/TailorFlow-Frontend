import { Icon } from '@iconify/react';
import React from 'react';

interface ConfirmationModalProps {
  isOpen: boolean;
  isLoading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'warning' | 'danger' | 'success' | 'info';
  icon?: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning',
  isLoading = false,
  icon
}) => {
  if (!isOpen) return null;

  const getTypeStyles = () => {
    switch (type) {
      case 'danger':
        return {
          iconColor: 'text-red-700',
          confirmButton: 'bg-red-700 hover:bg-red-600 focus:ring-red-500',
          defaultIcon: "lucide:triangle-alert",
        };
      case 'success':
        return {
          iconColor: 'text-primary-700',
          confirmButton: 'bg-primary-700 hover:bg-primary-600 focus:ring-primary-500',
          defaultIcon: "lucide:circle-check",
        };
      case 'info':
        return {
          iconColor: 'text-blue-700',
          confirmButton: 'bg-blue-700 hover:bg-blue-600 focus:ring-blue-500',
          defaultIcon: "lucide:info",
        };
      default: // warning
        return {
          iconColor: 'text-yellow-700',
          confirmButton: 'bg-yellow-700 hover:bg-yellow-600 focus:ring-yellow-500',
          defaultIcon: "lucide:circle-alert",
        };
    }
  };

  const styles = getTypeStyles();

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-2 transform transition-all">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className={`${styles.iconColor} flex-shrink-0`}>
                { <Icon icon={icon || styles.defaultIcon} className="w-6 h-6" />}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {title}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <Icon icon="lucide:x" className="w-5 h-5" />
            </button>
          </div>

          {/* Message */}
          <div className="mb-6">
            <p className="text-gray-600 dark:text-gray-200 leading-relaxed">
              {message}
            </p>
          </div>

          {/* Actions */}
          <div className="flex space-x-3 justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 border border-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className={`px-4 py-2 min-w-24 text-sm flex items-center justify-center font-medium text-white rounded-md focus:outline-none transition-colors ${styles.confirmButton}`}
            >
              {isLoading ? (
                <span className="w-4 h-4 text-center mx-auto border-2 border-white border-t-transparent rounded-full animate-spin "></span>
              ) : <>{confirmText}</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;