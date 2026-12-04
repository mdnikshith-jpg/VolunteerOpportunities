import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from './Button';
import { StatusBadge } from './StatusBadge';
import { 
  HeartHandshake, 
  Menu, 
  X, 
  User, 
  LogOut, 
  LayoutDashboard, 
  CalendarCheck2, 
  PlusCircle, 
  Database,
  Building2,
  ChevronDown,
  ClipboardCheck
} from 'lucide-react';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string, params?: any) => void;
  onOpenDbModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate, onOpenDbModal }) => {
  const { user, ngoProfile, isAuthenticated, logout, switchDemoUser } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'opportunities', label: 'Opportunities' },
    { id: 'attendance', label: 'Attendance' },
    { id: 'how-it-works', label: 'How It Works' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleNavClick = (pageId: string) => {
    onNavigate(pageId);
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">
          
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              id="nav-brand-logo"
              onClick={() => handleNavClick('home')}
              className="flex items-center gap-2.5 focus:outline-none group text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs group-hover:bg-emerald-700 transition-colors">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-slate-900 block leading-tight">
                  Volunteer<span className="text-emerald-600">Connect</span>
                </span>
                <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-400 block -mt-0.5">
                  NGO Management System
                </span>
              </div>
            </button>

            {/* Database Status Badge (Clickable for academic review / viva) */}
            <button
              id="nav-db-status-badge"
              onClick={onOpenDbModal}
              title="Click to view local relational schema, ACID constraints, and transaction audit logs"
              className="hidden md:inline-flex items-center gap-1.5 ml-2 px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-emerald-600" />
              <span>Local Database</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navLinks.map(link => {
              const isActive = currentPage === link.id;
              return (
                <button
                  key={link.id}
                  id={`nav-link-${link.id}`}
                  onClick={() => handleNavClick(link.id)}
                  className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'text-emerald-700 bg-emerald-50/70 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Area */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  id="nav-user-menu-btn"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2.5 p-1.5 pl-3 rounded-full border border-slate-200 hover:border-slate-300 bg-slate-50/80 transition-all cursor-pointer"
                >
                  <div className="text-left hidden lg:block">
                    <div className="text-xs font-semibold text-slate-900 leading-tight">
                      {user.full_name}
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1">
                      <span>{user.role}</span>
                      {user.role === 'NGO' && ngoProfile?.is_verified && (
                        <span className="text-emerald-600 font-semibold">• Verified</span>
                      )}
                    </div>
                  </div>
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.full_name}
                      className="w-8 h-8 rounded-full object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
                      {user.full_name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <ChevronDown className="w-4 h-4 text-slate-400 mr-1" />
                </button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <div
                    id="nav-user-dropdown"
                    className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-slate-200 shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150"
                  >
                    <div className="p-3 border-b border-slate-100 mb-1">
                      <p className="text-sm font-semibold text-slate-900 leading-tight">{user.full_name}</p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{user.email}</p>
                      <div className="mt-2 flex items-center gap-1.5">
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-slate-100 text-slate-700 uppercase">
                          {user.role}
                        </span>
                        {user.role === 'NGO' && ngoProfile?.is_verified && (
                          <StatusBadge status="VERIFIED_NGO" size="sm" />
                        )}
                      </div>
                    </div>

                    {user.role === 'VOLUNTEER' ? (
                      <>
                        <button
                          onClick={() => handleNavClick('volunteer-dashboard')}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                        >
                          <LayoutDashboard className="w-4 h-4 text-slate-400" />
                          Volunteer Dashboard
                        </button>
                        <button
                          onClick={() => handleNavClick('volunteer-registrations')}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                        >
                          <CalendarCheck2 className="w-4 h-4 text-slate-400" />
                          My Registrations
                        </button>
                        <button
                          onClick={() => handleNavClick('volunteer-attendance')}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                        >
                          <ClipboardCheck className="w-4 h-4 text-emerald-600" />
                          My Attendance & Hours
                        </button>
                        <button
                          onClick={() => handleNavClick('volunteer-profile')}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                        >
                          <User className="w-4 h-4 text-slate-400" />
                          Volunteer Profile
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleNavClick('ngo-dashboard')}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                        >
                          <LayoutDashboard className="w-4 h-4 text-slate-400" />
                          NGO Dashboard
                        </button>
                        <button
                          onClick={() => handleNavClick('ngo-attendance')}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                        >
                          <ClipboardCheck className="w-4 h-4 text-emerald-600" />
                          Attendance & Records
                        </button>
                        <button
                          onClick={() => handleNavClick('ngo-create-opportunity')}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                        >
                          <PlusCircle className="w-4 h-4 text-slate-400" />
                          Create Opportunity
                        </button>
                        <button
                          onClick={() => handleNavClick('ngo-profile')}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                        >
                          <Building2 className="w-4 h-4 text-slate-400" />
                          NGO Profile & Verification
                        </button>
                      </>
                    )}

                    <div className="border-t border-slate-100 mt-2 pt-2">
                      <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Quick Demo Switcher
                      </div>
                      <button
                        onClick={() => {
                          switchDemoUser('VOLUNTEER', 'alex.rivera@example.com');
                          setIsUserMenuOpen(false);
                          handleNavClick('volunteer-dashboard');
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        Switch to Alex Rivera (Volunteer)
                      </button>
                      <button
                        onClick={() => {
                          switchDemoUser('NGO', 'contact@greenroots.org');
                          setIsUserMenuOpen(false);
                          handleNavClick('ngo-dashboard');
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        Switch to GreenRoots (Verified NGO)
                      </button>
                    </div>

                    <div className="border-t border-slate-100 mt-2 pt-1">
                      <button
                        id="nav-logout-btn"
                        onClick={() => {
                          logout();
                          setIsUserMenuOpen(false);
                          handleNavClick('home');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Log Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Button
                  id="nav-login-btn"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleNavClick('login')}
                >
                  Log In
                </Button>
                <Button
                  id="nav-signup-btn"
                  variant="primary"
                  size="sm"
                  onClick={() => handleNavClick('signup')}
                >
                  Sign Up
                </Button>
              </div>
            )}
          </div>

          {/* Mobile menu toggle button */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={onOpenDbModal}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-xl"
              title="Database Status"
            >
              <Database className="w-5 h-5 text-emerald-600" />
            </button>
            <button
              id="mobile-menu-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div id="mobile-nav-menu" className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-6 space-y-2">
          {navLinks.map(link => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className={`block w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium ${
                currentPage === link.id
                  ? 'text-emerald-700 bg-emerald-50 font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {link.label}
            </button>
          ))}

          <div className="pt-4 border-t border-slate-100 space-y-2">
            {isAuthenticated && user ? (
              <>
                <div className="px-4 py-2 bg-slate-50 rounded-xl">
                  <p className="text-xs font-bold text-slate-900">{user.full_name}</p>
                  <p className="text-[11px] text-slate-500">{user.email} • {user.role}</p>
                </div>
                {user.role === 'VOLUNTEER' ? (
                  <>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => handleNavClick('volunteer-dashboard')}
                    >
                      <LayoutDashboard className="w-4 h-4 mr-2" /> Volunteer Dashboard
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => handleNavClick('volunteer-registrations')}
                    >
                      <CalendarCheck2 className="w-4 h-4 mr-2" /> My Registrations
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => handleNavClick('ngo-dashboard')}
                    >
                      <LayoutDashboard className="w-4 h-4 mr-2" /> NGO Dashboard
                    </Button>
                    <Button
                      variant="primary"
                      className="w-full justify-start"
                      onClick={() => handleNavClick('ngo-create-opportunity')}
                    >
                      <PlusCircle className="w-4 h-4 mr-2" /> Create Opportunity
                    </Button>
                  </>
                )}
                <Button
                  variant="ghost"
                  className="w-full justify-start text-rose-600"
                  onClick={() => {
                    logout();
                    handleNavClick('home');
                  }}
                >
                  <LogOut className="w-4 h-4 mr-2" /> Log Out
                </Button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Button variant="outline" onClick={() => handleNavClick('login')}>
                  Log In
                </Button>
                <Button variant="primary" onClick={() => handleNavClick('signup')}>
                  Sign Up
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
