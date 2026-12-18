import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getDashboardRouteByRole } from '../services/agriService';
import AgriLogo from './AgriLogo';
import Button from './Button';
import {
  LogOut,
  Menu,
  X,
  ShoppingCart,
  LayoutDashboard,
  User as UserIcon,
} from 'lucide-react';

const Navbar = ({ onToggleSidebar, showSidebarToggle = false }) => {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold px-3 py-2 rounded-lg transition-colors ${
      isActive
        ? 'text-agri-700 bg-agri-50'
        : 'text-[#395243] hover:text-agri-700 hover:bg-agri-50/70'
    }`;

  return (
    <nav className="sticky top-0 z-40 agri-glass border-b border-[#e6e1d3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {showSidebarToggle && user && (
            <button
              onClick={onToggleSidebar}
              className="md:hidden text-[#395243] hover:text-agri-700 p-2 rounded-xl hover:bg-agri-50 transition-colors"
              aria-label="Toggle dashboard sidebar"
            >
              <Menu size={20} />
            </button>
          )}
          <Link to="/" className="shrink-0">
            <AgriLogo size="sm" />
          </Link>
        </div>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-1">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/marketplace" className={navLinkClass}>
            Marketplace
          </NavLink>
          <NavLink to="/lands" className={navLinkClass}>
            Land Leasing
          </NavLink>
          {user && (
            <NavLink to={getDashboardRouteByRole(user.role)} className={navLinkClass}>
              Dashboard
            </NavLink>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              {user.role !== 'Landowner' && (
                <Link
                  to="/cart"
                  className="relative p-2.5 rounded-xl bg-white border border-[#e6e1d3] text-agri-800 hover:bg-agri-50 transition-colors"
                  title="Shopping Cart"
                >
                  <ShoppingCart size={18} />
                  {cart.itemCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-agri-600 text-white text-[11px] font-bold flex items-center justify-center shadow">
                      {cart.itemCount}
                    </span>
                  )}
                </Link>
              )}

              <Link
                to={getDashboardRouteByRole(user.role)}
                className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-agri-50 border border-agri-200 text-agri-800 hover:bg-agri-100 transition-colors text-xs font-bold"
              >
                <LayoutDashboard size={14} />
                <span>{user.role}</span>
              </Link>

              <Link
                to="/profile"
                className="hidden lg:flex items-center gap-2 text-sm text-[#1c2b22] hover:text-agri-700 font-semibold px-2"
              >
                <div className="h-8 w-8 rounded-full bg-agri-600 text-white flex items-center justify-center text-xs font-bold">
                  {user.name?.[0]?.toUpperCase() || <UserIcon size={14} />}
                </div>
                <span className="max-w-[120px] truncate">{user.name}</span>
              </Link>

              <Button
                variant="secondary"
                size="sm"
                onClick={handleLogout}
                className="hidden sm:inline-flex"
              >
                <LogOut size={14} />
                <span>Logout</span>
              </Button>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2.5">
              <Link to="/login">
                <Button variant="outline" size="sm">
                  Login
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Get Started</Button>
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-[#395243] hover:bg-agri-50"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#e6e1d3] bg-white px-4 py-4 space-y-2 animate-fade-in">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-semibold text-[#1c2b22] hover:bg-agri-50"
          >
            Home
          </Link>
          <Link
            to="/marketplace"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-semibold text-[#1c2b22] hover:bg-agri-50"
          >
            Agricultural Marketplace
          </Link>
          <Link
            to="/lands"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-semibold text-[#1c2b22] hover:bg-agri-50"
          >
            Land Leasing
          </Link>
          {user ? (
            <>
              <Link
                to={getDashboardRouteByRole(user.role)}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-semibold text-agri-700 bg-agri-50"
              >
                {user.role} Dashboard
              </Link>
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-semibold text-[#1c2b22] hover:bg-agri-50"
              >
                My Profile
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                Logout
              </button>
            </>
          ) : (
            <div className="pt-2 flex gap-2">
              <Link to="/login" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full" size="sm">
                  Login
                </Button>
              </Link>
              <Link to="/register" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full" size="sm">
                  Register
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
