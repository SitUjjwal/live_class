import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Home, 
  BookOpen, 
  Users, 
  Plus, 
  Calendar,
  Video,
  Settings,
  User,
  BarChart3,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(true);

  const isActive = (path) => {
    return location.pathname === path;
  };

  const navigation = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: Home,
      show: true
    },
    {
      name: 'My Classes',
      href: '/classes',
      icon: BookOpen,
      show: true
    },
    {
      name: 'Create Class',
      href: '/create-class',
      icon: Plus,
      show: user?.role === 'teacher'
    },
    {
      name: 'Schedule',
      href: '/schedule',
      icon: Calendar,
      show: true
    },
    {
      name: 'Teachers',
      href: '/teachers',
      icon: Users,
      show: user?.role === 'student'
    },
    {
      name: 'Students',
      href: '/students',
      icon: Users,
      show: user?.role === 'teacher'
    },
    {
      name: 'Analytics',
      href: '/analytics',
      icon: BarChart3,
      show: user?.role === 'teacher'
    },
    {
      name: 'Profile',
      href: '/profile',
      icon: User,
      show: true
    },
    {
      name: 'Settings',
      href: '/settings',
      icon: Settings,
      path: '/settings', // added path property
      show: true
    }
  ];

  return (
    <div className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-gradient-to-b from-primary-900 to-secondary-900 shadow-lg border-r border-secondary-700 transition-all duration-300 z-40 ${
      isOpen ? 'w-64' : 'w-16'
    }`}>
      <div className="flex flex-col h-full">
        {/* Toggle Button */}
        <div className="flex justify-end p-2">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            {isOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        {/* User Info */}
        <div className="p-4 border-t border-secondary-700">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-accent-500/20 rounded-full flex items-center justify-center">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <User className="w-4 h-4 text-accent-400" />
              )}
            </div>
            {isOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-white/60 truncate">
                  {user?.role}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navigation.map((item) => {
            if (!item.show) return null;
            
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center space-x-3 w-full p-3 rounded-lg transition-colors ${
                  location.pathname === item.href
                    ? 'bg-accent-500/20 text-accent-400 border-r-2 border-accent-500'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {isOpen && <span className="ml-3">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Quick Actions */}
        {user?.role === 'teacher' && isOpen && (
          <div className="p-4 border-t border-secondary-700">
            <Link
              to="/create-class"
              className="flex items-center justify-center w-full px-4 py-2 text-sm font-medium text-white bg-accent-600 rounded-lg hover:bg-accent-700 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create New Class
            </Link>
          </div>
        )}

        {/* Live Classes Indicator */}
        <div className="p-4 border-t border-secondary-700">
          <div className="flex items-center space-x-2 text-sm">
            <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
            {isOpen && <span className="text-white/60">Live Classes: 3</span>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
