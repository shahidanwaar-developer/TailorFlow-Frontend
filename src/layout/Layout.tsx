import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { Outlet } from "react-router-dom";

interface LayoutProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  onLogout?: () => void;
  onClose?: () => void;
}

export default function WebLayout({
  activeSection,
  onSectionChange,
  onLogout,
}: LayoutProps) {

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Sidebar
        activeSection={activeSection}
        onSectionChange={onSectionChange}
        isOpen={isSidebarOpen}
        onClose={toggleSidebar}
      />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
        <Header
          onToggleSidebar={toggleSidebar}
          isSidebarOpen={isSidebarOpen}
          onLogout={onLogout}
          onSectionChange={onSectionChange}
          currentSection={activeSection}
        />

        <main className="flex-1 overflow-auto p-5 py-3 bg-gray-50 dark:bg-gray-900">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
