import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dataService } from '../../services/dataService';
import { Registration, Opportunity } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Skeleton } from '../../components/common/Skeleton';
import { 
  CalendarCheck2, 
  Clock, 
  MapPin, 
  Building2, 
  Sparkles, 
  ArrowRight, 
  Compass, 
  Calendar,
  AlertCircle,
  Award,
  ClipboardCheck
} from 'lucide-react';

interface VolunteerDashboardPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const VolunteerDashboardPage: React.FC<VolunteerDashboardPageProps> = ({ onNavigate }) => {
  const { user, volunteerProfile } = useAuth();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [attendanceSummary, setAttendanceSummary] = useState<{ total_hours_logged: number; total_events_attended: number; attendance_rate: number } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (!user) return;
      setIsLoading(true);
      const [regs, att] = await Promise.all([
        dataService.getVolunteerRegistrations(user.id),
        dataService.getVolunteerAttendanceHistory(user.id)
      ]);
      setRegistrations(regs);
      setAttendanceSummary(att);
      setIsLoading(false);
    }
    loadData();
  }, [user?.id]);

  const activeRegistrations = registrations.filter(r => r.status === 'REGISTERED');
  const cancelledRegistrations = registrations.filter(r => r.status === 'CANCELLED');

  return (
    <div className="space-y-8">
      
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-emerald-50 via-teal-50/40 to-slate-50 border border-emerald-100">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            Volunteer Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Welcome back, {user?.full_name}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Track your upcoming community activities and explore open NGO opportunities.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => onNavigate('opportunities')}
          leftIcon={<Compass className="w-4 h-4" />}
          className="shrink-0"
        >
          Explore Opportunities
        </Button>
      </div>

      {/* Metric Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Active Registrations
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            {isLoading ? <Skeleton className="h-8 w-16" /> : activeRegistrations.length}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Confirmed upcoming</p>
        </Card>

        <Card className="p-5 border-emerald-200/80 bg-emerald-50/20">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-800 uppercase tracking-wider">
            <span>Verified Hours</span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-2">
            {isLoading ? <Skeleton className="h-8 w-16" /> : `${attendanceSummary?.total_hours_logged.toFixed(1) || '0.0'}h`}
          </div>
          <p className="text-[11px] text-emerald-700 font-medium mt-1">
            {attendanceSummary?.total_events_attended || 0} events attended
          </p>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Attendance Rate
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-blue-700 mt-2">
            {isLoading ? <Skeleton className="h-8 w-16" /> : `${attendanceSummary?.attendance_rate || 100}%`}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Reliability score</p>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Attendance Records
            </span>
            <p className="text-[11px] text-slate-500 mt-1">View official service certificate & transcripts</p>
          </div>
          <button
            onClick={() => onNavigate('volunteer-attendance')}
            className="mt-3 text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
          >
            <span>View Attendance Log</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </Card>
      </div>

      {/* Upcoming Commitments Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CalendarCheck2 className="w-5 h-5 text-emerald-600" />
            <span>My Upcoming Activities</span>
          </h2>
          <button
            onClick={() => onNavigate('volunteer-registrations')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
          >
            Manage All ({registrations.length}) &rarr;
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full" count={2} />
          </div>
        ) : activeRegistrations.length === 0 ? (
          <Card className="p-8 text-center bg-slate-50/50 border-dashed">
            <Calendar className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <h4 className="text-sm font-bold text-slate-800 mb-1">No Active Registrations</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
              You haven't registered for any upcoming activities yet. Explore available opportunities to join community projects.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('opportunities')}
              leftIcon={<Compass className="w-4 h-4" />}
            >
              Browse Open Opportunities
            </Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {activeRegistrations.slice(0, 3).map(reg => {
              const opp = reg.opportunity;
              if (!opp) return null;
              return (
                <div
                  key={reg.id}
                  className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-300 transition-colors"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <StatusBadge status="REGISTERED" size="sm" />
                      <span className="text-xs font-semibold text-slate-500">
                        {opp.category}
                      </span>
                    </div>

                    <h3 
                      onClick={() => onNavigate('opportunity-details', { id: opp.id })}
                      className="text-base font-bold text-slate-900 truncate hover:text-emerald-700 cursor-pointer"
                    >
                      {opp.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        <strong className="text-slate-700 font-semibold">{opp.ngo_name}</strong>
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {opp.event_date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {opp.start_time} - {opp.end_time}
                      </span>
                      <span className="flex items-center gap-1 truncate">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {opp.location}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onNavigate('opportunity-details', { id: opp.id })}
                    >
                      View Details
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onNavigate('volunteer-registrations')}
                    >
                      Manage
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Skills & Profile Overview */}
      {volunteerProfile && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Your Volunteer Profile</h3>
            <button
              onClick={() => onNavigate('volunteer-profile')}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
            >
              Edit Profile &rarr;
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Recorded Skills
              </span>
              <div className="flex flex-wrap gap-1.5">
                {volunteerProfile.skills && volunteerProfile.skills.length > 0 ? (
                  volunteerProfile.skills.map(s => (
                    <span key={s} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-400">No skills added yet.</span>
                )}
              </div>
            </div>

            <div>
              <span className="font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Causes of Interest
              </span>
              <div className="flex flex-wrap gap-1.5">
                {volunteerProfile.interests && volunteerProfile.interests.length > 0 ? (
                  volunteerProfile.interests.map(i => (
                    <span key={i} className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-medium border border-emerald-200">
                      {i}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-400">No interests selected.</span>
                )}
              </div>
            </div>
          </div>
        </Card>
      )}

    </div>
  );
};
