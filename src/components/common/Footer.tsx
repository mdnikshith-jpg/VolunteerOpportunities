import React from 'react';
import { HeartHandshake, Database, ShieldCheck, Github } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: string) => void;
  onOpenDbModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenDbModal }) => {
  return (
    <footer className="border-t border-slate-200/80 bg-slate-50/60 text-slate-600 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          
          {/* Brand & Purpose */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <span className="text-base font-bold text-slate-900">
                Volunteer<span className="text-emerald-600">Connect</span>
              </span>
            </div>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed">
              A centralized web platform connecting NGOs and volunteers. NGOs publish verified civic opportunities, while volunteers discover events, register with capacity enforcement, and coordinate community participation.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <button
                onClick={onOpenDbModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Database className="w-3.5 h-3.5 text-emerald-600" />
                View Supabase / PostgreSQL Schema & RLS
              </button>
            </div>
          </div>

          {/* Platform Navigation */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
              Platform Navigation
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  onClick={() => onNavigate('home')}
                  className="hover:text-emerald-600 transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('opportunities')}
                  className="hover:text-emerald-600 transition-colors cursor-pointer"
                >
                  Browse Opportunities
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('how-it-works')}
                  className="hover:text-emerald-600 transition-colors cursor-pointer"
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('about')}
                  className="hover:text-emerald-600 transition-colors cursor-pointer"
                >
                  About Platform
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('contact')}
                  className="hover:text-emerald-600 transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Architecture & Roles */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
              System Roles
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  onClick={() => onNavigate('signup')}
                  className="text-slate-600 hover:text-emerald-600 transition-colors cursor-pointer"
                >
                  Join as Volunteer
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('signup')}
                  className="text-slate-600 hover:text-emerald-600 transition-colors cursor-pointer"
                >
                  Register an NGO
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('login')}
                  className="text-slate-600 hover:text-emerald-600 transition-colors cursor-pointer"
                >
                  Account Login
                </button>
              </li>
              <li className="pt-2 text-xs text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Enforced by PostgreSQL Row Level Security (RLS)</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Disclaimer */}
        <div className="mt-10 pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} VolunteerConnect. Academic Engineering Project. Demonstrable full-stack application.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-[11px] font-medium">
              Academic Demonstration • Sample NGOs clearly marked
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
