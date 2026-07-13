import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
// import ChangePasswordModal from "../common/ChangePasswordModal";
import { useTheme } from "../contexts/ThemeContext";
import ConfirmationModal from "../components/ConfirmationModal";
import { enqueueSnackbar } from "notistack";
import { Icon } from "@iconify/react";
import { useTailorContext } from "../contexts/TailorContext";

interface HeaderProps {
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
  onLogout?: () => void;
  currentSection: string;
  onSectionChange: (section: string) => void;
}

const sectionTitles: Record<string, string> = {
  dashboard: "Dashboard",
  customers: "Customers",
  "add-customer": "Add Customer",
  "edit-customer": "Edit Customer",
  "customer-detail": "Customer Detail",
  orders: "Orders",
  "add-order": "Add Order",
  "order-detail": "Order Detail",
  "edit-order": "Edit Order",
  profile: "Profile",
};

const breadcrumbPaths: Record<string, string[]> = {
  dashboard: ["Dashboard"],
  customers: ["Dashboard", "Customers"],
  "add-customer": ["Dashboard", "Customers", "Add Customer"],
  "edit-customer": ["Dashboard", "Customers", "Edit Customer"],
  "customer-detail": ["Dashboard", "Customers", "Customer Detail"],
  orders: ["Dashboard", "Orders"],
  "add-order": ["Dashboard", "Orders", "Add Order"],
  "edit-order": ["Dashboard", "Orders", "Edit Order"],
  "order-detail": ["Dashboard", "Orders", "Order Detail"],
  profile: ["Dashboard", "Profile"],
};

