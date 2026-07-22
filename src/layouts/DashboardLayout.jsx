// DashboardLayout.jsx: Standard layouts for authenticated administration pages
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationService from '../services/notification.service';
import { 
  LayoutDashboard, 
  FolderKanban, 
  CheckSquare, 
  Users, 
  BarChart3, 
  Bell, 
  LogOut, 
  Menu, 
  X, 
  User, 
  Check
} from 'lucide-react';

const DashboardLayout = () => {
  const { user, logout, isAdmin, isManager } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notiOpen, setNotiOpen] = useState(false);

  // Fetch user notifications
  const fetchNotifications = async () => {
    try {
      const res = await NotificationService.list();
      if (res.success) {
        setNotifications(res.data);
        setUnreadCount(res.data.filter(n => !n.is_read).length);
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (id, e) => {
    e.stopPropagation();
    try {
      const res = await NotificationService.markAsRead(id);
      if (res.success) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['Admin', 'Manager', 'Developer'] },
    { name: 'Projects', path: '/projects', icon: FolderKanban, roles: ['Admin', 'Manager', 'Developer'] },
    { name: 'Tasks (Kanban)', path: '/tasks', icon: CheckSquare, roles: ['Admin', 'Manager', 'Developer'] },
    { name: 'User Management', path: '/users', icon: Users, roles: ['Admin'] },
    { name: 'Analytics Reports', path: '/reports', icon: BarChart3, roles: ['Admin', 'Manager'] },
  ];

  const activeItem = menuItems.find(item => location.pathname.startsWith(item.path)) || menuItems[0];

  return (
    <div className="min-h-screen flex bg-dark-500 text-slate-100">
      {/* SIDEBAR - DESKTOP */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-dark-400/90 border-r border-slate-700/30 flex flex-col transition-transform duration-300 md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-700/30 bg-dark-500/20">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center font-bold text-white shadow-accent">
              PH
            </div>
            <span className="font-bold text-lg tracking-wide bg-gradient-to-r from-white via-slate-200 to-brand-400 bg-clip-text text-transparent">
              ProjectHub
            </span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const isAccessible = item.roles.includes(user?.role_name);
            if (!isAccessible) return null;

            const isActive = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${isActive ? 'bg-brand-500 text-white shadow-accent' : 'text-slate-400 hover:bg-dark-300/40 hover:text-slate-100'}`}
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Card */}
        <div className="p-4 border-t border-slate-700/30 bg-dark-500/10">
          <div className="flex items-center space-x-3 p-2 rounded-xl bg-dark-300/20">
            <div className="w-10 h-10 rounded-full bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 font-bold uppercase shadow-inner">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate text-slate-100">{user?.full_name}</p>
              <p className="text-xs text-brand-400 font-medium truncate">{user?.role_name}</p>
            </div>
            <button 
              onClick={logout} 
              className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-dark-300/50 transition-colors"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* OVERLAY FOR MOBILE SIDEBAR */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)} 
          className="fixed inset-0 z-30 bg-black/50 md:hidden backdrop-blur-sm"
        />
      )}

      {/* MAIN CONTAINER */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        {/* HEADER */}
        <header className="h-16 sticky top-0 z-20 bg-dark-500/80 backdrop-blur-md border-b border-slate-700/20 px-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => setSidebarOpen(true)} 
              className="md:hidden text-slate-400 hover:text-slate-100 p-1.5 rounded-lg hover:bg-dark-300/40"
            >
              <Menu size={22} />
            </button>
            <h2 className="font-bold text-lg text-slate-100 hidden sm:block">
              {activeItem?.name}
            </h2>
          </div>

          <div className="flex items-center space-x-4">
            {/* NOTIFICATIONS DROPDOWN */}
            <div className="relative">
              <button 
                onClick={() => setNotiOpen(!notiOpen)}
                className="relative p-2 text-slate-400 hover:text-slate-100 hover:bg-dark-300/40 rounded-xl transition-all"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-[10px] font-bold text-white rounded-full flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notiOpen && (
                <>
                  <div onClick={() => setNotiOpen(false)} className="fixed inset-0 z-20" />
                  <div className="absolute right-0 mt-3 w-80 glass-card border border-slate-700/40 z-30 py-2 max-h-96 overflow-y-auto">
                    <div className="px-4 py-2 border-b border-slate-700/30 flex items-center justify-between">
                      <span className="font-semibold text-sm">Notifications</span>
                      {unreadCount > 0 && <span className="text-xs text-brand-400">{unreadCount} unread</span>}
                    </div>

                    {notifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-xs text-slate-500">
                        No notifications yet.
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-700/20">
                        {notifications.map((n) => (
                          <div 
                            key={n.id} 
                            className={`p-3 text-xs flex flex-col space-y-1 transition-colors hover:bg-dark-300/20 ${!n.is_read ? 'bg-brand-500/5' : ''}`}
                          >
                            <div className="flex items-start justify-between">
                              <span className="font-medium text-slate-200">{n.title}</span>
                              {!n.is_read && (
                                <button 
                                  onClick={(e) => handleMarkAsRead(n.id, e)}
                                  className="text-brand-400 hover:text-brand-300 p-0.5 rounded"
                                  title="Mark as read"
                                >
                                  <Check size={12} />
                                </button>
                              )}
                            </div>
                            <p className="text-slate-400 leading-relaxed">{n.message}</p>
                            <span className="text-[10px] text-slate-500 mt-1">
                              {new Date(n.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* QUICK PROFILE ICON */}
            <div 
              onClick={() => navigate('/profile')} 
              className="flex items-center space-x-2 cursor-pointer p-1 rounded-lg hover:bg-dark-300/30 transition-all"
            >
              <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center font-bold text-white text-sm uppercase">
                {user?.full_name?.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        {/* SCROLLABLE CONTENT BODY */}
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
