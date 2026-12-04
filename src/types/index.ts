/**
 * Core Domain Types for VolunteerConnect Volunteering Management System
 * Academic Engineering Project
 */

export type UserRole = 'VOLUNTEER' | 'NGO';

export type OpportunityStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED';

export type RegistrationStatus = 'REGISTERED' | 'CANCELLED';

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED' | 'UNMARKED';

export interface AttendanceRecord {
  id: string;
  opportunity_id: string;
  volunteer_id: string;
  registration_id?: string;
  status: AttendanceStatus;
  check_in_time?: string | null;
  check_out_time?: string | null;
  hours_served: number;
  notes?: string | null;
  verified_by?: string;
  verified_at?: string;
  created_at: string;
  updated_at: string;

  // Joined entity metadata for presentation
  volunteer?: {
    full_name: string;
    email: string;
    phone?: string | null;
    avatar_url?: string | null;
    skills?: string[];
  };
  opportunity?: {
    id: string;
    title: string;
    event_date: string;
    start_time: string;
    end_time: string;
    location: string;
    category: string;
    ngo_name?: string;
    ngo_id?: string;
  };
}

export interface OpportunityAttendanceSummary {
  opportunity: Opportunity;
  total_registered: number;
  total_attended: number;
  total_absent: number;
  total_late: number;
  total_unmarked: number;
  attendance_rate: number;
  total_hours_served: number;
  records: AttendanceRecord[];
}

export interface VolunteerAttendanceSummary {
  volunteer_id: string;
  volunteer_name: string;
  volunteer_email: string;
  total_events_attended: number;
  total_events_registered: number;
  attendance_rate: number;
  total_hours_logged: number;
  records: AttendanceRecord[];
}

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  avatar_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface VolunteerProfile {
  id: string;
  user_id: string;
  phone?: string | null;
  skills: string[];
  interests: string[];
  created_at: string;
  updated_at: string;
}

export interface NgoProfile {
  id: string;
  user_id: string;
  organization_name: string;
  description?: string | null;
  phone?: string | null;
  website?: string | null;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Opportunity {
  id: string;
  ngo_id: string;
  title: string;
  description: string;
  category: string;
  event_date: string;
  start_time: string;
  end_time: string;
  location: string;
  requirements?: string | null;
  registration_deadline: string;
  max_volunteers: number | null;
  status: OpportunityStatus;
  created_at: string;
  updated_at: string;
  
  // Enriched presentation fields
  registered_count?: number;
  ngo_name?: string;
  ngo_is_verified?: boolean;
  ngo_avatar_url?: string | null;
  user_registration_status?: RegistrationStatus | null;
}

export interface Registration {
  id: string;
  opportunity_id: string;
  volunteer_id: string;
  status: RegistrationStatus;
  registered_at: string;
  updated_at: string;
  
  // Joined opportunity & volunteer details
  opportunity?: Opportunity;
  volunteer?: {
    full_name: string;
    email: string;
    avatar_url?: string | null;
    phone?: string | null;
    skills?: string[];
  };
  volunteer_name?: string;
  volunteer_email?: string;
  volunteer_phone?: string | null;
}

export interface OpportunityFiltersState {
  search: string;
  category: string;
  location: string;
  date: string;
  availability: 'all' | 'available' | 'full';
  sortBy: 'date_asc' | 'date_desc' | 'deadline_asc' | 'title_asc';
}

export interface OpportunityFormData {
  title: string;
  description: string;
  category: string;
  event_date: string;
  start_time: string;
  end_time: string;
  location: string;
  requirements: string;
  registration_deadline: string;
  max_volunteers: number | '' | null;
  status: OpportunityStatus;
}

export interface AppNotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}
