import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  ShoppingCart,
  MapPin,
  User,
  MessageSquareWarning,
  Home,
  Store,
  Citrus,
  HeartHandshake,
  ShieldCheck,
  Tractor,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDashboardRouteByRole } from '../services/agriService';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  if (!user) return null;

  const dashboardPath = getDashboardRouteByRole(user.role);

  const roleIcons = {
    Farmer: Tractor,
    Customer: LayoutDashboard,
    'Agricultural Shop': Store,
    'Juice Business': Citrus,
    Goshala: HeartHandshake,
    Landowner: MapPin,
    Admin: ShieldCheck,
  };

  const RoleIcon = roleIcons[user.role] || LayoutDashboard;

  const links = [
    { name: `${user.role} Hub`, path: dashboardPath, icon: RoleIcon },
    { name: 'Marketplace', path: '/marketplace', icon: ShoppingBag },
    { name: 'Land Leasing', path: '/lands', icon: MapPin },
    ...(user.role !== 'Landowner'
      ? [{ name: 'My Cart', path: '/cart', icon: ShoppingCart }]
      : []),
    { name: 'Complaints & Support', path: '/complaints', icon: MessageSquareWarning },
    { name: 'My Profile', path: '/profile', icon: User },
    { name: 'Public Home', path: '/', icon: Home },
  ];

  return (
    <aside
      className={`fixed md:sticky top-[72px] left-0 h-[calc(100vh-72px)] w-64 bg-white border-r border-[#e6e1d3] transition-transform duration-300 z-30 md:translate-x-0 ${
        isOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'
      }`}
    >
      <div className="p-5 flex flex-col h-full justify-between overflow-y-auto">
        <div className="space-y-6">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-agri-50 to-[#f8f5ec] border border-agri-200/70">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-agri-600 text-white flex items-center justify-center font-bold shrink-0">
                {user.name?.[0]?.toUpperCase() || 'A'}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1c2b22] truncate">{user.name}</p>
                <p className="text-xs font-semibold text-agri-700 truncate">{user.role}</p>
              </div>
            </div>
            {user.businessName && (
              <p className="text-xs text-[#4b6355] mt-2 truncate border-t border-agri-200/60 pt-2">
                {user.businessName}
              </p>
            )}
          </div>

          <div>
            <span className="text-[11px] font-bold text-[#648270] uppercase tracking-widest px-3 block mb-2.5">
              Navigation
            </span>
            <nav className="space-y-1">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    end={link.path === '/'}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                        isActive
                          ? 'bg-agri-600 text-white shadow-sm shadow-agri-700/20'
                          : 'text-[#395243] hover:bg-agri-50 hover:text-agri-800'
                      }`
                    }
                  >
                    <Icon size={18} />
                    <span>{link.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="border-t border-[#efeade] pt-4 text-xs text-[#648270] px-2">
          <p className="font-semibold text-[#395243] truncate">{user.email}</p>
          <p className="mt-0.5">{user.phone}</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
