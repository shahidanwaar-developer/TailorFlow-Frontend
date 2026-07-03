import { Icon } from "@iconify/react";
import { useState } from "react";

interface SidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: "lucide:bar-chart-3" },
  { id: "customers", label: "Customers", icon: "lucide:users" },
  { id: "add-customer", label: "Add Customer", icon: "lucide:user-plus" },
  { id: "orders", label: "Orders", icon: "lucide:shopping-cart" },
  { id: "add-order", label: "Add Order", icon: "mdi:cart-plus" },
  { id: "profile", label: "Profile", icon: "lucide:user" },
];

export default function Sidebar({
  activeSection,
  onSectionChange,
  isOpen,
  onClose,
}: SidebarProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [expandedSection, setExpandedSection] = useState("");

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-gray-600 dark:bg-gray-900 bg-opacity-50 dark:bg-opacity-75 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
        fixed left-0 top-0 h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 z-30 transition-all duration-300 ease-in-out shadow-xl
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:static lg:z-auto
        w-64
        flex flex-col
      `}
      >
        {/* Header */}
        <div className="px-4 h-[65px] py-3 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 flex-shrink-0">
          <div className="flex items-center">
            <img
              src="/logo-temp.png"
              alt="Logo"
              width="60%"
              className="flex dark:hidden"
              style={{ margin: "0px auto" }}
            />
            <img
              src="/logo-dark.png"
              alt="Logo"
              width="60%"
              className="hidden dark:flex"
              style={{ margin: "0px auto" }}
            />
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4">
          <div className="px-3 space-y-1">
            {menuItems.map((item) => {
              const isActive = activeSection === item.id;

              return (
                <div key={item.id} className="w-full">
                  <div
                    // ${(isActive && !hasChildren) || (hasChildren && item.children?.some((c) => c.id === activeSection))
                    className={`w-full flex flex-col items-center px-4 py-2 text-left rounded-xl transition-all duration-200 group relative
                        ${isActive
                        ? "bg-gradient-to-r from-primary-50 to-primary-50/50 dark:from-primary-900/30 dark:to-primary-900/30 text-primary-700 dark:text-primary-400 shadow-lg border border-primary-200 dark:border-primary-700"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:shadow-md border border-transparent"
                      }`}
                  >
                    <div
                      className="flex w-full items-center cursor-pointer"
                      onClick={() => {
                        onSectionChange(item.id);
                        if (window.innerWidth < 1024) {
                          onClose();
                        }
                      }}
                    >
                      {isActive && (
                        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-7 bg-primary-600 dark:bg-primary-400 rounded-r-full"></div>
                      )}
                      <div
                        className={`py-1 px-2 rounded-lg mr-3 transition-colors ${isActive
                          ? "bg-primary-100 dark:bg-primary-800/50"
                          : "bg-gray-100 dark:bg-gray-700 group-hover:bg-gray-200 dark:group-hover:bg-gray-600"
                          }`}
                      >
                        <Icon
                          icon={item.icon}
                          className={`h-4 w-4 ${isActive
                              ? "text-primary-700 dark:text-primary-400"
                              : "text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300"
                            }`}
                        />
                      </div>
                      <span className={`font-medium text-sm ${isActive ? "font-semibold" : ""}`}>
                        {item.label}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </nav>
        {/* {(trailEndObj?.remaining_days <= 2 && trailEndObj?.remaining_days >= 0) &&
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
            <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-700 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-orange-500 rounded-lg flex items-center justify-center">
                    <Zap className="h-3 w-3 text-white" />
                  </div>
                  <span className="text-sm font-semibold text-orange-900 dark:text-orange-200">
                    Free Access Ending
                  </span>
                </div>
                <span className="text-lg font-bold text-orange-900 dark:text-orange-200">
                  {trailEndObj?.remaining_days}
                </span>
              </div>
              <div className="">
                <div className="flex justify-between text-xs text-orange-700 dark:text-orange-300 mb-1">
                  <span>Days remaining</span>
                  <span>
                    {trailEndObj?.remaining_days} of {trailEndObj?.total_trial_days}
                  </span>
                </div>
                <div className="w-full bg-orange-200 dark:bg-orange-800 rounded-full h-2">
                  <div
                    className="bg-orange-500 dark:bg-orange-400 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${trailEndObj?.remaining_days * 100 / trailEndObj?.total_trial_days}%` }}
                  ></div>
                </div>
              </div>
              <button
                onClick={() => onSectionChange("subscription")}
                className="w-full mt-3 bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-3 rounded-lg transition-colors text-sm flex items-center justify-center space-x-1"
              >
                <Crown className="h-3 w-3" />
                <span>Upgrade</span>
              </button>
            </div>
          </div>}
        {inactiveCampaignSub?.subscription_renewal_date &&
          inactiveCampaignSub?.subscription_tag == "trial" && (calculateTrialDaysLeft(inactiveCampaignSub.subscription_renewal_date) !== 0) && (
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
              <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-orange-500 rounded-lg flex items-center justify-center">
                      <Zap className="h-3 w-3 text-white" />
                    </div>
                    <span className="text-sm font-semibold text-orange-900 dark:text-orange-200">
                      Free Trial
                    </span>
                  </div>
                  <span className="text-lg font-bold text-orange-900 dark:text-orange-200">
                    {calculateTrialDaysLeft(inactiveCampaignSub.subscription_renewal_date)}
                  </span>
                </div>

                <div className="">
                  <div className="flex justify-between text-xs text-orange-700 dark:text-orange-300 mb-1">
                    <span>Days remaining</span>
                    <span>
                      {calculateTrialDaysLeft(inactiveCampaignSub.subscription_renewal_date)} of {calculateTotalTrailDays()}
                    </span>
                  </div>
                  <div className="w-full bg-orange-200 dark:bg-orange-800 rounded-full h-2">
                    <div
                      className="bg-orange-500 dark:bg-orange-400 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${calculateTrialPercentage()}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          )} */}
      </div>
    </>
  );
}
