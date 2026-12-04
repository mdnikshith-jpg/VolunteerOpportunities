import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { dataService } from '../../services/dataService';
import { Registration, Opportunity } from '../../types';
import { Card } from '../../components/common/Card';
import { Select } from '../../components/common/Select';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Table } from '../../components/common/Table';
import { EmptyState } from '../../components/common/EmptyState';
import { Skeleton } from '../../components/common/Skeleton';
import { 
  Users, 
  CalendarCheck, 
  Copy, 
  Mail, 
  Phone, 
  Check, 
  Download,
  Calendar
} from 'lucide-react';

interface NgoRegistrationsPageProps {
  initialOpportunityId?: string;
  onNavigate: (page: string, params?: any) => void;
}

export const NgoRegistrationsPage: React.FC<NgoRegistrationsPageProps> = ({
  initialOpportunityId,
  onNavigate,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [selectedOppId, setSelectedOppId] = useState<string>(initialOpportunityId || 'all');
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'REGISTERED' | 'CANCELLED'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [copiedRoster, setCopiedRoster] = useState(false);

  useEffect(() => {
    async function loadData() {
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
    loadData();
  }, [user?.id]);

  const filteredRegistrations = registrations.filter(r => {
    const matchesOpp = selectedOppId === 'all' || r.opportunity_id === selectedOppId;
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchesOpp && matchesStatus;
  });

  const selectedOpp = opportunities.find(o => o.id === selectedOppId);

  const handleCopyRoster = () => {
    if (filteredRegistrations.length === 0) {
      showToast('No registrations in current view to copy.', 'warning');
      return;
    }

    const rosterText = filteredRegistrations
      .map(
        r =>
          `• ${r.volunteer_name} | Email: ${r.volunteer_email} | Phone: ${r.volunteer_phone || 'N/A'} | Status: ${r.status} | Activity: ${r.opportunity?.title}`
      )
      .join('\n');

    navigator.clipboard.writeText(
      `--- VOLUNTEER ROSTER ---\nGenerated: ${new Date().toLocaleString()}\n\n${rosterText}`
    );
    setCopiedRoster(true);
    showToast('Participant roster copied to clipboard', 'success');
    setTimeout(() => setCopiedRoster(false), 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
            <CalendarCheck className="w-4 h-4" />
            <span>Participant Attendance</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Volunteer Registrations & Rosters
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review registered volunteer contact information for event coordination.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleCopyRoster}
          leftIcon={copiedRoster ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
        >
          {copiedRoster ? 'Copied' : 'Copy Roster for Event'}
        </Button>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          id="select-opportunity-filter"
          label="Filter by Opportunity"
          value={selectedOppId}
          onChange={e => setSelectedOppId(e.target.value)}
        >
          <option value="all">All Opportunities ({registrations.length} registrations)</option>
          {opportunities.map(opp => (
            <option key={opp.id} value={opp.id}>
              {opp.title} ({opp.registered_count || 0} registered)
            </option>
          ))}
        </Select>

        <Select
          id="select-registration-status"
          label="Registration Status"
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as any)}
        >
          <option value="all">All Statuses</option>
          <option value="REGISTERED">Active / Confirmed Only</option>
          <option value="CANCELLED">Cancelled Registrations</option>
        </Select>
      </div>

      {/* Capacity Indicator if single opportunity is selected */}
      {selectedOpp && (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>
            <span className="font-bold text-slate-900 text-sm block">{selectedOpp.title}</span>
            <span className="text-slate-500">{selectedOpp.event_date} • {selectedOpp.start_time} - {selectedOpp.end_time} • {selectedOpp.location}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-slate-600 font-medium">
              Capacity: <strong className="text-emerald-700">{selectedOpp.registered_count || 0}</strong> / {selectedOpp.max_volunteers || 'Unlimited'}
            </span>
            <StatusBadge status={selectedOpp.status} size="sm" />
          </div>
        </div>
      )}

      {/* Roster Table */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-12 w-full" count={4} />
        </div>
      ) : filteredRegistrations.length === 0 ? (
        <EmptyState
          icon={<Users className="w-8 h-8 text-slate-400" />}
          title="No Registrations Found"
          description="There are no volunteer signups matching the selected opportunity or status filter."
        />
      ) : (
        <Table<Registration>
          columns={[
            {
              header: 'Volunteer Name',
              render: r => (
                <div>
                  <div className="font-bold text-slate-900">{r.volunteer_name}</div>
                  <div className="text-[11px] text-slate-400">Registered {new Date(r.registered_at).toLocaleDateString()}</div>
                </div>
              ),
            },
            {
              header: 'Contact Email',
              render: r => (
                <div className="flex items-center gap-1.5 text-xs text-slate-700">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <a href={`mailto:${r.volunteer_email}`} className="hover:underline">
                    {r.volunteer_email}
                  </a>
                </div>
              ),
            },
            {
              header: 'Phone',
              render: r => (
                <div className="text-xs text-slate-600">
                  {r.volunteer_phone ? (
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {r.volunteer_phone}
                    </span>
                  ) : (
                    <span className="text-slate-400 italic">Not provided</span>
                  )}
                </div>
              ),
            },
            {
              header: 'Opportunity',
              render: r => (
                <div className="max-w-xs truncate text-xs font-medium text-slate-800">
                  {r.opportunity?.title || 'Unknown Opportunity'}
                </div>
              ),
            },
            {
              header: 'Status',
              render: r => <StatusBadge status={r.status} size="sm" />,
            },
          ]}
          data={filteredRegistrations}
          keyExtractor={r => r.id}
        />
      )}

    </div>
  );
};
