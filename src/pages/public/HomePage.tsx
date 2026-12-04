import React, { useEffect, useState } from 'react';
import { Opportunity } from '../../types';
import { dataService } from '../../services/dataService';
import { OpportunityCard } from '../../components/opportunity/OpportunityCard';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { Skeleton } from '../../components/common/Skeleton';
import { motion } from 'motion/react';
import { 
  Compass, 
  HeartHandshake, 
  Building2, 
  Users, 
  CalendarCheck, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  ClipboardCheck,
  Search,
  Filter
} from 'lucide-react';

interface HomePageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [featuredOpportunities, setFeaturedOpportunities] = useState<Opportunity[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadFeatured() {
      setIsLoading(true);
      const all = await dataService.getOpportunities({ availability: 'all' });
      // Pick 3 published opportunities for featured display
      const published = all.filter(o => o.status === 'PUBLISHED').slice(0, 3);
      setFeaturedOpportunities(published);
      setIsLoading(false);
    }
    loadFeatured();
  }, []);

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 sm:pt-20 pb-12 sm:pb-16 overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-emerald-50/40 via-white to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl mx-auto text-center space-y-6"
          >
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/80 text-emerald-800 text-xs font-semibold border border-emerald-200/80"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Centralized Volunteering Management Platform</span>
            </motion.div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Find a Cause Worth <span className="text-emerald-600 underline decoration-emerald-300 decoration-wavy decoration-2">Showing Up</span> For.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Discover volunteering opportunities from NGOs, register for activities that match your interests, and take part in meaningful community work.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                id="hero-explore-btn"
                variant="primary"
                size="lg"
                onClick={() => onNavigate('opportunities')}
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="w-full sm:w-auto"
              >
                Explore Opportunities
              </Button>

              <Button
                id="hero-join-volunteer-btn"
                variant="secondary"
                size="lg"
                onClick={() => onNavigate('signup', { defaultRole: 'VOLUNTEER' })}
                className="w-full sm:w-auto"
              >
                Join as Volunteer
              </Button>

              <Button
                id="hero-ngo-btn"
                variant="outline"
                size="lg"
                onClick={() => onNavigate('signup', { defaultRole: 'NGO' })}
                leftIcon={<Building2 className="w-4 h-4 text-emerald-600" />}
                className="w-full sm:w-auto"
              >
                For NGOs
              </Button>
            </div>

            <div className="pt-4 flex items-center justify-center gap-6 text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Verified NGO Profiles</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Real-Time Capacity Check</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>No Fake Metrics</span>
              </div>
            </div>

          </motion.div>
        </div>
      </section>

      {/* 2. PLATFORM CONCEPT & ARCHITECTURE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            A Dual-Sided Management Platform
          </h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            VolunteerConnect bridges non-profit organizations and civic volunteers with dedicated workflows, role-based controls, and deterministic capacity limits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Volunteer Workflow Card */}
          <Card className="p-6 sm:p-8 border-slate-200 hover:border-emerald-200 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-5">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              For Volunteers
            </h3>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Explore civic opportunities categorized by cause, venue, and date. Register securely with instantaneous capacity confirmation and manage your commitments.
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 mb-6">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Filter by category, location, and date availability</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Single-click registration with duplicate prevention</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Personal registrations dashboard with cancellation option</span>
              </li>
            </ul>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('opportunities')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Browse Open Opportunities
            </Button>
          </Card>

          {/* NGO Workflow Card */}
          <Card className="p-6 sm:p-8 border-slate-200 hover:border-emerald-200 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center mb-5">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              For Non-Profit Organizations (NGOs)
            </h3>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Publish community initiatives with explicit deadlines, schedules, requirements, and volunteer caps. Monitor registrations in real-time.
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 mb-6">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Draft, publish, edit, and close event opportunities</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Deterministic capacity enforcement (max_volunteers limit)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Live attendee roster viewing with authorized contact details</span>
              </li>
            </ul>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('signup', { defaultRole: 'NGO' })}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Register Your Organization
            </Button>
          </Card>
        </div>
      </section>

      {/* 3. FEATURED OPPORTUNITIES PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
              <CalendarCheck className="w-4 h-4" />
              <span>Upcoming Initiatives</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Featured Community Activities
            </h2>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate('opportunities')}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            View All Opportunities
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-80 w-full" count={3} />
          </div>
        ) : featuredOpportunities.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredOpportunities.map(opp => (
              <OpportunityCard
                key={opp.id}
                opportunity={opp}
                onViewDetails={(id: string) => onNavigate('opportunity-details', { id })}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No published opportunities available at this moment.</p>
        )}
      </section>

      {/* 4. HOW IT WORKS (3 SIMPLE STEPS) */}
      <section className="bg-slate-50/80 border-y border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              How the System Works
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              From civic discovery to verified on-ground participation in three straightforward steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs relative"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center text-sm mb-4">
                1
              </div>
              <h4 className="text-base font-bold text-slate-900 mb-2">
                Discover Opportunities
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Filter initiatives by environmental, educational, or community causes. Review dates, locations, schedules, and volunteer requirements.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs relative"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center text-sm mb-4">
                2
              </div>
              <h4 className="text-base font-bold text-slate-900 mb-2">
                Register with Capacity Control
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Secure your slot before deadlines pass. The local database backend atomically enforces capacity limits and blocks duplicate registrations.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs relative"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center text-sm mb-4">
                3
              </div>
              <h4 className="text-base font-bold text-slate-900 mb-2">
                Coordinate with NGOs
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                NGO organizers receive organized participant rosters to coordinate gear, arrival times, and community safety.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 5. FINAL CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          whileHover={{ scale: 1.01 }}
          transition={{ duration: 0.3 }}
          className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 lg:p-16 text-center max-w-4xl mx-auto shadow-xl"
        >
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-4">
            Ready to Connect with Meaningful Work?
          </h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto mb-8 leading-relaxed">
            Join civic volunteers taking direct action, or publish opportunities for your registered NGO organization today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              variant="primary"
              size="lg"
              onClick={() => onNavigate('opportunities')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="w-full sm:w-auto"
            >
              Explore Opportunities
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => onNavigate('signup')}
              className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-white border border-slate-700"
            >
              Create an Account
            </Button>
          </div>
        </motion.div>
      </section>

    </div>
  );
};
