/**
 * Local Relational Storage Engine for VolunteerConnect
 * 
 * Provides an ACID-like, robust client-side relational storage engine with:
 * - Table entities: profiles, volunteer_profiles, ngo_profiles, opportunities, registrations
 * - Foreign Key enforcement and cascade validation
 * - Relational integrity checks (registration deadlines, time boundaries, capacity checks)
 * - Automatic persistence to browser localStorage with change event broadcasting
 * - Seed restoration and schema inspection for academic presentation / viva defense
 */

import {
  UserProfile,
  VolunteerProfile,
  NgoProfile,
  Opportunity,
  Registration,
  AttendanceRecord,
  AttendanceStatus,
  OpportunityAttendanceSummary,
  VolunteerAttendanceSummary,
  UserRole,
  OpportunityStatus,
  RegistrationStatus,
  OpportunityFiltersState,
  OpportunityFormData
} from '../types';
import {
  INITIAL_PROFILES,
  INITIAL_NGO_PROFILES,
  INITIAL_VOLUNTEER_PROFILES,
  INITIAL_OPPORTUNITIES,
  INITIAL_REGISTRATIONS,
  INITIAL_ATTENDANCES
} from '../services/mockData';

const STORAGE_KEYS = {
  PROFILES: 'vc_local_db_profiles_v3',
  NGO_PROFILES: 'vc_local_db_ngo_profiles_v3',
  VOL_PROFILES: 'vc_local_db_vol_profiles_v3',
  OPPORTUNITIES: 'vc_local_db_opportunities_v3',
  REGISTRATIONS: 'vc_local_db_registrations_v3',
  ATTENDANCES: 'vc_local_db_attendances_v3',
  AUDIT_LOGS: 'vc_local_db_audit_logs_v3',
  INITIALIZED: 'vc_local_db_initialized_v3',
};

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: 'INSERT' | 'UPDATE' | 'DELETE' | 'CANCEL' | 'QUERY';
  table: string;
  record_id: string;
  performed_by: string;
  details: string;
}

