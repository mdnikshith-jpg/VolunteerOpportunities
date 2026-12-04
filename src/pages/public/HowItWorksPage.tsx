import React from 'react';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { 
  Users, 
  Building2, 
  Search, 
  CheckCircle2, 
  CalendarCheck, 
  ShieldCheck, 
  ArrowRight,
  Database,
  Lock
} from 'lucide-react';

interface HowItWorksPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const HowItWorksPage: React.FC<HowItWorksPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-16">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          How VolunteerConnect Works
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-4 leading-relaxed">
          A transparent, role-separated management platform connecting non-profit organizations and civic volunteers with verified capacity tracking and data privacy.
        </p>
      </div>

      {/* Volunteer Workflow Steps */}
      <section className="space-y-8">
        <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">The Volunteer Journey</h2>
            <p className="text-xs text-slate-500">How community members discover and participate in activities</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="p-6">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block mb-2">Step 1</span>
            <h3 className="text-base font-bold text-slate-900 mb-2">Create a Profile</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Sign up as a Volunteer with email/password or Google authentication. Record your civic interests and skills.
            </p>
          </Card>

          <Card className="p-6">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block mb-2">Step 2</span>
            <h3 className="text-base font-bold text-slate-900 mb-2">Browse Initiatives</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Filter by environmental, educational, or welfare causes. Review requirements, timings, and verified NGO credentials.
            </p>
          </Card>

          <Card className="p-6">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block mb-2">Step 3</span>
            <h3 className="text-base font-bold text-slate-900 mb-2">Register with Capacity</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Reserve your spot before deadlines pass. Database constraints ensure duplicate registrations are blocked.
            </p>
          </Card>

          <Card className="p-6">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block mb-2">Step 4</span>
            <h3 className="text-base font-bold text-slate-900 mb-2">Coordinate & Manage</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Track upcoming commitments in your dashboard. Cancel easily if circumstances change to release your spot to others.
            </p>
          </Card>
        </div>
      </section>

      {/* NGO Workflow Steps */}
      <section className="space-y-8">
        <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">The NGO Organizer Journey</h2>
            <p className="text-xs text-slate-500">How organizations publish events and coordinate participants</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="p-6">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-2">Step 1</span>
            <h3 className="text-base font-bold text-slate-900 mb-2">Register Organization</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Set up your non-profit account with organization mission, contact information, and website verification.
            </p>
          </Card>

          <Card className="p-6">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-2">Step 2</span>
            <h3 className="text-base font-bold text-slate-900 mb-2">Draft or Publish</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Save drafts internally or publish opportunities with validated deadlines, location details, and capacity bounds.
            </p>
          </Card>

          <Card className="p-6">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-2">Step 3</span>
            <h3 className="text-base font-bold text-slate-900 mb-2">Receive Registrations</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              The platform prevents over-capacity signups automatically once maximum volunteer limits are reached.
            </p>
          </Card>

          <Card className="p-6">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-2">Step 4</span>
            <h3 className="text-base font-bold text-slate-900 mb-2">Manage Rosters</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Inspect participant rosters authorized under RLS security policies to coordinate safe and effective community work.
            </p>
          </Card>
        </div>
      </section>

      {/* CTA Box */}
      <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 text-center space-y-4">
        <h3 className="text-xl font-bold text-slate-900">Ready to Get Started?</h3>
        <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
          Explore current published opportunities or create an organization account to publish your next initiative.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button variant="primary" onClick={() => onNavigate('opportunities')}>
            Browse Opportunities
          </Button>
          <Button variant="outline" onClick={() => onNavigate('signup')}>
            Create Account
          </Button>
        </div>
      </div>

    </div>
  );
};
