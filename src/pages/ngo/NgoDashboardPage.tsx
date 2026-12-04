import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dataService } from '../../services/dataService';
import { Opportunity, Registration } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Skeleton } from '../../components/common/Skeleton';
import { 
  Building2, 
  FolderKanban, 
  PlusCircle, 
  Users, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  ClipboardCheck
} from 'lucide-react';

interface NgoDashboardPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const NgoDashboardPage: React.FC<NgoDashboardPageProps> = ({ onNavigate }) => {
  const { user, ngoProfile } = useAuth();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadNgoData() {
      if (!user) return;
      setIsLoading(true);
      const [opps, regs] = await Promise.all([
        dataService.getNgoOpportunities(user.id),
        dataService.getNgoRegistrations(user.id),
      ]);
      setOpportunities(opps);
      setRegistrations(regs.data || []);
      setIsLoading(false);
    }
    loadNgoData();
  }, [user?.id]);

  const publishedCount = opportunities.filter(o => o.status === 'PUBLISHED').length;
  const draftCount = opportunities.filter(o => o.status === 'DRAFT').length;
  const closedCount = opportunities.filter(o => o.status === 'CLOSED').length;
  const activeRegistrations = registrations.filter(r => r.status === 'REGISTERED');

  return (
    <div className="space-y-8">
      
      {/* NGO Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-slate-900 text-white shadow-sm">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              NGO Organizer Portal
            </span>
            {ngoProfile?.is_verified ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Verified NGO
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full">
                Verification: Standard Profile
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {ngoProfile?.organization_name || user?.full_name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            {ngoProfile?.description || 'Manage community volunteering initiatives, coordinate rosters, and inspect registrations.'}
          </p>
        </div>

        <Button
          id="ngo-create-btn"
          variant="primary"
          onClick={() => onNavigate('ngo-create-opportunity')}
          leftIcon={<PlusCircle className="w-4 h-4" />}
          className="shrink-0"
        >
          Create Opportunity
        </Button>
      </div>

      {/* Metric Counters Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Published Initiatives
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            {isLoading ? <Skeleton className="h-8 w-14" /> : publishedCount}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Accepting volunteer signups</p>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Draft Opportunities
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            {isLoading ? <Skeleton className="h-8 w-14" /> : draftCount}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Unpublished internal drafts</p>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Active Registrations
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-2">
            {isLoading ? <Skeleton className="h-8 w-14" /> : activeRegistrations.length}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Enrolled volunteer participants</p>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Total Opportunities
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            {isLoading ? <Skeleton className="h-8 w-14" /> : opportunities.length}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">{closedCount} completed or closed</p>
        </Card>
      </div>

      {/* Opportunities Overview */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-emerald-600" />
            <span>Recent Opportunities</span>
          </h2>
          <button
            onClick={() => onNavigate('ngo-opportunities')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
          >
            Manage All Opportunities ({opportunities.length}) &rarr;
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full" count={3} />
          </div>
        ) : opportunities.length === 0 ? (
          <Card className="p-8 text-center bg-slate-50/50 border-dashed">
            <FolderKanban className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <h4 className="text-sm font-bold text-slate-800 mb-1">No Opportunities Created Yet</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
              Publish your first volunteering event with schedule, requirements, and capacity limits.
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => onNavigate('ngo-create-opportunity')}
              leftIcon={<PlusCircle className="w-4 h-4" />}
            >
              Create First Opportunity
            </Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {opportunities.slice(0, 4).map(opp => (
              <div
                key={opp.id}
                className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={opp.status} size="sm" />
                    <span className="text-xs font-medium text-slate-500">
                      {opp.category}
                    </span>
                  </div>

                  <h3
                    onClick={() => onNavigate('opportunity-details', { id: opp.id })}
                    className="text-base font-bold text-slate-900 truncate hover:text-emerald-700 cursor-pointer"
                  >
                    {opp.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-0.5">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {opp.event_date} ({opp.start_time} - {opp.end_time})
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <strong>{opp.registered_count || 0}</strong> / {opp.max_volunteers ? `${opp.max_volunteers} registered` : 'Unlimited'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onNavigate('ngo-attendance', { opportunityId: opp.id })}
                    leftIcon={<ClipboardCheck className="w-3.5 h-3.5 text-emerald-600" />}
                  >
                    Attendance
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onNavigate('ngo-registrations', { opportunityId: opp.id })}
                  >
                    Roster ({opp.registered_count || 0})
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onNavigate('ngo-edit-opportunity', { id: opp.id })}
                  >
                    Edit
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