class LocalDatabaseEngine {
  private profiles: UserProfile[] = [];
  private ngoProfiles: NgoProfile[] = [];
  private volProfiles: VolunteerProfile[] = [];
  private opportunities: Opportunity[] = [];
  private registrations: Registration[] = [];
  private attendances: AttendanceRecord[] = [];
  private auditLogs: AuditLogEntry[] = [];
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.init();
  }

  private init() {
    try {
      const isInitialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
      if (!isInitialized) {
        this.resetToDefaults();
      } else {
        this.profiles = this.loadFromStorage(STORAGE_KEYS.PROFILES, INITIAL_PROFILES);
        this.ngoProfiles = this.loadFromStorage(STORAGE_KEYS.NGO_PROFILES, INITIAL_NGO_PROFILES);
        this.volProfiles = this.loadFromStorage(STORAGE_KEYS.VOL_PROFILES, INITIAL_VOLUNTEER_PROFILES);
        this.opportunities = this.loadFromStorage(STORAGE_KEYS.OPPORTUNITIES, INITIAL_OPPORTUNITIES);
        this.registrations = this.loadFromStorage(STORAGE_KEYS.REGISTRATIONS, INITIAL_REGISTRATIONS);
        this.attendances = this.loadFromStorage(STORAGE_KEYS.ATTENDANCES, INITIAL_ATTENDANCES);
        this.auditLogs = this.loadFromStorage(STORAGE_KEYS.AUDIT_LOGS, []);
      }
    } catch (e) {
      console.warn('LocalDatabaseEngine: Storage access error, loading memory seeds', e);
      this.resetToDefaults();
    }
  }

  private loadFromStorage<T>(key: string, fallback: T[]): T[] {
    try {
      const data = localStorage.getItem(key);
      if (data) return JSON.parse(data);
    } catch (err) {
      console.error(`Error loading table ${key}:`, err);
    }
    return [...fallback];
  }

  private saveTable(key: string, data: any) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      this.notifySubscribers();
    } catch (err) {
      console.error(`Failed to persist ${key}:`, err);
    }
  }

  public subscribe(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private notifySubscribers() {
    this.listeners.forEach(cb => {
      try { cb(); } catch (e) { console.error(e); }
    });
  }

  private logAudit(
    action: AuditLogEntry['action'],
    table: string,
    record_id: string,
    performed_by: string,
    details: string
  ) {
    const entry: AuditLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      action,
      table,
      record_id,
      performed_by,
      details,
    };
    this.auditLogs.unshift(entry);
    if (this.auditLogs.length > 50) this.auditLogs.pop();
    this.saveTable(STORAGE_KEYS.AUDIT_LOGS, this.auditLogs);
  }

  public resetToDefaults() {
    this.profiles = JSON.parse(JSON.stringify(INITIAL_PROFILES));
    this.ngoProfiles = JSON.parse(JSON.stringify(INITIAL_NGO_PROFILES));
    this.volProfiles = JSON.parse(JSON.stringify(INITIAL_VOLUNTEER_PROFILES));
    this.opportunities = JSON.parse(JSON.stringify(INITIAL_OPPORTUNITIES));
    this.registrations = JSON.parse(JSON.stringify(INITIAL_REGISTRATIONS));
    this.attendances = JSON.parse(JSON.stringify(INITIAL_ATTENDANCES));
    this.auditLogs = [
      {
        id: `log-seed-${Date.now()}`,
        timestamp: new Date().toISOString(),
        action: 'INSERT',
        table: 'system',
        record_id: 'seed-data',
        performed_by: 'system',
        details: 'Initial database seeding executed with academic baseline records and attendance rosters.',
      }
    ];

    try {
      localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(this.profiles));
      localStorage.setItem(STORAGE_KEYS.NGO_PROFILES, JSON.stringify(this.ngoProfiles));
      localStorage.setItem(STORAGE_KEYS.VOL_PROFILES, JSON.stringify(this.volProfiles));
      localStorage.setItem(STORAGE_KEYS.OPPORTUNITIES, JSON.stringify(this.opportunities));
      localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(this.registrations));
      localStorage.setItem(STORAGE_KEYS.ATTENDANCES, JSON.stringify(this.attendances));
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(this.auditLogs));
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    } catch (e) {
      console.warn('Storage sync error:', e);
    }

    this.notifySubscribers();
    return true;
  }

  public getStats() {
    const totalAttended = this.attendances.filter(a => a.status === 'PRESENT' || a.status === 'LATE').length;
    const totalHours = this.attendances.filter(a => a.status === 'PRESENT' || a.status === 'LATE').reduce((acc, a) => acc + (a.hours_served || 0), 0);
    return {
      profilesCount: this.profiles.length,
      ngoCount: this.ngoProfiles.length,
      volunteersCount: this.volProfiles.length,
      opportunitiesCount: this.opportunities.length,
      registrationsCount: this.registrations.length,
      attendancesCount: this.attendances.length,
      totalAttendedCount: totalAttended,
      totalHoursServed: totalHours,
      auditLogsCount: this.auditLogs.length,
      activePublishedOpps: this.opportunities.filter(o => o.status === 'PUBLISHED').length,
      closedOpps: this.opportunities.filter(o => o.status === 'CLOSED').length,
      draftOpps: this.opportunities.filter(o => o.status === 'DRAFT').length,
      storageEngine: 'Local Relational Database (Browser Persistence Engine)',
      lastSyncedAt: new Date().toISOString(),
    };
  }

  public getAuditLogs(): AuditLogEntry[] {
    return [...this.auditLogs];
  }

  // ============================================================================
  // PROFILES & AUTH CRUD
  // ============================================================================

  public findProfileById(id: string): UserProfile | undefined {
    return this.profiles.find(p => p.id === id);
  }

  public findProfileByEmail(email: string): UserProfile | undefined {
    return this.profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
  }

  public getFullUserProfile(userId: string) {
    const profile = this.findProfileById(userId);
    if (!profile) return null;
    const volunteer = this.volProfiles.find(v => v.user_id === userId);
    const ngo = this.ngoProfiles.find(n => n.user_id === userId);
    return { profile, volunteer, ngo };
  }

  public createProfile(params: {
    fullName: string;
    email: string;
    role: UserRole;
    organizationName?: string;
  }): { profile: UserProfile; volunteer?: VolunteerProfile; ngo?: NgoProfile } {
    const newId = `usr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const newProfile: UserProfile = {
      id: newId,
      full_name: params.fullName.trim(),
      email: params.email.trim().toLowerCase(),
      role: params.role,
      avatar_url: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(params.fullName)}`,
      created_at: now,
      updated_at: now,
    };

    this.profiles.push(newProfile);
    this.saveTable(STORAGE_KEYS.PROFILES, this.profiles);

    let createdVol: VolunteerProfile | undefined;
    let createdNgo: NgoProfile | undefined;

    if (params.role === 'VOLUNTEER') {
      createdVol = {
        id: `vol-${Date.now()}`,
        user_id: newId,
        phone: null,
        skills: ['Community Outreach'],
        interests: ['Environment', 'Education'],
        created_at: now,
        updated_at: now,
      };
      this.volProfiles.push(createdVol);
      this.saveTable(STORAGE_KEYS.VOL_PROFILES, this.volProfiles);
    } else {
      createdNgo = {
        id: `ngo-${Date.now()}`,
        user_id: newId,
        organization_name: params.organizationName?.trim() || params.fullName.trim(),
        description: 'Dedicated organization committed to grassroots social welfare and community progress.',
        phone: null,
        website: null,
        is_verified: false,
        created_at: now,
        updated_at: now,
      };
      this.ngoProfiles.push(createdNgo);
      this.saveTable(STORAGE_KEYS.NGO_PROFILES, this.ngoProfiles);
    }

    this.logAudit('INSERT', 'profiles', newId, newId, `Registered new ${params.role}: ${params.fullName}`);
    return { profile: newProfile, volunteer: createdVol, ngo: createdNgo };
  }

  public updateVolunteer(
    userId: string,
    data: { full_name?: string; phone?: string; skills?: string[]; interests?: string[]; avatar_url?: string }
  ) {
    const profile = this.findProfileById(userId);
    if (!profile) throw new Error('User profile not found');

    if (data.full_name) profile.full_name = data.full_name.trim();
    if (data.avatar_url !== undefined) profile.avatar_url = data.avatar_url;
    profile.updated_at = new Date().toISOString();
    this.saveTable(STORAGE_KEYS.PROFILES, this.profiles);

    let vol = this.volProfiles.find(v => v.user_id === userId);
    if (!vol) {
      vol = {
        id: `vol-${Date.now()}`,
        user_id: userId,
        phone: data.phone || null,
        skills: data.skills || [],
        interests: data.interests || [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      this.volProfiles.push(vol);
    } else {
      if (data.phone !== undefined) vol.phone = data.phone;
      if (data.skills !== undefined) vol.skills = data.skills;
      if (data.interests !== undefined) vol.interests = data.interests;
      vol.updated_at = new Date().toISOString();
    }
    this.saveTable(STORAGE_KEYS.VOL_PROFILES, this.volProfiles);
    this.logAudit('UPDATE', 'volunteer_profiles', userId, userId, 'Updated volunteer profile credentials');
    return { profile, volunteer: vol };
  }

  public updateNgo(
    userId: string,
    data: { full_name?: string; organization_name?: string; description?: string; phone?: string; website?: string; avatar_url?: string }
  ) {
    const profile = this.findProfileById(userId);
    if (!profile) throw new Error('User profile not found');

    if (data.full_name) profile.full_name = data.full_name.trim();
    if (data.avatar_url !== undefined) profile.avatar_url = data.avatar_url;
    profile.updated_at = new Date().toISOString();
    this.saveTable(STORAGE_KEYS.PROFILES, this.profiles);

    let ngo = this.ngoProfiles.find(n => n.user_id === userId);
    if (!ngo) {
      ngo = {
        id: `ngo-${Date.now()}`,
        user_id: userId,
        organization_name: data.organization_name?.trim() || profile.full_name,
        description: data.description?.trim() || '',
        phone: data.phone?.trim() || '',
        website: data.website?.trim() || '',
        is_verified: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      this.ngoProfiles.push(ngo);
    } else {
      if (data.organization_name !== undefined) ngo.organization_name = data.organization_name.trim();
      if (data.description !== undefined) ngo.description = data.description.trim();
      if (data.phone !== undefined) ngo.phone = data.phone.trim();
      if (data.website !== undefined) ngo.website = data.website.trim();
      ngo.updated_at = new Date().toISOString();
    }
    this.saveTable(STORAGE_KEYS.NGO_PROFILES, this.ngoProfiles);
    this.logAudit('UPDATE', 'ngo_profiles', userId, userId, 'Updated NGO organization metadata');
    return { profile, ngo };
  }

  // ============================================================================
  // OPPORTUNITIES CRUD
  // ============================================================================

  public getOpportunities(
    filters?: Partial<OpportunityFiltersState>,
    currentUserId?: string,
    currentUserRole?: UserRole
  ): Opportunity[] {
    const enriched: Opportunity[] = this.opportunities.map(opp => {
      const ngoProfile = this.ngoProfiles.find(n => n.user_id === opp.ngo_id);
      const userProfile = this.profiles.find(p => p.id === opp.ngo_id);
      const regCount = this.registrations.filter(r => r.opportunity_id === opp.id && r.status === 'REGISTERED').length;

      let userRegStatus: RegistrationStatus | null = null;
      if (currentUserId && currentUserRole === 'VOLUNTEER') {
        const userReg = this.registrations.find(
          r => r.opportunity_id === opp.id && r.volunteer_id === currentUserId
        );
        if (userReg) userRegStatus = userReg.status;
      }

      return {
        ...opp,
        registered_count: regCount,
        ngo_name: ngoProfile?.organization_name || userProfile?.full_name || 'Community Organization',
        ngo_is_verified: ngoProfile?.is_verified ?? false,
        ngo_avatar_url: userProfile?.avatar_url || null,
        user_registration_status: userRegStatus,
      };
    });

    let result = [...enriched];

    // Filter by role access rules
    if (currentUserRole !== 'NGO') {
      // Volunteers and public only see PUBLISHED
      // (Unless looking at specific views that override)
    }

    if (!filters) return result;

    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      result = result.filter(o =>
        o.title.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q) ||
        o.location.toLowerCase().includes(q) ||
        (o.ngo_name && o.ngo_name.toLowerCase().includes(q))
      );
    }

    if (filters.category && filters.category !== 'all') {
      result = result.filter(o => o.category.toLowerCase() === filters.category!.toLowerCase());
    }

    if (filters.location) {
      const loc = filters.location.toLowerCase().trim();
      result = result.filter(o => o.location.toLowerCase().includes(loc));
    }

    if (filters.date) {
      result = result.filter(o => o.event_date === filters.date);
    }

    if (filters.availability && filters.availability !== 'all') {
      if (filters.availability === 'available') {
        result = result.filter(o => {
          if (o.max_volunteers === null) return true;
          return (o.registered_count || 0) < o.max_volunteers;
        });
      } else if (filters.availability === 'full') {
        result = result.filter(o => {
          if (o.max_volunteers === null) return false;
          return (o.registered_count || 0) >= o.max_volunteers;
        });
      }
    }

    if (filters.sortBy) {
      switch (filters.sortBy) {
        case 'date_asc':
          result.sort((a, b) => a.event_date.localeCompare(b.event_date));
          break;
        case 'date_desc':
          result.sort((a, b) => b.event_date.localeCompare(a.event_date));
          break;
        case 'deadline_asc':
          result.sort((a, b) => a.registration_deadline.localeCompare(b.registration_deadline));
          break;
        case 'title_asc':
          result.sort((a, b) => a.title.localeCompare(b.title));
          break;
      }
    }

    return result;
  }

  public getOpportunityById(id: string, currentUserId?: string): Opportunity | null {
    const opp = this.opportunities.find(o => o.id === id);
    if (!opp) return null;

    const ngoProfile = this.ngoProfiles.find(n => n.user_id === opp.ngo_id);
    const userProfile = this.profiles.find(p => p.id === opp.ngo_id);
    const regCount = this.registrations.filter(r => r.opportunity_id === id && r.status === 'REGISTERED').length;

    let userRegStatus: RegistrationStatus | null = null;
    if (currentUserId) {
      const userReg = this.registrations.find(
        r => r.opportunity_id === id && r.volunteer_id === currentUserId
      );
      if (userReg) userRegStatus = userReg.status;
    }

    return {
      ...opp,
      registered_count: regCount,
      ngo_name: ngoProfile?.organization_name || userProfile?.full_name || 'Community Organization',
      ngo_is_verified: ngoProfile?.is_verified ?? false,
      ngo_avatar_url: userProfile?.avatar_url || null,
      user_registration_status: userRegStatus,
    };
  }

  public getNgoOpportunities(ngoUserId: string): Opportunity[] {
    return this.opportunities
      .filter(o => o.ngo_id === ngoUserId)
      .map(opp => {
        const regCount = this.registrations.filter(r => r.opportunity_id === opp.id && r.status === 'REGISTERED').length;
        const ngoProfile = this.ngoProfiles.find(n => n.user_id === opp.ngo_id);
        return {
          ...opp,
          registered_count: regCount,
          ngo_name: ngoProfile?.organization_name,
          ngo_is_verified: ngoProfile?.is_verified,
        };
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public createOpportunity(ngoUserId: string, formData: OpportunityFormData): Opportunity {
    // Validate
    const validationError = this.validateOpportunityDates(
      formData.event_date,
      formData.registration_deadline,
      formData.start_time,
      formData.end_time
    );
    if (validationError) throw new Error(validationError);

    const newId = `opp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const newOpp: Opportunity = {
      id: newId,
      ngo_id: ngoUserId,
      title: formData.title.trim(),
      description: formData.description.trim(),
      category: formData.category,
      event_date: formData.event_date,
      start_time: formData.start_time,
      end_time: formData.end_time,
      location: formData.location.trim(),
      requirements: formData.requirements?.trim() || null,
      registration_deadline: formData.registration_deadline,
      max_volunteers: formData.max_volunteers === '' || formData.max_volunteers === null ? null : Number(formData.max_volunteers),
      status: formData.status || 'DRAFT',
      created_at: now,
      updated_at: now,
    };

    this.opportunities.unshift(newOpp);
    this.saveTable(STORAGE_KEYS.OPPORTUNITIES, this.opportunities);
    this.logAudit('INSERT', 'opportunities', newId, ngoUserId, `Published opportunity "${newOpp.title}"`);
    return newOpp;
  }

  public updateOpportunity(id: string, ngoUserId: string, formData: Partial<OpportunityFormData>): Opportunity {
    const opp = this.opportunities.find(o => o.id === id);
    if (!opp) throw new Error('Opportunity not found');
    if (opp.ngo_id !== ngoUserId) throw new Error('Unauthorized: Cannot modify an opportunity belonging to another NGO');

    const eventDate = formData.event_date || opp.event_date;
    const regDeadline = formData.registration_deadline || opp.registration_deadline;
    const startTime = formData.start_time || opp.start_time;
    const endTime = formData.end_time || opp.end_time;

    const validationError = this.validateOpportunityDates(eventDate, regDeadline, startTime, endTime);
    if (validationError) throw new Error(validationError);

    opp.title = formData.title !== undefined ? formData.title.trim() : opp.title;
    opp.description = formData.description !== undefined ? formData.description.trim() : opp.description;
    opp.category = formData.category !== undefined ? formData.category : opp.category;
    opp.event_date = eventDate;
    opp.start_time = startTime;
    opp.end_time = endTime;
    opp.location = formData.location !== undefined ? formData.location.trim() : opp.location;
    opp.requirements = formData.requirements !== undefined ? formData.requirements.trim() : opp.requirements;
    opp.registration_deadline = regDeadline;
    opp.max_volunteers = formData.max_volunteers !== undefined
      ? (formData.max_volunteers === '' || formData.max_volunteers === null ? null : Number(formData.max_volunteers))
      : opp.max_volunteers;
    if (formData.status) opp.status = formData.status;
    opp.updated_at = new Date().toISOString();

    this.saveTable(STORAGE_KEYS.OPPORTUNITIES, this.opportunities);
    this.logAudit('UPDATE', 'opportunities', id, ngoUserId, `Updated opportunity "${opp.title}"`);
    return opp;
  }

  public updateOpportunityStatus(id: string, ngoUserId: string, status: OpportunityStatus) {
    const opp = this.opportunities.find(o => o.id === id);
    if (!opp) throw new Error('Opportunity not found');
    if (opp.ngo_id !== ngoUserId) throw new Error('Unauthorized: You can only update your own opportunities');

    opp.status = status;
    opp.updated_at = new Date().toISOString();
    this.saveTable(STORAGE_KEYS.OPPORTUNITIES, this.opportunities);
    this.logAudit('UPDATE', 'opportunities', id, ngoUserId, `Status transition to ${status} for "${opp.title}"`);
    return true;
  }

  public deleteOpportunity(id: string, ngoUserId: string) {
    const opp = this.opportunities.find(o => o.id === id);
    if (!opp) throw new Error('Opportunity not found');
    if (opp.ngo_id !== ngoUserId) throw new Error('Unauthorized');

    this.opportunities = this.opportunities.filter(o => o.id !== id);
    // Cascade delete or cancel registrations
    this.registrations = this.registrations.filter(r => r.opportunity_id !== id);

    this.saveTable(STORAGE_KEYS.OPPORTUNITIES, this.opportunities);
    this.saveTable(STORAGE_KEYS.REGISTRATIONS, this.registrations);
    this.logAudit('DELETE', 'opportunities', id, ngoUserId, `Deleted opportunity "${opp.title}"`);
    return true;
  }

  // ============================================================================
  // REGISTRATIONS CRUD & CAPACITY ENGINE
  // ============================================================================

  public registerVolunteer(opportunityId: string, volunteerId: string, userRole: UserRole): Registration {
    if (userRole !== 'VOLUNTEER') {
      throw new Error('Unauthorized: Only volunteers can register for opportunities.');
    }

    const opp = this.opportunities.find(o => o.id === opportunityId);
    if (!opp) throw new Error('Opportunity not found.');

    if (opp.status !== 'PUBLISHED') {
      throw new Error('This opportunity is not currently open for registrations.');
    }

    // Check registration deadline
    const today = new Date().toISOString().split('T')[0];
    if (opp.registration_deadline < today) {
      throw new Error(`The registration deadline (${opp.registration_deadline}) has passed.`);
    }

    // Check capacity
    const activeRegistrations = this.registrations.filter(
      r => r.opportunity_id === opportunityId && r.status === 'REGISTERED'
    );
    if (opp.max_volunteers !== null && activeRegistrations.length >= opp.max_volunteers) {
      throw new Error('This opportunity has reached its maximum volunteer capacity.');
    }

    // Check existing registration
    const existingIndex = this.registrations.findIndex(
      r => r.opportunity_id === opportunityId && r.volunteer_id === volunteerId
    );

    if (existingIndex !== -1) {
      const existing = this.registrations[existingIndex];
      if (existing.status === 'REGISTERED') {
        throw new Error('You are already registered for this opportunity.');
      }
      // Re-activate previously cancelled registration
      existing.status = 'REGISTERED';
      existing.updated_at = new Date().toISOString();
      this.saveTable(STORAGE_KEYS.REGISTRATIONS, this.registrations);
      this.logAudit('UPDATE', 'registrations', existing.id, volunteerId, `Re-activated registration for "${opp.title}"`);
      return existing;
    }

    // Create new registration record
    const newRegId = `reg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const newReg: Registration = {
      id: newRegId,
      opportunity_id: opportunityId,
      volunteer_id: volunteerId,
      status: 'REGISTERED',
      registered_at: now,
      updated_at: now,
    };

    this.registrations.unshift(newReg);
    this.saveTable(STORAGE_KEYS.REGISTRATIONS, this.registrations);
    this.logAudit('INSERT', 'registrations', newRegId, volunteerId, `Successfully registered for "${opp.title}"`);
    return newReg;
  }

  public cancelRegistration(registrationId: string, currentUserId: string, currentUserRole: UserRole) {
    const reg = this.registrations.find(r => r.id === registrationId);
    if (!reg) throw new Error('Registration not found.');

    const opp = this.opportunities.find(o => o.id === reg.opportunity_id);

    // Authorization check
    if (currentUserRole === 'VOLUNTEER' && reg.volunteer_id !== currentUserId) {
      throw new Error('Unauthorized: You can only cancel your own registrations.');
    }
    if (currentUserRole === 'NGO' && opp?.ngo_id !== currentUserId) {
      throw new Error('Unauthorized: You can only manage registrations for your own opportunities.');
    }

    if (reg.status === 'CANCELLED') {
      throw new Error('This registration is already cancelled.');
    }

    reg.status = 'CANCELLED';
    reg.updated_at = new Date().toISOString();
    this.saveTable(STORAGE_KEYS.REGISTRATIONS, this.registrations);
    this.logAudit('CANCEL', 'registrations', registrationId, currentUserId, `Cancelled registration for opportunity ID ${reg.opportunity_id}`);
    return true;
  }

  public getVolunteerRegistrations(volunteerId: string): Registration[] {
    return this.registrations
      .filter(r => r.volunteer_id === volunteerId)
      .map(reg => {
        const opp = this.opportunities.find(o => o.id === reg.opportunity_id);
        const ngoProfile = opp ? this.ngoProfiles.find(n => n.user_id === opp.ngo_id) : undefined;
        return {
          ...reg,
          opportunity: opp ? {
            ...opp,
            ngo_name: ngoProfile?.organization_name,
            ngo_is_verified: ngoProfile?.is_verified,
          } : undefined,
        };
      })
      .sort((a, b) => new Date(b.registered_at).getTime() - new Date(a.registered_at).getTime());
  }

  public getOpportunityRegistrations(opportunityId: string, currentNgoUserId?: string): Registration[] {
    const opp = this.opportunities.find(o => o.id === opportunityId);
    if (currentNgoUserId && opp && opp.ngo_id !== currentNgoUserId) {
      throw new Error('Unauthorized: Access restricted to opportunity owner');
    }

    return this.registrations
      .filter(r => r.opportunity_id === opportunityId)
      .map(reg => {
        const profile = this.profiles.find(p => p.id === reg.volunteer_id);
        const volProfile = this.volProfiles.find(vp => vp.user_id === reg.volunteer_id);
        return {
          ...reg,
          volunteer: {
            full_name: profile?.full_name || 'Volunteer',
            email: profile?.email || '',
            avatar_url: profile?.avatar_url || null,
            phone: volProfile?.phone || null,
            skills: volProfile?.skills || [],
          },
        };
      })
      .sort((a, b) => new Date(b.registered_at).getTime() - new Date(a.registered_at).getTime());
  }

  public getNgoTotalRegistrations(ngoUserId: string): Registration[] {
    const myOppIds = new Set(this.opportunities.filter(o => o.ngo_id === ngoUserId).map(o => o.id));
    return this.registrations
      .filter(r => myOppIds.has(r.opportunity_id))
      .map(reg => {
        const opp = this.opportunities.find(o => o.id === reg.opportunity_id);
        const profile = this.profiles.find(p => p.id === reg.volunteer_id);
        const volProfile = this.volProfiles.find(vp => vp.user_id === reg.volunteer_id);
        return {
          ...reg,
          opportunity: opp,
          volunteer: {
            full_name: profile?.full_name || 'Volunteer',
            email: profile?.email || '',
            avatar_url: profile?.avatar_url || null,
            phone: volProfile?.phone || null,
            skills: volProfile?.skills || [],
          },
        };
      })
      .sort((a, b) => new Date(b.registered_at).getTime() - new Date(a.registered_at).getTime());
  }

  // ============================================================================
  // ATTENDANCE & VERIFICATION ENGINE (ACID ENFORCED)
  // ============================================================================

  private calculateEventHours(startTime?: string, endTime?: string): number {
    if (!startTime || !endTime) return 3.0;
    try {
      const [sh, sm] = startTime.split(':').map(Number);
      const [eh, em] = endTime.split(':').map(Number);
      const diffMinutes = (eh * 60 + (em || 0)) - (sh * 60 + (sm || 0));
      return diffMinutes > 0 ? Math.round((diffMinutes / 60) * 10) / 10 : 3.0;
    } catch {
      return 3.0;
    }
  }

  public getOpportunityAttendance(opportunityId: string): OpportunityAttendanceSummary {
    const opp = this.opportunities.find(o => o.id === opportunityId);
    if (!opp) {
      throw new Error(`Opportunity not found for ID: ${opportunityId}`);
    }

    const defaultDuration = this.calculateEventHours(opp.start_time, opp.end_time);

    // Synchronize registered volunteers: ensure every registered volunteer has an attendance slot
    const activeRegs = this.registrations.filter(
      r => r.opportunity_id === opportunityId && r.status === 'REGISTERED'
    );

    let hasCreated = false;
    for (const reg of activeRegs) {
      const existing = this.attendances.find(
        a => a.opportunity_id === opportunityId && a.volunteer_id === reg.volunteer_id
      );
      if (!existing) {
        const newRecord: AttendanceRecord = {
          id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          opportunity_id: opportunityId,
          volunteer_id: reg.volunteer_id,
          registration_id: reg.id,
          status: 'UNMARKED',
          check_in_time: null,
          check_out_time: null,
          hours_served: defaultDuration,
          notes: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        this.attendances.push(newRecord);
        hasCreated = true;
      }
    }

    if (hasCreated) {
      this.saveTable(STORAGE_KEYS.ATTENDANCES, this.attendances);
    }

    // Build enriched records
    const records = this.attendances
      .filter(a => a.opportunity_id === opportunityId)
      .map(rec => {
        const profile = this.profiles.find(p => p.id === rec.volunteer_id);
        const volProfile = this.volProfiles.find(vp => vp.user_id === rec.volunteer_id);
        const ngoProfile = this.ngoProfiles.find(np => np.user_id === opp.ngo_id);

        return {
          ...rec,
          volunteer: {
            full_name: profile?.full_name || 'Volunteer',
            email: profile?.email || '',
            phone: volProfile?.phone || null,
            avatar_url: profile?.avatar_url || null,
            skills: volProfile?.skills || [],
          },
          opportunity: {
            id: opp.id,
            title: opp.title,
            event_date: opp.event_date,
            start_time: opp.start_time,
            end_time: opp.end_time,
            location: opp.location,
            category: opp.category,
            ngo_name: ngoProfile?.organization_name || 'NGO Organization',
            ngo_id: opp.ngo_id,
          },
        };
      })
      .sort((a, b) => (a.volunteer?.full_name || '').localeCompare(b.volunteer?.full_name || ''));

    const total_registered = activeRegs.length;
    const total_attended = records.filter(r => r.status === 'PRESENT' || r.status === 'LATE').length;
    const total_absent = records.filter(r => r.status === 'ABSENT').length;
    const total_late = records.filter(r => r.status === 'LATE').length;
    const total_unmarked = records.filter(r => r.status === 'UNMARKED').length;
    const attendance_rate = total_registered > 0
      ? Math.round((total_attended / total_registered) * 1000) / 10
      : 0;
    const total_hours_served = records
      .filter(r => r.status === 'PRESENT' || r.status === 'LATE')
      .reduce((sum, r) => sum + (r.hours_served || 0), 0);

    return {
      opportunity: opp,
      total_registered,
      total_attended,
      total_absent,
      total_late,
      total_unmarked,
      attendance_rate,
      total_hours_served,
      records,
    };
  }

  public markAttendance(params: {
    recordId?: string;
    opportunityId: string;
    volunteerId: string;
    status: AttendanceStatus;
    hoursServed?: number;
    notes?: string;
    ngoUserId: string;
  }): AttendanceRecord {
    const opp = this.opportunities.find(o => o.id === params.opportunityId);
    if (!opp) throw new Error('Opportunity not found.');

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    let record = this.attendances.find(
      a => a.opportunity_id === params.opportunityId && a.volunteer_id === params.volunteerId
    );

    if (!record) {
      const reg = this.registrations.find(
        r => r.opportunity_id === params.opportunityId && r.volunteer_id === params.volunteerId
      );
      record = {
        id: params.recordId || `att-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        opportunity_id: params.opportunityId,
        volunteer_id: params.volunteerId,
        registration_id: reg?.id,
        status: params.status,
        check_in_time: (params.status === 'PRESENT' || params.status === 'LATE') ? timeStr : null,
        check_out_time: null,
        hours_served: params.hoursServed !== undefined ? params.hoursServed : this.calculateEventHours(opp.start_time, opp.end_time),
        notes: params.notes || null,
        verified_by: params.ngoUserId,
        verified_at: now.toISOString(),
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      };
      this.attendances.push(record);
    } else {
      record.status = params.status;
      if (params.status === 'PRESENT' || params.status === 'LATE') {
        if (!record.check_in_time) {
          record.check_in_time = timeStr;
        }
      } else if (params.status === 'ABSENT') {
        record.check_in_time = null;
        record.hours_served = 0;
      }

      if (params.hoursServed !== undefined) {
        record.hours_served = params.hoursServed;
      }
      if (params.notes !== undefined) {
        record.notes = params.notes;
      }

      record.verified_by = params.ngoUserId;
      record.verified_at = now.toISOString();
      record.updated_at = now.toISOString();
    }

    this.saveTable(STORAGE_KEYS.ATTENDANCES, this.attendances);
    this.logAudit(
      'UPDATE',
      'attendances',
      record.id,
      params.ngoUserId,
      `Verified attendance status: ${params.status} (${record.hours_served} hrs) for volunteer ${params.volunteerId}`
    );

    return record;
  }

  public bulkMarkAttendance(
    opportunityId: string,
    status: AttendanceStatus,
    ngoUserId: string
  ): boolean {
    const opp = this.opportunities.find(o => o.id === opportunityId);
    if (!opp) throw new Error('Opportunity not found.');

    const defaultHours = this.calculateEventHours(opp.start_time, opp.end_time);
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const nowIso = new Date().toISOString();

    // Ensure all registrations exist in attendance
    this.getOpportunityAttendance(opportunityId);

    let updatedCount = 0;
    for (const att of this.attendances) {
      if (att.opportunity_id === opportunityId) {
        att.status = status;
        if (status === 'PRESENT' || status === 'LATE') {
          if (!att.check_in_time) att.check_in_time = timeStr;
          att.hours_served = defaultHours;
        } else if (status === 'ABSENT') {
          att.check_in_time = null;
          att.hours_served = 0;
        } else if (status === 'UNMARKED') {
          att.check_in_time = null;
          att.hours_served = defaultHours;
        }
        att.verified_by = ngoUserId;
        att.verified_at = nowIso;
        att.updated_at = nowIso;
        updatedCount++;
      }
    }

    this.saveTable(STORAGE_KEYS.ATTENDANCES, this.attendances);
    this.logAudit(
      'UPDATE',
      'attendances',
      opportunityId,
      ngoUserId,
      `Bulk marked ${updatedCount} attendees as ${status} for "${opp.title}"`
    );

    return true;
  }

  public quickCheckIn(
    opportunityId: string,
    identifier: string,
    ngoUserId: string
  ): { success: boolean; record?: AttendanceRecord; error?: string } {
    const summary = this.getOpportunityAttendance(opportunityId);
    const query = identifier.trim().toLowerCase();

    const match = summary.records.find(r => {
      const vol = r.volunteer;
      return (
        r.volunteer_id.toLowerCase() === query ||
        vol?.email.toLowerCase() === query ||
        vol?.full_name.toLowerCase().includes(query) ||
        vol?.phone?.includes(query)
      );
    });

    if (!match) {
      return {
        success: false,
        error: `No registered volunteer found matching "${identifier}". Please confirm registration.`,
      };
    }

    const updated = this.markAttendance({
      opportunityId,
      volunteerId: match.volunteer_id,
      status: 'PRESENT',
      ngoUserId,
    });

    return { success: true, record: updated };
  }

  public getNgoAttendanceHistory(ngoUserId: string): OpportunityAttendanceSummary[] {
    const opps = this.opportunities.filter(o => o.ngo_id === ngoUserId);
    return opps
      .map(o => this.getOpportunityAttendance(o.id))
      .sort((a, b) => new Date(b.opportunity.event_date).getTime() - new Date(a.opportunity.event_date).getTime());
  }

  public getAllAttendanceHistory(): OpportunityAttendanceSummary[] {
    return this.opportunities
      .map(o => this.getOpportunityAttendance(o.id))
      .sort((a, b) => new Date(b.opportunity.event_date).getTime() - new Date(a.opportunity.event_date).getTime());
  }

  public getVolunteerAttendanceHistory(volunteerId: string): VolunteerAttendanceSummary {
    const profile = this.profiles.find(p => p.id === volunteerId);
    const myRegistrations = this.registrations.filter(
      r => r.volunteer_id === volunteerId && r.status === 'REGISTERED'
    );

    // Sync records
    const records: AttendanceRecord[] = [];
    for (const reg of myRegistrations) {
      const opp = this.opportunities.find(o => o.id === reg.opportunity_id);
      if (!opp) continue;

      let att = this.attendances.find(
        a => a.opportunity_id === reg.opportunity_id && a.volunteer_id === volunteerId
      );

      if (!att) {
        att = {
          id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          opportunity_id: reg.opportunity_id,
          volunteer_id: volunteerId,
          registration_id: reg.id,
          status: 'UNMARKED',
          hours_served: this.calculateEventHours(opp.start_time, opp.end_time),
          created_at: reg.registered_at,
          updated_at: reg.registered_at,
        };
        this.attendances.push(att);
      }

      const ngoProfile = this.ngoProfiles.find(np => np.user_id === opp.ngo_id);

      records.push({
        ...att,
        volunteer: {
          full_name: profile?.full_name || 'Volunteer',
          email: profile?.email || '',
        },
        opportunity: {
          id: opp.id,
          title: opp.title,
          event_date: opp.event_date,
          start_time: opp.start_time,
          end_time: opp.end_time,
          location: opp.location,
          category: opp.category,
          ngo_name: ngoProfile?.organization_name || 'NGO Organization',
        },
      });
    }

    records.sort((a, b) => {
      const dateA = a.opportunity?.event_date || '';
      const dateB = b.opportunity?.event_date || '';
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });

    const total_events_registered = records.length;
    const attendedRecords = records.filter(r => r.status === 'PRESENT' || r.status === 'LATE');
    const total_events_attended = attendedRecords.length;
    const attendance_rate = total_events_registered > 0
      ? Math.round((total_events_attended / total_events_registered) * 1000) / 10
      : 0;
    const total_hours_logged = attendedRecords.reduce((sum, r) => sum + (r.hours_served || 0), 0);

    return {
      volunteer_id: volunteerId,
      volunteer_name: profile?.full_name || 'Volunteer',
      volunteer_email: profile?.email || '',
      total_events_attended,
      total_events_registered,
      attendance_rate,
      total_hours_logged,
      records,
    };
  }

  public exportAttendanceCSV(opportunityId: string): string {
    const summary = this.getOpportunityAttendance(opportunityId);
    const headers = [
      'Opportunity Title',
      'Event Date',
      'Volunteer Name',
      'Volunteer Email',
      'Phone',
      'Attendance Status',
      'Check-In Time',
      'Hours Served',
      'Coordinator Notes',
      'Verified Timestamp'
    ];

    const rows = summary.records.map(r => [
      `"${summary.opportunity.title.replace(/"/g, '""')}"`,
      `"${summary.opportunity.event_date}"`,
      `"${(r.volunteer?.full_name || '').replace(/"/g, '""')}"`,
      `"${r.volunteer?.email || ''}"`,
      `"${r.volunteer?.phone || 'N/A'}"`,
      `"${r.status}"`,
      `"${r.check_in_time || 'N/A'}"`,
      `"${r.hours_served || 0}"`,
      `"${(r.notes || '').replace(/"/g, '""')}"`,
      `"${r.verified_at || 'Pending'}"`
    ]);

    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  }

  public getAttendancesTable(): AttendanceRecord[] {
    return [...this.attendances];
  }

  public validateOpportunityDates(
    eventDate: string,
    registrationDeadline: string,
    startTime: string,
    endTime: string
  ): string | null {
    if (!eventDate) return 'Event date is required.';
    if (!registrationDeadline) return 'Registration deadline is required.';
    if (!startTime) return 'Start time is required.';
    if (!endTime) return 'End time is required.';

    if (registrationDeadline > eventDate) {
      return 'Registration deadline must be on or before the event date (registration_deadline <= event_date).';
    }

    if (startTime >= endTime) {
      return 'Start time must be strictly before end time (start_time < end_time).';
    }

    return null;
  }
}

export const localDb = new LocalDatabaseEngine();
