import { Icon } from "@iconify/react";
import type { ReactNode } from "react";

interface TeamModalProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  classname?: string;
  height?: string;
  loading?: boolean;
}

const CustomModal: React.FC<TeamModalProps> = ({
  title,
  isOpen,
  onClose,
  children,
  classname = "max-w-md",
  height = "auto",
  loading = false,
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-gray-600/70 dark:bg-gray-900/80 flex items-center justify-center z-50">
      <div
        className={`bg-white dark:bg-gray-800 rounded-xl py-3 px-4 sm:py-4 sm:px-7 w-full border border-gray-200 dark:border-gray-500 ${classname}`}
        style={{ height }}
      >
        <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-gray-500 mb-3">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <Icon icon="material-symbols:close" className="h-6 w-6" />
          </button>
        </div>

        {loading ? (
          <div className="h-full flex justify-center items-center pb-5">
            <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-10"></div>
          </div>
        ) : (
          <div className="max-h-[calc(100vh-100px)] h-[calc(100%-50px)] overflow-auto">
            {children}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomModal;