export default function Header({
  onToggleSidebar,
  isSidebarOpen,
  currentSection,
  onSectionChange,
}: HeaderProps) {
  const {tailorDetail} = useTailorContext();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [isBtnLoading, setIsBtnLoading] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const userMenuRef = useRef<HTMLDivElement>(null);

  const currentTitle = sectionTitles[currentSection] || "Dashboard";
  const breadcrumbs = breadcrumbPaths[currentSection] || ["Dashboard"];

  const handleSignOutClick = () => {
    setShowUserMenu(false);
    setShowSignOutModal(true);
  };

  const handleConfirmSignOut = async () => {
    setIsBtnLoading(true);
    if (true) {
      localStorage.removeItem("token");
      localStorage.removeItem("tailor");
      navigate("/login");
      setShowSignOutModal(false);
      setIsBtnLoading(false);
      enqueueSnackbar("Logout successfully", { variant: "success" });
    } else {
      enqueueSnackbar("Can not logout", { variant: "error" });
    }
  };

  return (
    <header className="bg-white h-[65px] dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-1">
      <div className="flex items-center justify-between">
        {/* Left Section */}
        <div className="flex items-center min-w-0 flex-1">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors mr-2"
          >
            <Icon
              icon={isSidebarOpen ? "lucide:x" : "lucide:menu"}
              className="h-5 w-5 text-gray-600 dark:text-gray-300"
            />
          </button>

          <div className="min-w-0 flex-1">
            {/* Title - Hide on small screens, show abbreviated on medium */}
            <h1 className="lg:ms-[5px] text-lg sm:text-xl font-semibold text-gray-900 dark:text-white truncate">
              <span className="hidden sm:inline">{currentTitle}</span>
              <span className="sm:hidden">
                {currentTitle.length > 16
                  ? currentTitle.substring(0, 16) + "..."
                  : currentTitle}
              </span>
            </h1>

            {/* Breadcrumbs - Hide on mobile, show on tablet+ */}
            {/* Breadcrumbs - Responsive with different layouts */}
            <nav className="flex items-center space-x-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0">
              {/* Mobile: Show only "Dashboard > Current" */}
              <div className="flex items-center space-x-1 sm:hidden">
                {breadcrumbs.length > 1 && (
                  <>
                    <span>Dashboard</span>
                    <Icon icon="lucide:chevron-right" className="h-2 w-2" />
                    <span className="text-primary-600 dark:text-primary-400 font-medium">
                      {breadcrumbs[breadcrumbs.length - 1].length > 12
                        ? breadcrumbs[breadcrumbs.length - 1].substring(0, 12) +
                        "..."
                        : breadcrumbs[breadcrumbs.length - 1]}
                    </span>
                  </>
                )}
                {breadcrumbs.length === 1 && (
                  <span className="text-primary-600 dark:text-primary-400 font-medium">
                    {breadcrumbs[0]}
                  </span>
                )}
              </div>

              {/* Desktop: Show full breadcrumbs */}
              <div className="hidden ps-[5px] sm:flex items-center space-x-1">
                {breadcrumbs.map((crumb, index) => (
                  <React.Fragment key={index}>
                    {index > 0 && (
                      <Icon icon="lucide:chevron-right" className="h-3 w-3" />
                    )}
                    <span
                      className={
                        index === breadcrumbs.length - 1
                          ? "text-primary-600 dark:text-primary-400 font-medium"
                          : ""
                      }
                    >
                      {crumb}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            </nav>
          </div>
        </div>

        {/* Right Section - Responsive */}
        <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-4">
          {/* Theme Toggle - Show on all screens */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <Icon
              icon={isDark ? "lucide:sun" : "lucide:moon"}
              className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600 dark:text-gray-300"
            />
          </button>
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-2 sm:space-x-3 p-1 sm:p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              {/* Avatar wrapper (relative) */}
              <div className="relative">

                <img
                  src={"/profile-dummy.png"}
                  alt="User avatar"
                  className="w-6 h-6 sm:w-8 sm:h-8 rounded-full"
                />
              </div>

              <div className="hidden md:block text-left capitalize truncate max-w-[130px]">
                {tailorDetail?.username}
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {"Tailor Master"}
                </p>
              </div>
            </button>
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                <div className="px-2">
                  <div className="border-b border-gray-200 dark:border-gray-700 pb-2 px-3 pt-2 truncate capitalize">
                    {tailorDetail?.username}
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {"Tailor Master"}
                    </p>
                  </div>
                </div>
                <div className="p-2">
                  <button
                    onClick={() => {

                      onSectionChange("profile");
                    }}
                    className="flex items-center w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                  >
                    <Icon
                      icon="lucide:user"
                      className="h-4 w-4 mr-3 text-gray-500 dark:text-gray-400"
                    />
                    Profile
                  </button>

                  {/* 
                        <button
                          onClick={() => {
                            setShowUserMenu(!showUserMenu);
                            onSectionChange("billing-history");
                          }}
                          className="flex items-center w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                        >
                          <Icon
  icon="lucide:receipt"
  className="h-4 w-4 mr-3 text-gray-500 dark:text-gray-400"
/>Billing History
                        </button> */}
                  {/* <button
                      onClick={() => {
                        setShowUserMenu(!showUserMenu);
                        setShowChangePassModal(true);
                      }}
                      className="flex items-center w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                    >
                      <Icon
  icon="lucide:key-round"
  className="h-4 w-4 mr-3 text-gray-500 dark:text-gray-400"
/>Change Password
                    </button> */}

                  <button
                    onClick={handleSignOutClick}
                    className="flex items-center w-full px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                  >
                    <Icon icon="lucide:log-out" className="h-4 w-4 mr-3" />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* <ChangePasswordModal
        isOpen={showChangePassModal}
        onClose={() => setShowChangePassModal(false)}
        onConfirm={() => {
          // Implement password change confirmation logic here
          setShowChangePassModal(false);
        }}
        message="Please enter your new password below."
        title="Change Password"
      /> */}

      <ConfirmationModal
        isOpen={showSignOutModal}
        isLoading={isBtnLoading}
        onClose={() => setShowSignOutModal(false)}
        onConfirm={handleConfirmSignOut}
        title="Sign Out"
        message="Are you sure you want to sign out? You will need to log in again to access your account."
        confirmText="Sign Out"
        cancelText="Cancel"
        type="success"
        icon="lucide:log-out"
      />
    </header>
  );
}
