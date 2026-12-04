import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { dataService } from '../../services/dataService';
import { 
  Database, 
  ShieldCheck, 
  Copy, 
  Check, 
  RotateCcw, 
  Server, 
  KeyRound, 
  Layers,
  Terminal,
  Activity,
  CheckCircle2,
  Lock,
  FileCode
} from 'lucide-react';

interface DatabaseStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataReset?: () => void;
}

export const DatabaseStatusModal: React.FC<DatabaseStatusModalProps> = ({
  isOpen,
  onClose,
  onDataReset,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'status' | 'schema' | 'audit' | 'architecture'>('status');
  const [stats, setStats] = useState(dataService.getDatabaseStats());
  const [auditLogs, setAuditLogs] = useState(dataService.getAuditLogs());

  useEffect(() => {
    if (isOpen) {
      setStats(dataService.getDatabaseStats());
      setAuditLogs(dataService.getAuditLogs());
    }
  }, [isOpen]);

  const copyToClipboard = (text: string, sectionId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionId);
    showToast('Copied to clipboard', 'success', 2000);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleResetData = () => {
    dataService.resetDemoData();
    setStats(dataService.getDatabaseStats());
    setAuditLogs(dataService.getAuditLogs());
    showToast('Local database restored to baseline demonstration state', 'success');
    if (onDataReset) onDataReset();
  };

  const schemaSnippet = `-- Relational PostgreSQL Schema for VolunteerConnect
-- Enforced locally via relational integrity & constraints

CREATE TABLE public.profiles (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('VOLUNTEER', 'NGO')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.volunteer_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  phone TEXT,
  skills TEXT[] DEFAULT '{}',
  interests TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.ngo_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  organization_name TEXT NOT NULL,
  description TEXT,
  phone TEXT,
  website TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.opportunities (
  id TEXT PRIMARY KEY,
  ngo_id TEXT REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  location TEXT NOT NULL,
  requirements TEXT,
  registration_deadline DATE NOT NULL,
  max_volunteers INTEGER CHECK (max_volunteers IS NULL OR max_volunteers > 0),
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PUBLISHED', 'CLOSED')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT check_dates CHECK (registration_deadline <= event_date),
  CONSTRAINT check_times CHECK (start_time < end_time)
);

CREATE TABLE public.registrations (
  id TEXT PRIMARY KEY,
  opportunity_id TEXT REFERENCES public.opportunities(id) ON DELETE CASCADE,
  volunteer_id TEXT REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'REGISTERED' CHECK (status IN ('REGISTERED', 'CANCELLED')),
  registered_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_active_registration UNIQUE (opportunity_id, volunteer_id, status)
);

CREATE TABLE public.attendances (
  id TEXT PRIMARY KEY,
  opportunity_id TEXT REFERENCES public.opportunities(id) ON DELETE CASCADE,
  volunteer_id TEXT REFERENCES public.profiles(id) ON DELETE CASCADE,
  registration_id TEXT REFERENCES public.registrations(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'UNMARKED' CHECK (status IN ('PRESENT', 'ABSENT', 'LATE', 'EXCUSED', 'UNMARKED')),
  check_in_time TEXT,
  check_out_time TEXT,
  hours_served NUMERIC(4, 2) DEFAULT 0.0,
  notes TEXT,
  verified_by TEXT REFERENCES public.profiles(id),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_attendance_record UNIQUE (opportunity_id, volunteer_id)
);`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Academic Database Console & Architecture"
      description="Inspect local relational storage state, schema constraints, audit transaction logs, and viva defense metrics."
      maxWidth="xl"
    >
      <div className="space-y-5">
        
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('status')}
            className={`py-2 px-3 border-b-2 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'status'
                ? 'border-emerald-600 text-emerald-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Database Status</span>
          </button>
          <button
            onClick={() => setActiveTab('schema')}
            className={`py-2 px-3 border-b-2 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'schema'
                ? 'border-emerald-600 text-emerald-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Schema & Constraints</span>
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`py-2 px-3 border-b-2 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'audit'
                ? 'border-emerald-600 text-emerald-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Transaction Logs ({auditLogs.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('architecture')}
            className={`py-2 px-3 border-b-2 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'architecture'
                ? 'border-emerald-600 text-emerald-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Viva Architecture</span>
          </button>
        </div>

        {/* Tab 1: Database Status */}
        {activeTab === 'status' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-emerald-950">
                  Local Relational Storage Active & Connected
                </h4>
                <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                  The system is running on a high-speed, zero-latency local persistent relational engine. All tables maintain foreign keys, capacity caps, unique constraints, and transaction audit logs.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Profiles</span>
                <span className="text-xl font-extrabold text-slate-900 mt-0.5 block">{stats.profilesCount}</span>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Opportunities</span>
                <span className="text-xl font-extrabold text-emerald-700 mt-0.5 block">{stats.opportunitiesCount}</span>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Registrations</span>
                <span className="text-xl font-extrabold text-sky-700 mt-0.5 block">{stats.registrationsCount}</span>
              </div>
              <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/60 text-center">
                <span className="text-[10px] uppercase font-bold text-emerald-700 block">Attended</span>
                <span className="text-xl font-extrabold text-emerald-800 mt-0.5 block">{stats.totalAttendedCount || 0}</span>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-center col-span-2 sm:col-span-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Audit Entries</span>
                <span className="text-xl font-extrabold text-indigo-700 mt-0.5 block">{stats.auditLogsCount}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700">Storage & Session Information</h5>
              <div className="text-xs space-y-2 text-slate-600">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">Database Engine:</span>
                  <span className="font-semibold text-slate-800">Local ACID Relational Persistence</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">Published Activities:</span>
                  <span className="font-semibold text-emerald-700">{stats.activePublishedOpps} active</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">Active User:</span>
                  <span className="font-semibold text-slate-800">{user ? `${user.full_name} (${user.role})` : 'Unauthenticated (Guest)'}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div className="text-xs text-slate-500">
                Resetting will restore initial pre-seeded NGOs and opportunities.
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetData}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Reset Database
              </Button>
            </div>
          </div>
        )}

        {/* Tab 2: Schema */}
        {activeTab === 'schema' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-600">
                Normalized 3NF relational structure with primary/foreign keys and date/time constraints:
              </p>
              <button
                onClick={() => copyToClipboard(schemaSnippet, 'schema')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
              >
                {copiedSection === 'schema' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSection === 'schema' ? 'Copied' : 'Copy SQL'}</span>
              </button>
            </div>

            <pre className="p-3 bg-slate-900 text-emerald-300 font-mono text-[11px] rounded-xl overflow-x-auto max-h-72 leading-relaxed">
              {schemaSnippet}
            </pre>
          </div>
        )}

        {/* Tab 3: Transaction Logs */}
        {activeTab === 'audit' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-600">
              Live audit journal tracking all transactional mutations across opportunities and volunteer registrations:
            </p>
            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {auditLogs.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">No logs recorded yet.</div>
              ) : (
                auditLogs.map(log => (
                  <div key={log.id} className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 text-xs">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                      <span className="font-mono">{log.timestamp.split('T')[1].split('.')[0]}</span>
                      <span className={`px-1.5 py-0.5 rounded font-bold uppercase ${
                        log.action === 'INSERT' ? 'bg-emerald-100 text-emerald-800' :
                        log.action === 'UPDATE' ? 'bg-amber-100 text-amber-800' :
                        log.action === 'DELETE' ? 'bg-rose-100 text-rose-800' :
                        'bg-sky-100 text-sky-800'
                      }`}>
                        {log.action} • {log.table}
                      </span>
                    </div>
                    <p className="text-slate-800 font-medium text-[11px]">{log.details}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Viva Defense Architecture */}
        {activeTab === 'architecture' && (
          <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <h5 className="font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Viva Defense Key Talking Points
              </h5>
              <ul className="list-disc pl-4 space-y-1.5 text-slate-600">
                <li>
                  <strong>Clean Separation of Roles:</strong> Distinct VOLUNTEER vs NGO models. Volunteers cannot author activities; NGOs cannot modify records of rival organizations.
                </li>
                <li>
                  <strong>Deterministic Capacity Enforcements:</strong> Strict validation rejects volunteer registrations once <code className="text-slate-800">registered_count &gt;= max_volunteers</code>.
                </li>
                <li>
                  <strong>Integrity Deadlines:</strong> Ensures <code className="text-slate-800">registration_deadline &lt;= event_date</code> and <code className="text-slate-800">start_time &lt; end_time</code>.
                </li>
                <li>
                  <strong>Instant Re-activation:</strong> If a volunteer cancels, slots are released. If they re-register, their existing entry is cleanly re-activated without duplicate rows.
                </li>
              </ul>
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close Console
          </Button>
        </div>

      </div>
    </Modal>
  );
};
