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
  OpportunityFiltersState, 
  OpportunityFormData,
  OpportunityStatus,
  UserRole
} from '../types';
import { localDb } from '../lib/localDatabase';

export const dataService = {
  // Always true for our self-contained local persistent database engine
  isLocalDatabase: () => true,

  // Reset demo store to initial state (for presentation & viva)
  resetDemoData: () => {
    return localDb.resetToDefaults();
  },

  // Get database health & statistics for viva inspection modal
  getDatabaseStats: () => {
    return localDb.getStats();
  },

  getAuditLogs: () => {
    return localDb.getAuditLogs();
  },

  subscribeToChanges: (cb: () => void) => {
    return localDb.subscribe(cb);
  },

  // ============================================================================
  // OPPORTUNITIES
  // ============================================================================
  
  async getOpportunities(
    filters?: Partial<OpportunityFiltersState>,
    currentUserId?: string,
    currentUserRole?: UserRole
  ): Promise<Opportunity[]> {
    return localDb.getOpportunities(filters, currentUserId, currentUserRole);
  },

  async getOpportunityById(id: string, currentUserId?: string): Promise<Opportunity | null> {
    return localDb.getOpportunityById(id, currentUserId);
  },

  async getNgoOpportunities(ngoUserId: string): Promise<Opportunity[]> {
    return localDb.getNgoOpportunities(ngoUserId);
  },

  async createOpportunity(
    ngoUserId: string,
    formData: OpportunityFormData
  ): Promise<{ success: boolean; data?: Opportunity; error?: string }> {
    try {
      const newOpp = localDb.createOpportunity(ngoUserId, formData);
      return { success: true, data: newOpp };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to create opportunity' };
    }
  },

  async updateOpportunity(
    id: string,
    ngoUserId: string,
    formData: Partial<OpportunityFormData>
  ): Promise<{ success: boolean; data?: Opportunity; error?: string }> {
    try {
      const opp = localDb.updateOpportunity(id, ngoUserId, formData);
      return { success: true, data: opp };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to update opportunity' };
    }
  },

  async updateOpportunityStatus(
    id: string,
    status: OpportunityStatus,
    ngoUserId?: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      if (!ngoUserId) throw new Error('NGO user identity required');
      localDb.updateOpportunityStatus(id, ngoUserId, status);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Status update error' };
    }
  },

  async closeOpportunity(id: string, ngoUserId: string): Promise<{ success: boolean; error?: string }> {
    try {
      localDb.updateOpportunityStatus(id, ngoUserId, 'CLOSED');
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Close opportunity error' };
    }
  },

  async deleteOpportunity(id: string, ngoUserId: string): Promise<{ success: boolean; error?: string }> {
    try {
      localDb.deleteOpportunity(id, ngoUserId);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Delete error' };
    }
  },

  // ============================================================================
  // REGISTRATIONS
  // ============================================================================

  async registerForOpportunity(
    opportunityId: string,
    volunteerId: string,
    userRole: UserRole = 'VOLUNTEER'
  ): Promise<{ success: boolean; error?: string; registration?: Registration }> {
    try {
      const reg = localDb.registerVolunteer(opportunityId, volunteerId, userRole);
      return { success: true, registration: reg };
    } catch (err: any) {
      return { success: false, error: err.message || 'Registration failed' };
    }
  },

  async cancelRegistration(
    registrationId: string,
    currentUserId: string,
    currentUserRole: UserRole
  ): Promise<{ success: boolean; error?: string }> {
    try {
      localDb.cancelRegistration(registrationId, currentUserId, currentUserRole);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to cancel registration' };
    }
  },

  async getVolunteerRegistrations(volunteerId: string): Promise<Registration[]> {
    return localDb.getVolunteerRegistrations(volunteerId);
  },

  async getNgoOpportunityRegistrations(
    opportunityId: string,
    ngoUserId?: string
  ): Promise<{ success: boolean; data?: Registration[]; error?: string }> {
    try {
      const regs = localDb.getOpportunityRegistrations(opportunityId, ngoUserId);
      return { success: true, data: regs };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to retrieve registrations' };
    }
  },

  async getNgoRegistrations(ngoUserId: string): Promise<{ success: boolean; data?: Registration[]; error?: string }> {
    try {
      const regs = localDb.getNgoTotalRegistrations(ngoUserId);
      return { success: true, data: regs };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to retrieve registrations' };
    }
  },

  // ============================================================================
  // PROFILES
  // ============================================================================

  async getProfile(userId: string): Promise<{ profile: UserProfile; volunteer?: VolunteerProfile; ngo?: NgoProfile } | null> {
    return localDb.getFullUserProfile(userId);
  },

  async updateVolunteerProfile(
    userId: string,
    data: { full_name?: string; phone?: string; skills?: string[]; interests?: string[]; avatar_url?: string }
  ): Promise<{ success: boolean; error?: string }> {
    try {
      localDb.updateVolunteer(userId, data);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Profile update error' };
    }
  },

  async updateNgoProfile(
    userId: string,
    data: { full_name?: string; organization_name?: string; description?: string; phone?: string; website?: string; avatar_url?: string }
  ): Promise<{ success: boolean; error?: string }> {
    try {
      localDb.updateNgo(userId, data);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'NGO profile update error' };
    }
  },

  // ============================================================================
  // ATTENDANCE & VERIFICATION
  // ============================================================================

  async getOpportunityAttendance(opportunityId: string): Promise<OpportunityAttendanceSummary> {
    return localDb.getOpportunityAttendance(opportunityId);
  },

  async markAttendance(params: {
    recordId?: string;
    opportunityId: string;
    volunteerId: string;
    status: AttendanceStatus;
    hoursServed?: number;
    notes?: string;
    ngoUserId: string;
  }): Promise<{ success: boolean; data?: AttendanceRecord; error?: string }> {
    try {
      const data = localDb.markAttendance(params);
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to mark attendance' };
    }
  },

  async bulkMarkAttendance(
    opportunityId: string,
    status: AttendanceStatus,
    ngoUserId: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      localDb.bulkMarkAttendance(opportunityId, status, ngoUserId);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to bulk mark attendance' };
    }
  },

  async quickCheckIn(
    opportunityId: string,
    identifier: string,
    ngoUserId: string
  ): Promise<{ success: boolean; record?: AttendanceRecord; error?: string }> {
    try {
      return localDb.quickCheckIn(opportunityId, identifier, ngoUserId);
    } catch (err: any) {
      return { success: false, error: err.message || 'Check-in failed' };
    }
  },

  async getNgoAttendanceHistory(ngoUserId: string): Promise<OpportunityAttendanceSummary[]> {
    return localDb.getNgoAttendanceHistory(ngoUserId);
  },

  async getAllAttendanceHistory(): Promise<OpportunityAttendanceSummary[]> {
    return localDb.getAllAttendanceHistory();
  },

  async getVolunteerAttendanceHistory(volunteerId: string): Promise<VolunteerAttendanceSummary> {
    return localDb.getVolunteerAttendanceHistory(volunteerId);
  },

  downloadAttendanceCSV(opportunityId: string, filename?: string) {
    const csvContent = localDb.exportAttendanceCSV(opportunityId);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename || `attendance-roster-${opportunityId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  // ============================================================================
  // VALIDATION HELPERS
  // ============================================================================

  validateOpportunityDates(
    eventDate: string,
    registrationDeadline: string,
    startTime: string,
    endTime: string
  ): string | null {
    return localDb.validateOpportunityDates(eventDate, registrationDeadline, startTime, endTime);
  }
};
