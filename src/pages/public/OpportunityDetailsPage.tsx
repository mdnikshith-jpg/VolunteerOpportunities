import React, { useState, useEffect } from 'react';
import { Opportunity } from '../../types';
import { dataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Card } from '../../components/common/Card';
import { Alert } from '../../components/common/Alert';
import { Skeleton } from '../../components/common/Skeleton';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Building2, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft,
  Share2,
  CalendarCheck,
  FileCheck2,
  Lock
} from 'lucide-react';

interface OpportunityDetailsPageProps {
  opportunityId: string;
  onNavigate: (page: string, params?: any) => void;
}

export const OpportunityDetailsPage: React.FC<OpportunityDetailsPageProps> = ({
  opportunityId,
  onNavigate,
}) => {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchDetails = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const opp = await dataService.getOpportunityById(opportunityId, user?.id);
      setOpportunity(opp);
    } catch (err) {
      setErrorMessage('Could not load opportunity details.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [opportunityId, user?.id]);

  const handleRegister = async () => {
    if (!isAuthenticated || !user) {
      onNavigate('login', { returnTo: 'opportunity-details', returnParams: { id: opportunityId } });
      return;
    }

    if (user.role !== 'VOLUNTEER') {
      showToast('Only volunteers can register for opportunities.', 'warning');
      return;
    }

    setIsRegistering(true);
    setErrorMessage(null);

    const result = await dataService.registerForOpportunity(opportunityId, user.id, user.role);
    setIsRegistering(false);

    if (result.success) {
      showToast('Registration successful! You are signed up for this activity.', 'success');
      await fetchDetails();
    } else {
      setErrorMessage(result.error || 'Registration failed.');
      showToast(result.error || 'Registration could not be completed.', 'error');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!opportunity) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-900 mb-2">Opportunity Not Found</h2>
        <p className="text-sm text-slate-600 mb-6">The requested volunteering activity does not exist or has been removed.</p>
        <Button variant="outline" onClick={() => onNavigate('opportunities')}>
          Back to Opportunities
        </Button>
      </div>
    );
  }

  // Determine state logic
  const today = new Date().toISOString().split('T')[0];
  const isExpired = opportunity.registration_deadline < today || opportunity.event_date < today;
  const isFull = opportunity.max_volunteers !== null && (opportunity.registered_count || 0) >= opportunity.max_volunteers;
  const isClosed = opportunity.status === 'CLOSED';
  const isRegistered = opportunity.user_registration_status === 'REGISTERED';
  const isVolunteer = user?.role === 'VOLUNTEER';
  const isOwningNgo = user?.id === opportunity.ngo_id;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      
      {/* Back button */}
      <button
        onClick={() => onNavigate('opportunities')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-700 mb-6 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to All Opportunities</span>
      </button>

      {errorMessage && (
        <Alert type="error" className="mb-6" onClose={() => setErrorMessage(null)}>
          {errorMessage}
        </Alert>
      )}

      {/* Main Details Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden p-6 sm:p-10 mb-8">
        
        {/* Category & Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-slate-100">
          <Badge variant="default" size="md">
            {opportunity.category}
          </Badge>

          <div className="flex items-center gap-2">
            <StatusBadge status={opportunity.status} />
            {isExpired && !isClosed && <StatusBadge status="EXPIRED" />}
            {isFull && !isClosed && !isExpired && <StatusBadge status="FULL" />}
            {isRegistered && <StatusBadge status="REGISTERED" />}
          </div>
        </div>

        {/* Opportunity Title */}
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
          {opportunity.title}
        </h1>

        {/* Organizing NGO Profile Banner */}
        <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 mb-8">
          <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 shadow-2xs">
            <Building2 className="w-6 h-6 text-emerald-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-slate-900 truncate">
                {opportunity.ngo_name}
              </h3>
              {opportunity.ngo_is_verified && (
                <StatusBadge status="VERIFIED_NGO" size="sm" />
              )}
            </div>
            <p className="text-xs text-slate-500 truncate">
              Organizing Non-Profit Organization
            </p>
          </div>
        </div>

        {/* Essential Activity Specs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 p-5 rounded-2xl bg-slate-50/70 border border-slate-200/70 text-sm">
          <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
                Activity Date
              </span>
              <span className="font-semibold text-slate-900 block mt-0.5">
                {opportunity.event_date}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
                Activity Time
              </span>
              <span className="font-semibold text-slate-900 block mt-0.5">
                {opportunity.start_time} - {opportunity.end_time}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
                Event Location
              </span>
              <span className="font-semibold text-slate-900 block mt-0.5">
                {opportunity.location}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Users className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
                Capacity Status
              </span>
              <span className="font-semibold text-slate-900 block mt-0.5">
                {opportunity.max_volunteers ? (
                  <>
                    <strong className="text-emerald-700">{opportunity.registered_count || 0}</strong> of {opportunity.max_volunteers} volunteers registered
                    {opportunity.max_volunteers - (opportunity.registered_count || 0) > 0 && (
                      <span className="text-slate-500 font-normal text-xs ml-1.5">
                        ({opportunity.max_volunteers - (opportunity.registered_count || 0)} spots left)
                      </span>
                    )}
                  </>
                ) : (
                  'Open registration (No maximum limit)'
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Deadline Notice */}
        <div className="mb-8 p-4 rounded-xl border border-amber-200/80 bg-amber-50/70 text-xs sm:text-sm text-amber-900 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CalendarCheck className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              Registration Deadline: <strong>{opportunity.registration_deadline}</strong>
            </span>
          </div>
          {isExpired && (
            <span className="font-bold text-rose-700">Deadline Passed</span>
          )}
        </div>

        {/* Description Section */}
        <div className="space-y-4 mb-8">
          <h2 className="text-lg font-bold text-slate-900">
            About the Activity
          </h2>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
            {opportunity.description}
          </p>
        </div>

        {/* Requirements Section */}
        {opportunity.requirements && (
          <div className="space-y-3 mb-8 pt-6 border-t border-slate-100">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-emerald-600" />
              <span>Volunteer Requirements & Guidelines</span>
            </h2>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {opportunity.requirements}
            </div>
          </div>
        )}

        {/* State-Dependent Action Area */}
        <div className="pt-6 border-t border-slate-200">
          
          {/* Case 1: Already Registered */}
          {isRegistered ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                <div>
                  <h4 className="text-sm font-bold text-emerald-950">You Are Registered</h4>
                  <p className="text-xs text-emerald-800">Your spot is secured. Review instructions in your registrations dashboard.</p>
                </div>
              </div>
              <Button
                variant="primary"
                size="md"
                onClick={() => onNavigate('volunteer-registrations')}
              >
                View My Registrations
              </Button>
            </div>
          ) : isClosed ? (
            /* Case 2: Opportunity Closed by NGO */
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-100 border border-slate-200 text-slate-600">
              <Lock className="w-5 h-5 text-slate-500 shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-slate-800">Registration Closed</h4>
                <p className="text-xs text-slate-500">This volunteering event is closed by the organizing NGO and is no longer accepting participants.</p>
              </div>
            </div>
          ) : isExpired ? (
            /* Case 3: Registration Deadline Passed */
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <h4 className="text-sm font-bold">Registration Closed</h4>
                <p className="text-xs">The registration deadline ({opportunity.registration_deadline}) has passed.</p>
              </div>
            </div>
          ) : isFull ? (
            /* Case 4: Capacity Limit Reached */
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900">
              <Users className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <h4 className="text-sm font-bold">Registration Full</h4>
                <p className="text-xs">All {opportunity.max_volunteers} volunteer positions for this activity have been filled.</p>
              </div>
            </div>
          ) : !isAuthenticated ? (
            /* Case 5: Unauthenticated User */
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Join this Volunteering Activity</h4>
                <p className="text-xs text-slate-500 mt-0.5">Please sign in or create a free volunteer profile to register.</p>
              </div>
              <Button
                id="login-to-register-btn"
                variant="primary"
                size="md"
                onClick={() => onNavigate('login', { returnTo: 'opportunity-details', returnParams: { id: opportunityId } })}
              >
                Login to Register
              </Button>
            </div>
          ) : isOwningNgo ? (
            /* Case 6: Owning NGO Viewing Their Event */
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-600">
                <strong className="text-slate-900 block font-semibold">You are viewing your own NGO opportunity.</strong>
                You can edit this activity or inspect registered volunteer profiles.
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onNavigate('ngo-edit-opportunity', { id: opportunityId })}
                >
                  Edit Opportunity
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onNavigate('ngo-registrations', { opportunityId })}
                >
                  View Registrations ({opportunity.registered_count || 0})
                </Button>
              </div>
            </div>
          ) : user?.role === 'NGO' ? (
            /* Case 7: Other NGO */
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
              You are signed in with an NGO account. Only registered volunteer profiles can participate in community activities.
            </div>
          ) : (
            /* Case 8: Volunteer Logged In and Eligible -> Register Now! */
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-600">
                <span className="font-semibold text-slate-900 block">Immediate Confirmation</span>
                Your slot will be reserved immediately upon registration.
              </div>
              <Button
                id="register-now-btn"
                variant="primary"
                size="lg"
                onClick={handleRegister}
                isLoading={isRegistering}
                leftIcon={<CheckCircle2 className="w-5 h-5" />}
                className="w-full sm:w-auto"
              >
                Register Now
              </Button>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
