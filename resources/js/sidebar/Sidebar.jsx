import React, { useState } from 'react';
import { Menu, X, LayoutDashboard, FileText, LogIn, Settings, ChevronRight } from 'lucide-react';

export const Sidebar = ({ isOpen, onClose }) => {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/v1/cms/dashboard' },
    { id: 'booking', label: 'Booking', icon: FileText, path: '/v1/cms/booking' },
    { id: 'login', label: 'Login', icon: LogIn, path: '/v1/cms/login' },
  ];


  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-amber-50 via-orange-50 to-amber-50 transform transition-transform duration-300 ease-out z-50 lg:relative lg:translate-x-0 flex flex-col shadow-xl ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-20 px-6 border-b border-amber-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-600 to-orange-600 flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">D</span>
            </div>
            <div className="hidden sm:block">
              <p className="text-amber-900 font-bold text-sm">Dashboard</p>
              <p className="text-amber-700 text-xs">App</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-amber-700 hover:text-amber-900 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = path === item.path;

            return (
              <button
                key={item.id}
                onClick={() => {
                  onClose();
                  window.location.href = item.path;
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 group ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-600 to-orange-500 text-white shadow-md'
                    : 'text-amber-900 hover:bg-amber-100 hover:text-amber-950'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={20} className="flex-shrink-0" />
                  <span className="font-medium text-sm">{item.label}</span>
                </div>
                {isActive && (
                  <ChevronRight size={18} className="opacity-75" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-amber-200">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-amber-900 hover:bg-amber-100 hover:text-amber-950 transition-all duration-200 group">
            <Settings size={20} />
            <span className="font-medium text-sm">Settings</span>
          </button>
        </div>
      </div>
    </>
  );
};

// Main Layout Component
export const MainLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen bg-amber-50">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="h-16 bg-white border-b border-amber-200 flex items-center px-6 gap-4 shadow-sm">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden text-amber-900 hover:text-amber-950 transition-colors"
          >
            <Menu size={24} />
          </button>
          <h1 className="text-amber-950 font-bold text-lg hidden sm:block">Welcome</h1>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-6 bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
