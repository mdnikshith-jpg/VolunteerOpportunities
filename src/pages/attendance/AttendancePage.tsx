import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { dataService } from '../../services/dataService';
import { 
  Opportunity, 
  AttendanceRecord, 
  AttendanceStatus, 
  OpportunityAttendanceSummary,
  VolunteerAttendanceSummary 
} from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertCircle, 
  Download, 
  Search, 
  QrCode, 
  History, 
  Calendar, 
  Users, 
  Award, 
  Printer, 
  ArrowUpDown, 
  Filter, 
  Sparkles,
  Building2,
  FileSpreadsheet,
  Check,
  UserCheck,
  ChevronRight,
  ShieldCheck,
  HelpCircle,
  ExternalLink
} from 'lucide-react';

interface AttendancePageProps {
  initialOpportunityId?: string;
  initialRole?: 'NGO' | 'VOLUNTEER';
  onNavigate: (page: string, params?: any) => void;
}

export const AttendancePage: React.FC<AttendancePageProps> = ({
  initialOpportunityId,
  initialRole,
  onNavigate,
}) => {
  const { user, isAuthenticated, switchDemoUser } = useAuth();
  const { showToast } = useToast();

  // Active view tab: 'live' (Event Check-In), 'history' (Event Archives & History), 'volunteer' (Personal Records & Certificate)
  const [activeTab, setActiveTab] = useState<'live' | 'history' | 'volunteer'>(
    initialRole === 'VOLUNTEER' || user?.role === 'VOLUNTEER' ? 'volunteer' : 'live'
  );

  // Opportunities and selection
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string>(initialOpportunityId || '');
  const [attendanceSummary, setAttendanceSummary] = useState<OpportunityAttendanceSummary | null>(null);
  const [historySummaries, setHistorySummaries] = useState<OpportunityAttendanceSummary[]>([]);
  const [volunteerSummary, setVolunteerSummary] = useState<VolunteerAttendanceSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Filters for Live Roster
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AttendanceStatus>('ALL');

  // Filters for Historical Records
  const [historySearch, setHistorySearch] = useState('');
  const [historyCategory, setHistoryCategory] = useState('ALL');

  // Modals
  const [isQuickCheckInOpen, setIsQuickCheckInOpen] = useState(false);
  const [quickCheckInInput, setQuickCheckInInput] = useState('');
  const [isCertificateModalOpen, setIsCertificateModalOpen] = useState(false);
  const [certificateRecord, setCertificateRecord] = useState<AttendanceRecord | null>(null);
  const [selectedHistoryRoster, setSelectedHistoryRoster] = useState<OpportunityAttendanceSummary | null>(null);

  // Load initial data
  useEffect(() => {
    loadAllData();
  }, [user?.id, selectedOpportunityId]);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const allOpps = await dataService.getOpportunities();
      setOpportunities(allOpps);

      // Determine default selected opportunity
      let targetOppId = selectedOpportunityId;
      if (!targetOppId && allOpps.length > 0) {
        // Prefer published or upcoming opportunity
        const liveOpp = allOpps.find(o => o.status === 'PUBLISHED') || allOpps[0];
        targetOppId = liveOpp.id;
        setSelectedOpportunityId(targetOppId);
      }

      if (targetOppId) {
        const summary = await dataService.getOpportunityAttendance(targetOppId);
        setAttendanceSummary(summary);
      }

      // Load Historical summaries
      const history = await dataService.getAllAttendanceHistory();
      setHistorySummaries(history);

      // If user is volunteer or logged in, load volunteer history
      const volId = user?.role === 'VOLUNTEER' ? user.id : 'user-vol-1';
      const volHist = await dataService.getVolunteerAttendanceHistory(volId);
      setVolunteerSummary(volHist);

    } catch (err) {
      console.error('Failed to load attendance records:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectOpportunity = async (oppId: string) => {
    setSelectedOpportunityId(oppId);
    try {
      const summary = await dataService.getOpportunityAttendance(oppId);
      setAttendanceSummary(summary);
    } catch (err) {
      showToast('Error loading opportunity attendance', 'error');
    }
  };

  // Mark single attendee status
  const handleStatusChange = async (
    volunteerId: string, 
    newStatus: AttendanceStatus, 
    currentHours?: number
  ) => {
    if (!selectedOpportunityId) return;
    const ngoId = user?.role === 'NGO' ? user.id : 'user-ngo-1';

    const res = await dataService.markAttendance({
      opportunityId: selectedOpportunityId,
      volunteerId,
      status: newStatus,
      hoursServed: currentHours,
      ngoUserId: ngoId,
    });

    if (res.success) {
      showToast(`Attendance updated: ${newStatus}`, 'success');
      // Refresh summary
      const summary = await dataService.getOpportunityAttendance(selectedOpportunityId);
      setAttendanceSummary(summary);
      // Refresh history & volunteer
      const history = await dataService.getAllAttendanceHistory();
      setHistorySummaries(history);
      const volId = user?.role === 'VOLUNTEER' ? user.id : 'user-vol-1';
      const volHist = await dataService.getVolunteerAttendanceHistory(volId);
      setVolunteerSummary(volHist);
    } else {
      showToast(res.error || 'Failed to update attendance', 'error');
    }
  };

  // Update hours or notes
  const handleUpdateRecordDetails = async (
    volunteerId: string,
    hoursServed: number,
    notes: string,
    status: AttendanceStatus
  ) => {
    if (!selectedOpportunityId) return;
    const ngoId = user?.role === 'NGO' ? user.id : 'user-ngo-1';

    const res = await dataService.markAttendance({
      opportunityId: selectedOpportunityId,
      volunteerId,
      status,
      hoursServed,
      notes,
      ngoUserId: ngoId,
    });

    if (res.success) {
      showToast('Hours & notes saved successfully', 'success');
      const summary = await dataService.getOpportunityAttendance(selectedOpportunityId);
      setAttendanceSummary(summary);
    }
  };

  // Bulk mark all
  const handleBulkMark = async (status: AttendanceStatus) => {
    if (!selectedOpportunityId) return;
    const ngoId = user?.role === 'NGO' ? user.id : 'user-ngo-1';

    const res = await dataService.bulkMarkAttendance(selectedOpportunityId, status, ngoId);
    if (res.success) {
      showToast(`All registered volunteers marked as ${status}`, 'success');
      const summary = await dataService.getOpportunityAttendance(selectedOpportunityId);
      setAttendanceSummary(summary);
      const history = await dataService.getAllAttendanceHistory();
      setHistorySummaries(history);
    } else {
      showToast(res.error || 'Bulk mark failed', 'error');
    }
  };

  // Quick code / search check-in
  const handleQuickCheckInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCheckInInput.trim() || !selectedOpportunityId) return;
    const ngoId = user?.role === 'NGO' ? user.id : 'user-ngo-1';

    const res = await dataService.quickCheckIn(selectedOpportunityId, quickCheckInInput, ngoId);
    if (res.success) {
      showToast(`Check-in verified! Volunteer recorded as PRESENT.`, 'success');
      setQuickCheckInInput('');
      setIsQuickCheckInOpen(false);
      const summary = await dataService.getOpportunityAttendance(selectedOpportunityId);
      setAttendanceSummary(summary);
    } else {
      showToast(res.error || 'Volunteer not found', 'error');
    }
  };

  // Filtered live records
  const filteredRecords = useMemo(() => {
    if (!attendanceSummary) return [];
    return attendanceSummary.records.filter(r => {
      const matchesSearch = 
        (r.volunteer?.full_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.volunteer?.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.volunteer?.skills || []).some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [attendanceSummary, searchQuery, statusFilter]);

  // Filtered history summaries
  const filteredHistory = useMemo(() => {
    return historySummaries.filter(item => {
      const opp = item.opportunity;
      const matchesSearch = 
        opp.title.toLowerCase().includes(historySearch.toLowerCase()) ||
        opp.location.toLowerCase().includes(historySearch.toLowerCase()) ||
        (opp.ngo_name || '').toLowerCase().includes(historySearch.toLowerCase());
      const matchesCat = historyCategory === 'ALL' || opp.category === historyCategory;
      return matchesSearch && matchesCat;
    });
  }, [historySummaries, historySearch, historyCategory]);

  // Overall statistics across all history
  const cumulativeStats = useMemo(() => {
    let totalEvents = historySummaries.length;
    let totalRegistered = 0;
    let totalAttended = 0;
    let totalHours = 0;

    for (const h of historySummaries) {
      totalRegistered += h.total_registered;
      totalAttended += h.total_attended;
      totalHours += h.total_hours_served;
    }

    const overallRate = totalRegistered > 0 ? Math.round((totalAttended / totalRegistered) * 1000) / 10 : 0;
    return {
      totalEvents,
      totalRegistered,
      totalAttended,
      totalHours,
      overallRate,
    };
  }, [historySummaries]);

  // Print attendance sheet
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      
      {/* Top Header Card */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-6 sm:p-8 border border-slate-800 shadow-md">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Attendance & Verification Engine
              </span>
              <span className="text-xs text-slate-400">
                • Relational ACID Tracking
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Attendance Records & History
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Verify how many people attended volunteer opportunities, record service hours, 
              maintain immutable history logs, and issue certificates of completion.
            </p>
          </div>

          {/* Quick Academic Demo Switcher */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2.5 bg-slate-800/80 p-3 rounded-2xl border border-slate-700/60 text-xs">
            <div className="text-slate-300 font-medium flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Active Role:</span>
              <span className="font-bold text-white px-2 py-0.5 bg-slate-700 rounded-md uppercase">
                {user?.role || 'Guest'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => switchDemoUser('NGO')}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-all cursor-pointer text-[11px]"
                title="Switch to Dr. Sarah Jenkins (GreenRoots NGO Organizer)"
              >
                NGO Mode
              </button>
              <button
                onClick={() => switchDemoUser('VOLUNTEER')}
                className="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-semibold transition-all cursor-pointer text-[11px]"
                title="Switch to Alex Rivera (Volunteer Attendee)"
              >
                Volunteer Mode
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 gap-2 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('live')}
          className={`flex items-center gap-2 py-3 px-4 font-bold text-sm border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'live'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>Live Event Check-In & Roster</span>
          {attendanceSummary && (
            <span className="ml-1.5 px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-800 font-bold">
              {attendanceSummary.total_attended} / {attendanceSummary.total_registered} Attended
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 py-3 px-4 font-bold text-sm border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'history'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Historical Attendance Records & Analytics</span>
          <span className="ml-1.5 px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-700 font-bold">
            {historySummaries.length} Events
          </span>
        </button>

        <button
          onClick={() => setActiveTab('volunteer')}
          className={`flex items-center gap-2 py-3 px-4 font-bold text-sm border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'volunteer'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>My Attendance Passport & Certificates</span>
          {volunteerSummary && (
            <span className="ml-1.5 px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-800 font-bold">
              {volunteerSummary.total_hours_logged} hrs Logged
            </span>
          )}
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: LIVE EVENT CHECK-IN & ATTENDANCE ROSTER */}
      {/* ========================================================================= */}
      {activeTab === 'live' && (
        <div className="space-y-6">
          
          {/* Opportunity Selector & Actions Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
            <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-3">
              <label htmlFor="select-opp" className="text-xs font-bold uppercase tracking-wider text-slate-500 shrink-0">
                Select Opportunity:
              </label>
              <select
                id="select-opp"
                value={selectedOpportunityId}
                onChange={(e) => handleSelectOpportunity(e.target.value)}
                className="flex-1 max-w-lg px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                {opportunities.map(opp => (
                  <option key={opp.id} value={opp.id}>
                    {opp.title} ({opp.event_date}) — [{opp.status}]
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsQuickCheckInOpen(true)}
                leftIcon={<QrCode className="w-4 h-4 text-emerald-600" />}
              >
                Quick Check-In PIN
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => dataService.downloadAttendanceCSV(selectedOpportunityId)}
                leftIcon={<Download className="w-4 h-4 text-slate-600" />}
              >
                Export CSV
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                leftIcon={<Printer className="w-4 h-4 text-slate-600" />}
              >
                Print Roster
              </Button>
            </div>
          </div>

          {/* Current Event Metrics (How Many People Attended) */}
          {attendanceSummary && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              
              {/* Metric 1: People Attended */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-emerald-300 transition-all">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>People Attended</span>
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {attendanceSummary.total_attended}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    / {attendanceSummary.total_registered} Registered
                  </span>
                </div>
                {/* Visual Progress Bar */}
                <div className="mt-3 w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-emerald-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, attendanceSummary.attendance_rate)}%` }}
                  />
                </div>
              </div>

              {/* Metric 2: Turnout Rate */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-emerald-300 transition-all">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Turnout Rate</span>
                  <ArrowUpDown className="w-4 h-4 text-blue-600" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {attendanceSummary.attendance_rate}%
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-slate-500 font-medium">
                  {attendanceSummary.total_unmarked > 0 
                    ? `${attendanceSummary.total_unmarked} pending verification` 
                    : '100% verified status'}
                </p>
              </div>

              {/* Metric 3: Absent / No-Show */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-rose-300 transition-all">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Absent / No-Show</span>
                  <XCircle className="w-4 h-4 text-rose-500" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {attendanceSummary.total_absent}
                  </span>
                  {attendanceSummary.total_late > 0 && (
                    <span className="text-xs text-amber-600 font-semibold">
                      ({attendanceSummary.total_late} late)
                    </span>
                  )}
                </div>
                <p className="mt-2 text-[11px] text-slate-500 font-medium">
                  Non-attending volunteer slots
                </p>
              </div>

              {/* Metric 4: Certified Hours Logged */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-amber-300 transition-all">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Service Hours Logged</span>
                  <Clock className="w-4 h-4 text-amber-500" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {attendanceSummary.total_hours_served.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">hours</span>
                </div>
                <p className="mt-2 text-[11px] text-slate-500 font-medium">
                  Verified volunteer contribution
                </p>
              </div>

            </div>
          )}

          {/* Event Details Ribbon */}
          {attendanceSummary && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-bold text-slate-900 text-sm">
                  {attendanceSummary.opportunity.title}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-medium text-slate-600 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {attendanceSummary.opportunity.event_date} ({attendanceSummary.opportunity.start_time} - {attendanceSummary.opportunity.end_time})
                </span>
                <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-medium text-slate-600">
                  📍 {attendanceSummary.opportunity.location}
                </span>
              </div>

              {/* Bulk Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleBulkMark('PRESENT')}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
                >
                  Mark All Present
                </button>
                <button
                  onClick={() => handleBulkMark('UNMARKED')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Reset Statuses
                </button>
              </div>
            </div>
          )}

          {/* Search & Filter Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search registered volunteers by name, email, or skill..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Status Filter Badges */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {(['ALL', 'PRESENT', 'LATE', 'ABSENT', 'UNMARKED'] as const).map(st => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-slate-900 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {st === 'ALL' ? 'All Volunteers' : st}
                  {attendanceSummary && st !== 'ALL' && (
                    <span className="ml-1 opacity-70">
                      ({st === 'PRESENT' ? attendanceSummary.records.filter(r => r.status === 'PRESENT').length
                        : st === 'LATE' ? attendanceSummary.total_late
                        : st === 'ABSENT' ? attendanceSummary.total_absent
                        : attendanceSummary.total_unmarked})
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Attendee Roster Table */}
          <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs">
            {filteredRecords.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <Users className="w-12 h-12 text-slate-300 mx-auto" />
                <h3 className="text-base font-bold text-slate-800">No Volunteer Registrations Found</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {searchQuery 
                    ? 'No registered volunteers match your current search query or filter.' 
                    : 'There are no active registrations recorded for this opportunity yet.'}
                </p>
                {searchQuery && (
                  <Button variant="outline" size="sm" onClick={() => { setSearchQuery(''); setStatusFilter('ALL'); }}>
                    Clear Filters
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-4">Volunteer Attendee</th>
                      <th className="py-3 px-4">Attendance Status</th>
                      <th className="py-3 px-4">Check-In Time</th>
                      <th className="py-3 px-4">Hours Logged</th>
                      <th className="py-3 px-4">Coordinator Feedback / Notes</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRecords.map(record => {
                      const vol = record.volunteer;
                      return (
                        <tr key={record.id} className="hover:bg-slate-50/70 transition-colors">
                          
                          {/* Volunteer Info */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              {vol?.avatar_url ? (
                                <img
                                  src={vol.avatar_url}
                                  alt={vol.full_name}
                                  className="w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0"
                                />
                              ) : (
                                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs shrink-0">
                                  {vol?.full_name?.charAt(0) || 'V'}
                                </div>
                              )}
                              <div className="min-w-0">
                                <span className="font-bold text-slate-900 block truncate">
                                  {vol?.full_name}
                                </span>
                                <span className="text-[11px] text-slate-500 truncate block">
                                  {vol?.email} {vol?.phone && `• ${vol.phone}`}
                                </span>
                                {vol?.skills && vol.skills.length > 0 && (
                                  <div className="flex items-center gap-1 mt-1 flex-wrap">
                                    {vol.skills.slice(0, 2).map((sk, idx) => (
                                      <span key={idx} className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-medium">
                                        {sk}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Attendance Status Buttons */}
                          <td className="py-3.5 px-4">
                            <div className="inline-flex rounded-xl bg-slate-100 p-1 gap-1 border border-slate-200/60">
                              <button
                                onClick={() => handleStatusChange(record.volunteer_id, 'PRESENT', record.hours_served)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                  record.status === 'PRESENT'
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                                }`}
                              >
                                Present
                              </button>
                              <button
                                onClick={() => handleStatusChange(record.volunteer_id, 'LATE', record.hours_served)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                  record.status === 'LATE'
                                    ? 'bg-amber-500 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                                }`}
                              >
                                Late
                              </button>
                              <button
                                onClick={() => handleStatusChange(record.volunteer_id, 'ABSENT', 0)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                  record.status === 'ABSENT'
                                    ? 'bg-rose-600 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                                }`}
                              >
                                Absent
                              </button>
                              <button
                                onClick={() => handleStatusChange(record.volunteer_id, 'UNMARKED', record.hours_served)}
                                className={`px-2 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                                  record.status === 'UNMARKED'
                                    ? 'bg-slate-400 text-white font-bold shadow-xs'
                                    : 'text-slate-400 hover:text-slate-700'
                                }`}
                                title="Reset to unmarked"
                              >
                                Unmark
                              </button>
                            </div>
                          </td>

                          {/* Check-In Timestamp */}
                          <td className="py-3.5 px-4">
                            {record.check_in_time ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/60">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                {record.check_in_time}
                              </span>
                            ) : (
                              <span className="text-slate-400 italic">Not checked in</span>
                            )}
                          </td>

                          {/* Hours Logged */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                step="0.5"
                                min="0"
                                max="24"
                                value={record.hours_served}
                                onChange={(e) => handleUpdateRecordDetails(
                                  record.volunteer_id,
                                  parseFloat(e.target.value) || 0,
                                  record.notes || '',
                                  record.status
                                )}
                                className="w-16 px-2 py-1 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              />
                              <span className="text-slate-500 text-[11px] font-medium">hrs</span>
                            </div>
                          </td>

                          {/* Notes */}
                          <td className="py-3.5 px-4 max-w-xs">
                            <input
                              type="text"
                              placeholder="Add feedback note..."
                              value={record.notes || ''}
                              onChange={(e) => handleUpdateRecordDetails(
                                record.volunteer_id,
                                record.hours_served,
                                e.target.value,
                                record.status
                              )}
                              className="w-full px-2.5 py-1 rounded-lg border border-slate-200 text-xs text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                          </td>

                          {/* Actions: Certificate preview */}
                          <td className="py-3.5 px-4 text-right">
                            {(record.status === 'PRESENT' || record.status === 'LATE') ? (
                              <button
                                onClick={() => {
                                  setCertificateRecord(record);
                                  setIsCertificateModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold transition-colors cursor-pointer"
                                title="View Certificate of Attendance"
                              >
                                <Award className="w-3.5 h-3.5" />
                                Certificate
                              </button>
                            ) : (
                              <span className="text-[11px] text-slate-400">Attended only</span>
                            )}
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: HISTORICAL ATTENDANCE RECORDS & ARCHIVES */}
      {/* ========================================================================= */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          
          {/* Cumulative Historical Stats Banner */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <span className="text-xs font-semibold text-slate-500">Total Tracked Events</span>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                {cumulativeStats.totalEvents}
              </p>
              <span className="text-[11px] text-slate-400">Past & active projects</span>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <span className="text-xs font-semibold text-slate-500">Total People Attended</span>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">
                {cumulativeStats.totalAttended}
              </p>
              <span className="text-[11px] text-slate-400">Verified participant turns</span>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <span className="text-xs font-semibold text-slate-500">Historical Turnout Rate</span>
              <p className="text-2xl sm:text-3xl font-extrabold text-blue-600 mt-1">
                {cumulativeStats.overallRate}%
              </p>
              <span className="text-[11px] text-slate-400">Average attendance ratio</span>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <span className="text-xs font-semibold text-slate-500">Cumulative Service Hours</span>
              <p className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1">
                {cumulativeStats.totalHours.toFixed(1)} hrs
              </p>
              <span className="text-[11px] text-slate-400">Certified volunteer contribution</span>
            </div>
          </div>

          {/* Historical Search & Category Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search historical events by title, organizer, location..."
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Category:</span>
              <select
                value={historyCategory}
                onChange={(e) => setHistoryCategory(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="ALL">All Categories</option>
                <option value="Environment">Environment</option>
                <option value="Education">Education</option>
                <option value="Community Support">Community Support</option>
              </select>
            </div>
          </div>

          {/* Historical Event Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredHistory.map((item) => {
              const opp = item.opportunity;
              const isPast = opp.status === 'CLOSED';
              return (
                <div
                  key={opp.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-emerald-300 hover:shadow-sm transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
                        {opp.category}
                      </span>
                      <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                        opp.status === 'CLOSED' ? 'bg-slate-100 text-slate-600' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {opp.status}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-bold text-slate-900 leading-snug line-clamp-1">
                        {opp.title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{opp.event_date}</span>
                        <span>•</span>
                        <span>{opp.ngo_name || 'NGO Organization'}</span>
                      </p>
                    </div>

                    {/* Attendance KPI Pills */}
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
                      <div className="p-2 rounded-xl bg-slate-50">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Attended</span>
                        <span className="text-base font-extrabold text-emerald-700">
                          {item.total_attended}
                        </span>
                        <span className="text-[10px] text-slate-400 block">/ {item.total_registered}</span>
                      </div>

                      <div className="p-2 rounded-xl bg-slate-50">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Turnout</span>
                        <span className="text-base font-extrabold text-blue-700">
                          {item.attendance_rate}%
                        </span>
                        <span className="text-[10px] text-slate-400 block">verified</span>
                      </div>

                      <div className="p-2 rounded-xl bg-slate-50">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Hours</span>
                        <span className="text-base font-extrabold text-amber-700">
                          {item.total_hours_served.toFixed(0)}h
                        </span>
                        <span className="text-[10px] text-slate-400 block">logged</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Action */}
                  <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100">
                    <button
                      onClick={() => setSelectedHistoryRoster(item)}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                    >
                      <span>View Detailed Roster</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => dataService.downloadAttendanceCSV(opp.id, `attendance-${opp.title.slice(0, 15)}.csv`)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                      title="Download CSV attendance sheet"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: VOLUNTEER ATTENDANCE PASSPORT & CERTIFICATES */}
      {/* ========================================================================= */}
      {activeTab === 'volunteer' && (
        <div className="space-y-6">
          
          {/* Volunteer Header Profile Summary */}
          {volunteerSummary && (
            <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-800 to-teal-900 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-white font-extrabold text-2xl">
                  {volunteerSummary.volunteer_name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-extrabold">{volunteerSummary.volunteer_name}</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400 text-emerald-950 uppercase tracking-wider">
                      Verified Attendee
                    </span>
                  </div>
                  <p className="text-xs text-emerald-200 mt-0.5">{volunteerSummary.volunteer_email}</p>
                </div>
              </div>

              {/* Passport Stats */}
              <div className="flex items-center gap-4 sm:gap-6 border-t md:border-t-0 md:border-l border-white/20 pt-4 md:pt-0 md:pl-6">
                <div>
                  <span className="text-[11px] font-semibold text-emerald-300 uppercase tracking-wider block">
                    Events Attended
                  </span>
                  <span className="text-2xl font-black text-white">
                    {volunteerSummary.total_events_attended}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-emerald-300 uppercase tracking-wider block">
                    Verified Hours
                  </span>
                  <span className="text-2xl font-black text-white">
                    {volunteerSummary.total_hours_logged.toFixed(1)} hrs
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-emerald-300 uppercase tracking-wider block">
                    Turnout Reliability
                  </span>
                  <span className="text-2xl font-black text-emerald-300">
                    {volunteerSummary.attendance_rate}%
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Individual Volunteer Attendance Log */}
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Official Service History Log</h3>
                <p className="text-xs text-slate-500">Immutable records of participation with organizer verification stamps</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                leftIcon={<Printer className="w-4 h-4 text-slate-600" />}
              >
                Print Transcript
              </Button>
            </div>

            {volunteerSummary && volunteerSummary.records.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
                <h4 className="text-sm font-bold text-slate-800">No Attendance History Yet</h4>
                <p className="text-xs text-slate-500">Register for opportunities to start building your verified service transcript.</p>
                <Button variant="primary" size="sm" onClick={() => onNavigate('opportunities')}>
                  Browse Opportunities
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-4">Opportunity & Organizer</th>
                      <th className="py-3 px-4">Event Date</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Check-In</th>
                      <th className="py-3 px-4">Hours Logged</th>
                      <th className="py-3 px-4">Organizer Notes</th>
                      <th className="py-3 px-4 text-right">Official Document</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {volunteerSummary?.records.map(rec => {
                      const isAttended = rec.status === 'PRESENT' || rec.status === 'LATE';
                      return (
                        <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-4">
                            <span className="font-bold text-slate-900 block">{rec.opportunity?.title}</span>
                            <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                              <Building2 className="w-3 h-3 text-slate-400" />
                              {rec.opportunity?.ngo_name}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-medium text-slate-700">
                            {rec.opportunity?.event_date}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                              rec.status === 'PRESENT' ? 'bg-emerald-100 text-emerald-800'
                              : rec.status === 'LATE' ? 'bg-amber-100 text-amber-800'
                              : rec.status === 'ABSENT' ? 'bg-rose-100 text-rose-800'
                              : 'bg-slate-100 text-slate-600'
                            }`}>
                              {rec.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 font-medium">
                            {rec.check_in_time || '—'}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-slate-900">
                            {rec.hours_served} hrs
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 italic max-w-xs truncate">
                            {rec.notes || 'Participation verified'}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            {isAttended ? (
                              <button
                                onClick={() => {
                                  setCertificateRecord(rec);
                                  setIsCertificateModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-emerald-700 hover:bg-emerald-50 font-bold transition-colors cursor-pointer"
                              >
                                <Award className="w-3.5 h-3.5" />
                                <span>Certificate</span>
                              </button>
                            ) : (
                              <span className="text-slate-400 italic">Not eligible</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* QUICK PIN / SCAN CHECK-IN MODAL */}
      {/* ========================================================================= */}
      <Modal
        isOpen={isQuickCheckInOpen}
        onClose={() => setIsQuickCheckInOpen(false)}
        title="Quick Volunteer Check-In"
        description="Verify attendee arrival instantly by email, volunteer name, or phone number."
      >
        <form onSubmit={handleQuickCheckInSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Volunteer Name or Email:
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Alex Rivera or alex.rivera@example.com"
              value={quickCheckInInput}
              onChange={(e) => setQuickCheckInInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              autoFocus
            />
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
            <div className="font-semibold text-slate-800">Quick Match Candidates for Active Opportunity:</div>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {attendanceSummary?.records.filter(r => r.status === 'UNMARKED' || r.status === 'LATE').map(r => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setQuickCheckInInput(r.volunteer?.full_name || '')}
                  className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 hover:border-emerald-500 hover:text-emerald-700 transition-colors cursor-pointer"
                >
                  {r.volunteer?.full_name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsQuickCheckInOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" leftIcon={<UserCheck className="w-4 h-4" />}>
              Confirm Check-In
            </Button>
          </div>
        </form>
      </Modal>

      {/* ========================================================================= */}
      {/* DETAILED HISTORICAL ROSTER MODAL */}
      {/* ========================================================================= */}
      {selectedHistoryRoster && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedHistoryRoster(null)}
          title={`Attendance Roster: ${selectedHistoryRoster.opportunity.title}`}
          description={`Held on ${selectedHistoryRoster.opportunity.event_date} • ${selectedHistoryRoster.total_attended} out of ${selectedHistoryRoster.total_registered} attended (${selectedHistoryRoster.attendance_rate}%)`}
          maxWidth="2xl"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 text-center text-xs">
              <div>
                <span className="text-slate-400 font-semibold block">Attended</span>
                <span className="text-lg font-bold text-emerald-700">{selectedHistoryRoster.total_attended}</span>
              </div>
              <div>
                <span className="text-slate-400 font-semibold block">Absent</span>
                <span className="text-lg font-bold text-rose-600">{selectedHistoryRoster.total_absent}</span>
              </div>
              <div>
                <span className="text-slate-400 font-semibold block">Total Hours</span>
                <span className="text-lg font-bold text-amber-700">{selectedHistoryRoster.total_hours_served}h</span>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 border rounded-xl border-slate-200">
              {selectedHistoryRoster.records.map(rec => (
                <div key={rec.id} className="p-3 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900 block">{rec.volunteer?.full_name}</span>
                    <span className="text-slate-500 text-[11px]">{rec.volunteer?.email}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                      rec.status === 'PRESENT' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {rec.status}
                    </span>
                    <span className="font-bold text-slate-700">{rec.hours_served} hrs</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => dataService.downloadAttendanceCSV(selectedHistoryRoster.opportunity.id)}
                leftIcon={<Download className="w-3.5 h-3.5" />}
              >
                Export CSV
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setSelectedHistoryRoster(null)}
              >
                Close Roster
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* ========================================================================= */}
      {/* CERTIFICATE OF PARTICIPATION MODAL */}
      {/* ========================================================================= */}
      {certificateRecord && (
        <Modal
          isOpen={isCertificateModalOpen}
          onClose={() => setIsCertificateModalOpen(false)}
          title="Official Certificate of Attendance"
          description="Verified verification stamp generated through VolunteerConnect Local Relational Engine"
          maxWidth="lg"
        >
          <div className="space-y-4">
            
            {/* Certificate Canvas */}
            <div 
              id="printable-certificate"
              className="p-6 sm:p-8 rounded-2xl border-4 border-double border-emerald-700 bg-amber-50/40 text-center space-y-4 shadow-inner"
            >
              <div className="flex justify-center">
                <div className="w-12 h-12 rounded-full bg-emerald-700 text-amber-300 flex items-center justify-center shadow-sm">
                  <Award className="w-7 h-7" />
                </div>
              </div>

              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-800 block">
                  VolunteerConnect • Official Transcript
                </span>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 mt-1">
                  Certificate of Attendance & Service
                </h2>
              </div>

              <p className="text-xs text-slate-600">This certifies that</p>
              <p className="text-xl font-bold text-emerald-900 border-b border-emerald-300 pb-1 mx-8 font-serif">
                {certificateRecord.volunteer?.full_name}
              </p>

              <p className="text-xs text-slate-600 px-4 leading-relaxed">
                has officially attended and completed <span className="font-bold text-slate-900">{certificateRecord.hours_served} hours</span> of community service at:
              </p>
              <p className="text-sm font-bold text-slate-900">
                "{certificateRecord.opportunity?.title}"
              </p>

              <div className="grid grid-cols-2 gap-4 pt-4 text-left text-[11px] text-slate-600 border-t border-slate-200">
                <div>
                  <span className="font-bold text-slate-800 block">Date of Service:</span>
                  <span>{certificateRecord.opportunity?.event_date}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-slate-800 block">Verified Status:</span>
                  <span className="text-emerald-700 font-bold uppercase">{certificateRecord.status}</span>
                </div>
              </div>

              <div className="pt-2 text-[10px] text-slate-400 flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verification ID: {certificateRecord.id} • ACID Relational Audit</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                leftIcon={<Printer className="w-4 h-4" />}
              >
                Print Certificate
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsCertificateModalOpen(false)}
              >
                Done
              </Button>
            </div>

          </div>
        </Modal>
      )}

    </div>
  );
};
