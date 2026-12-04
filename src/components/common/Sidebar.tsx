import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from './StatusBadge';
import {
  LayoutDashboard,
  Compass,
  CalendarCheck,
  User,
  Settings,
  LogOut,
  FolderKanban,
  PlusCircle,
  Users,
  Building2,
  CheckCircle2,
  ClipboardCheck,
} from 'lucide-react';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string, params?: any) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate }) => {
  const { user, ngoProfile, logout } = useAuth();

  if (!user) return null;

  const isVolunteer = user.role === 'VOLUNTEER';

  const volunteerItems = [
    { id: 'volunteer-dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'opportunities', label: 'Browse Opportunities', icon: <Compass className="w-5 h-5" /> },
    { id: 'volunteer-registrations', label: 'My Registrations', icon: <CalendarCheck className="w-5 h-5" /> },
    { id: 'volunteer-attendance', label: 'Attendance History', icon: <ClipboardCheck className="w-5 h-5" /> },
    { id: 'volunteer-profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
    { id: 'volunteer-settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  const ngoItems = [
    { id: 'ngo-dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'ngo-opportunities', label: 'Opportunities', icon: <FolderKanban className="w-5 h-5" /> },
    { id: 'ngo-create-opportunity', label: 'Create Opportunity', icon: <PlusCircle className="w-5 h-5" /> },
    { id: 'ngo-attendance', label: 'Attendance & Records', icon: <ClipboardCheck className="w-5 h-5" /> },
    { id: 'ngo-registrations', label: 'Registrations', icon: <CalendarCheck className="w-5 h-5" /> },
    { id: 'ngo-volunteers', label: 'Volunteers', icon: <Users className="w-5 h-5" /> },
    { id: 'ngo-profile', label: 'Profile', icon: <Building2 className="w-5 h-5" /> },
    { id: 'ngo-settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  const navItems = isVolunteer ? volunteerItems : ngoItems;

  return (
    <aside className="w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-slate-200 bg-white p-4 md:p-6 flex flex-col justify-between">
      <div className="space-y-6">
        {/* User Card */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
          <div className="flex items-center gap-3">
            {user.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user.full_name}
                className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm shrink-0">
                {user.full_name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-bold text-slate-900 truncate">{user.full_name}</h4>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                  {user.role}
                </span>
                {!isVolunteer && ngoProfile?.is_verified && (
                  <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>
            </div>
          </div>
          {!isVolunteer && ngoProfile && (
            <div className="mt-2.5 pt-2 border-t border-slate-200/60 text-[11px] text-slate-600 font-medium truncate">
              {ngoProfile.organization_name}
            </div>
          )}
        </div>

        {/* Navigation list */}
        <nav className="space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-3 py-1">
            {isVolunteer ? 'Volunteer Menu' : 'NGO Operations'}
          </div>
          {navItems.map(item => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-link-${item.id}`}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors text-left cursor-pointer ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                <span className={isActive ? 'text-emerald-600' : 'text-slate-400'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Logout button at bottom */}
      <div className="pt-6 border-t border-slate-100 mt-6">
        <button
          id="sidebar-logout-btn"
          onClick={() => {
            logout();
            onNavigate('home');
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors text-left cursor-pointer"
        >
          <LogOut className="w-5 h-5 text-rose-500" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
};
