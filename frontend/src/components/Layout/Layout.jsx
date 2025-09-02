import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  Menu,
  X,
  Home,
  Heart,
  Plus,
  List,
  LogOut,
  User,
  Settings,
  Crown,
  Sparkles
} from 'lucide-react';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Add Donation', href: '/donations/add', icon: Plus },
    { name: 'All Donations', href: '/donations', icon: List },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (href) => {
    return location.pathname === href;
  };

  return (
    <div className="min-h-screen ganesh-pattern">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-40 lg:hidden ${sidebarOpen ? '' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <button
              className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-6 w-6 text-white" />
            </button>
          </div>
          <SidebarContent navigation={navigation} isActive={isActive} user={user} onLogout={handleLogout} />
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0">
        <SidebarContent navigation={navigation} isActive={isActive} user={user} onLogout={handleLogout} />
      </div>

      {/* Main content */}
      <div className="lg:pl-64 flex flex-col flex-1">
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex-shrink-0 flex h-16 sm:h-20 ganesh-header shadow-2xl">
          <button
            className="px-3 sm:px-4 border-r border-orange-400 text-orange-100 hover:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-orange-300 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
          <div className="flex-1 px-3 sm:px-6 flex justify-between items-center">
            <div className="flex-1 flex items-center space-x-2 sm:space-x-4">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div className="h-8 w-8 sm:h-12 sm:w-12 bg-white bg-opacity-20 rounded-lg sm:rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <Crown className="h-5 w-5 sm:h-7 sm:w-7 text-yellow-200" />
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-xl sm:text-2xl font-bold text-white">
                    Balapur Ganesh Utsav Samithi
                  </h1>
                  <p className="text-orange-100 text-xs sm:text-sm font-medium">Donation Management System</p>
                </div>
                <div className="sm:hidden">
                  <h1 className="text-sm font-bold text-white">
                    Balapur Ganesh
                  </h1>
                  <p className="text-orange-100 text-xs font-medium">Donation Portal</p>
                </div>
              </div>
            </div>
            <div className="ml-2 sm:ml-4 flex items-center space-x-2 sm:space-x-6">
              <div className="hidden sm:flex items-center space-x-2 bg-white bg-opacity-10 rounded-xl px-4 py-2 backdrop-blur-sm">
                <Sparkles className="h-5 w-5 text-yellow-200" />
                <div className="text-sm text-white">
                  Welcome, <span className="font-semibold">{user?.full_name}</span>
                </div>
              </div>
              <div className="sm:hidden flex items-center bg-white bg-opacity-10 rounded-lg px-2 py-1 backdrop-blur-sm">
                <User className="h-4 w-4 text-yellow-200" />
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1">
          <div className="py-4 sm:py-8">
            <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

const SidebarContent = ({ navigation, isActive, user, onLogout }) => {
  return (
    <div className="flex-1 flex flex-col min-h-0 bg-gradient-to-b from-white to-orange-50 border-r-2 border-orange-200 shadow-xl">
      {/* Logo */}
      <div className="flex-1 flex flex-col pt-4 sm:pt-6 pb-4 overflow-y-auto">
        <div className="flex items-center flex-shrink-0 px-4 sm:px-6 mb-6 sm:mb-10">
          <div className="h-10 w-10 sm:h-14 sm:w-14 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg">
            <Crown className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-100" />
          </div>
          <div className="ml-3 sm:ml-4">
            <h2 className="text-base sm:text-xl font-bold text-gray-900">
              Balapur Ganesh
            </h2>
            <p className="text-xs sm:text-sm font-medium text-orange-600">Utsav Samithi</p>
            <p className="text-xs text-gray-500">Donation Portal</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-4 sm:mt-6 flex-1 px-3 sm:px-4 space-y-1 sm:space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.name}
                href={item.href}
                className={`${
                  isActive(item.href)
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg transform scale-105'
                    : 'text-gray-700 hover:bg-gradient-to-r hover:from-orange-100 hover:to-red-100 hover:text-orange-800'
                } group flex items-center px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-xl transition-all duration-300 hover:shadow-md`}
                onClick={(e) => {
                  e.preventDefault();
                  window.location.href = item.href;
                }}
              >
                <Icon
                  className={`${
                    isActive(item.href) ? 'text-yellow-200' : 'text-orange-500 group-hover:text-orange-600'
                  } mr-3 sm:mr-4 flex-shrink-0 h-4 w-4 sm:h-6 sm:w-6`}
                />
                {item.name}
              </a>
            );
          })}
        </nav>
      </div>

      {/* User section */}
      <div className="flex-shrink-0 flex border-t-2 border-orange-200 p-4 sm:p-8 bg-gradient-to-r from-orange-50 to-red-50">
        <div className="flex-shrink-0 w-full group block">
          <div className="flex items-center">
            <div className="h-8 w-8 sm:h-12 sm:w-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg">
              <User className="h-4 w-4 sm:h-6 sm:w-6 text-white" />
            </div>
            <div className="ml-3 sm:ml-4 flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-bold text-gray-800 group-hover:text-gray-900 truncate">
                {user?.full_name}
              </p>
              <p className="text-xs font-medium text-orange-600 group-hover:text-orange-700 truncate">
                {user?.email}
              </p>
              <p className="text-xs text-gray-500">Administrator</p>
            </div>
            <button
              onClick={onLogout}
              className="ml-2 sm:ml-3 p-1 sm:p-2 rounded-lg sm:rounded-xl text-gray-500 hover:text-red-600 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-300 transition-all duration-200"
              title="Logout"
            >
              <LogOut className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Layout;