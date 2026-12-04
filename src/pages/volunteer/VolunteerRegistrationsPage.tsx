import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { dataService } from '../../services/dataService';
import { Registration } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { Skeleton } from '../../components/common/Skeleton';
import { Tabs } from '../../components/common/Tabs';
import { 
  CalendarCheck, 
  Calendar, 
  Clock, 
  MapPin, 
  Building2, 
  XCircle, 
  ArrowRight,
  Compass
} from 'lucide-react';

interface VolunteerRegistrationsPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const VolunteerRegistrationsPage: React.FC<VolunteerRegistrationsPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'REGISTERED' | 'CANCELLED'>('all');
  const [isLoading, setIsLoading] = useState(true);

  // Cancellation state
  const [cancellingRegistrationId, setCancellingRegistrationId] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchRegistrations = async () => {
    if (!user) return;
    setIsLoading(true);
    const regs = await dataService.getVolunteerRegistrations(user.id);
    setRegistrations(regs);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchRegistrations();
  }, [user?.id]);

  const handleConfirmCancel = async () => {
    if (!cancellingRegistrationId) return;

    setIsCancelling(true);
    const res = await dataService.cancelRegistration(
      cancellingRegistrationId,
      user?.id || '',
      user?.role || 'VOLUNTEER'
    );
    setIsCancelling(false);

    if (res.success) {
      showToast('Registration cancelled. Your spot has been released.', 'success');
      setCancellingRegistrationId(null);
      await fetchRegistrations();
    } else {
      showToast(res.error || 'Failed to cancel registration.', 'error');
    }
  };

  const filtered = registrations.filter(r => {
    if (activeTab === 'all') return true;
    return r.status === activeTab;
  });

  const registeredCount = registrations.filter(r => r.status === 'REGISTERED').length;
  const cancelledCount = registrations.filter(r => r.status === 'CANCELLED').length;

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
          <CalendarCheck className="w-4 h-4" />
          <span>My Commitments</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          My Volunteering Registrations
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Review your enrolled community activities, event requirements, or release your spot if you can no longer attend.
        </p>
      </div>

      {/* Filter Tabs */}
      <Tabs
        activeTab={activeTab}
        onChange={id => setActiveTab(id as any)}
        tabs={[
          { id: 'all', label: 'All Registrations', count: registrations.length },
          { id: 'REGISTERED', label: 'Active', count: registeredCount },
          { id: 'CANCELLED', label: 'Cancelled', count: cancelledCount },
        ]}
      />

      {/* Registrations List */}
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full" count={3} />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck className="w-8 h-8 text-slate-400" />}
          title={activeTab === 'CANCELLED' ? 'No Cancelled Registrations' : 'No Registrations Found'}
          description={
            activeTab === 'CANCELLED'
              ? 'You have not cancelled any activity registrations.'
              : "You haven't signed up for any activities in this view. Browse available opportunities to get involved."
          }
          actionLabel={activeTab !== 'CANCELLED' ? 'Browse Opportunities' : undefined}
          onAction={() => onNavigate('opportunities')}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map(reg => {
            const opp = reg.opportunity;
            if (!opp) return null;

            return (
              <Card
                key={reg.id}
                className="p-5 sm:p-6 border-slate-200 hover:border-slate-300 transition-colors"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <StatusBadge status={reg.status} size="sm" />
                      <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                        {opp.category}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Registered on {new Date(reg.registered_at).toLocaleDateString()}
                      </span>
                    </div>

                    <h3
                      onClick={() => onNavigate('opportunity-details', { id: opp.id })}
                      className="text-base sm:text-lg font-bold text-slate-900 hover:text-emerald-700 cursor-pointer transition-colors"
                    >
                      {opp.title}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 text-xs text-slate-600 pt-1">
                      <div className="flex items-center gap-2 truncate">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <strong className="text-slate-800 font-semibold truncate">{opp.ngo_name}</strong>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{opp.event_date} ({opp.start_time} - {opp.end_time})</span>
                      </div>
                      <div className="flex items-center gap-2 truncate">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{opp.location}</span>
                      </div>
                    </div>

                    {opp.requirements && (
                      <div className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100 mt-2">
                        <span className="font-semibold text-slate-700">Organizer Note: </span>
                        {opp.requirements}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2.5 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onNavigate('opportunity-details', { id: opp.id })}
                    >
                      View Opportunity
                    </Button>

                    {reg.status === 'REGISTERED' && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setCancellingRegistrationId(reg.id)}
                        leftIcon={<XCircle className="w-3.5 h-3.5" />}
                      >
                        Cancel Registration
                      </Button>
                    )}
                  </div>

                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={Boolean(cancellingRegistrationId)}
        onClose={() => setCancellingRegistrationId(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel Your Registration?"
        message="Are you sure you want to cancel this registration? Your reserved spot will be immediately made available to other prospective volunteers."
        confirmLabel="Yes, Cancel Registration"
        cancelLabel="Keep Registration"
        variant="danger"
        isLoading={isCancelling}
      />

    </div>
  );
};
