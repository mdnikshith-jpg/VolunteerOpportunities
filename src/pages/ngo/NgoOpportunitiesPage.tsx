import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { dataService } from '../../services/dataService';
import { Opportunity, OpportunityStatus } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Tabs } from '../../components/common/Tabs';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { Skeleton } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { 
  FolderKanban, 
  PlusCircle, 
  Calendar, 
  Users, 
  MapPin, 
  Lock, 
  Edit3, 
  Eye, 
  Users2,
  ClipboardCheck
} from 'lucide-react';

interface NgoOpportunitiesPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const NgoOpportunitiesPage: React.FC<NgoOpportunitiesPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | OpportunityStatus>('all');
  const [isLoading, setIsLoading] = useState(true);

  // Close opportunity confirmation
  const [closingOppId, setClosingOppId] = useState<string | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  const fetchOpps = async () => {
    if (!user) return;
    setIsLoading(true);
    const opps = await dataService.getNgoOpportunities(user.id);
    setOpportunities(opps);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchOpps();
  }, [user?.id]);

  const handleConfirmClose = async () => {
    if (!closingOppId) return;
    setIsClosing(true);
    const res = await dataService.updateOpportunityStatus(closingOppId, 'CLOSED');
    setIsClosing(false);

    if (res.success) {
      showToast('Opportunity marked as CLOSED. No further registrations will be accepted.', 'success');
      setClosingOppId(null);
      await fetchOpps();
    } else {
      showToast(res.error || 'Failed to close opportunity.', 'error');
    }
  };

  const filtered = opportunities.filter(opp => {
    if (activeTab === 'all') return true;
    return opp.status === activeTab;
  });

  const publishedCount = opportunities.filter(o => o.status === 'PUBLISHED').length;
  const draftCount = opportunities.filter(o => o.status === 'DRAFT').length;
  const closedCount = opportunities.filter(o => o.status === 'CLOSED').length;

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
            <FolderKanban className="w-4 h-4" />
            <span>Initiatives Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Manage Opportunities
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Draft, publish, edit, and close your community volunteering activities.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => onNavigate('ngo-create-opportunity')}
          leftIcon={<PlusCircle className="w-4 h-4" />}
        >
          Create New Opportunity
        </Button>
      </div>

      {/* Tabs */}
      <Tabs
        activeTab={activeTab}
        onChange={id => setActiveTab(id as any)}
        tabs={[
          { id: 'all', label: 'All Opportunities', count: opportunities.length },
          { id: 'PUBLISHED', label: 'Published', count: publishedCount },
          { id: 'DRAFT', label: 'Drafts', count: draftCount },
          { id: 'CLOSED', label: 'Closed', count: closedCount },
        ]}
      />

      {/* Content List */}
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" count={3} />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="w-8 h-8 text-slate-400" />}
          title={activeTab === 'DRAFT' ? 'No Draft Opportunities' : 'No Opportunities Found'}
          description="There are no volunteering opportunities matching this status filter."
          actionLabel="Create an Opportunity"
          onAction={() => onNavigate('ngo-create-opportunity')}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map(opp => (
            <Card
              key={opp.id}
              className="p-5 sm:p-6 border-slate-200 hover:border-slate-300 transition-colors"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusBadge status={opp.status} size="sm" />
                    <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      {opp.category}
                    </span>
                    <span className="text-xs text-slate-400">
                      Created {new Date(opp.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <h3
                    onClick={() => onNavigate('opportunity-details', { id: opp.id })}
                    className="text-base sm:text-lg font-bold text-slate-900 hover:text-emerald-700 cursor-pointer transition-colors"
                  >
                    {opp.title}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 text-xs text-slate-600 pt-1">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{opp.event_date} ({opp.start_time} - {opp.end_time})</span>
                    </div>

                    <div className="flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{opp.location}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        <strong>{opp.registered_count || 0}</strong> / {opp.max_volunteers ? `${opp.max_volunteers} registered` : 'Unlimited capacity'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0 flex-wrap">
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
                    leftIcon={<Users2 className="w-3.5 h-3.5" />}
                  >
                    Roster ({opp.registered_count || 0})
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onNavigate('ngo-edit-opportunity', { id: opp.id })}
                    leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                  >
                    Edit
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onNavigate('opportunity-details', { id: opp.id })}
                    leftIcon={<Eye className="w-3.5 h-3.5" />}
                  >
                    Preview
                  </Button>

                  {opp.status !== 'CLOSED' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setClosingOppId(opp.id)}
                      className="text-rose-600 hover:bg-rose-50"
                      leftIcon={<Lock className="w-3.5 h-3.5" />}
                    >
                      Close
                    </Button>
                  )}
                </div>

              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Close Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={Boolean(closingOppId)}
        onClose={() => setClosingOppId(null)}
        onConfirm={handleConfirmClose}
        title="Close this Opportunity?"
        message="Closing this opportunity will immediately stop any new volunteer registrations. Existing registered volunteers will still see the event record."
        confirmLabel="Yes, Close Opportunity"
        cancelLabel="Keep Open"
        variant="danger"
        isLoading={isClosing}
      />

    </div>
  );
};
