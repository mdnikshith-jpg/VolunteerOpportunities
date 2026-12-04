import React, { useState, useEffect } from 'react';
import { Opportunity, OpportunityFiltersState } from '../../types';
import { dataService } from '../../services/dataService';
import { OpportunityCard } from '../../components/opportunity/OpportunityCard';
import { OpportunityFilters } from '../../components/opportunity/OpportunityFilters';
import { EmptyState } from '../../components/common/EmptyState';
import { Skeleton } from '../../components/common/Skeleton';
import { Alert } from '../../components/common/Alert';
import { useAuth } from '../../context/AuthContext';
import { Compass, Sparkles, FilterX } from 'lucide-react';

interface OpportunitiesPageProps {
  onNavigate: (page: string, params?: any) => void;
}

const DEFAULT_FILTERS: OpportunityFiltersState = {
  search: '',
  category: 'all',
  location: '',
  date: '',
  availability: 'all',
  sortBy: 'date_asc',
};

const CATEGORIES = [
  'Environment',
  'Education',
  'Community Support',
  'Healthcare & Wellness',
  'Youth & Senior Care',
  'Disaster Relief',
  'Animal Welfare',
];

export const OpportunitiesPage: React.FC<OpportunitiesPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [filters, setFilters] = useState<OpportunityFiltersState>(DEFAULT_FILTERS);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOpportunities = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await dataService.getOpportunities(filters, user?.id, user?.role);
      // For public discovery, show PUBLISHED opportunities
      const visible = data.filter(o => o.status === 'PUBLISHED');
      setOpportunities(visible);
    } catch (err: any) {
      setError('Failed to fetch opportunities from the database. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
  }, [filters, user?.id]);

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1.5">
          <Compass className="w-4 h-4" />
          <span>Explore Causes & Initiatives</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Volunteering Opportunities
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
          Discover verified civic volunteering projects across various non-profit organizations. Filter by cause, location, and real-time registration capacity.
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert type="error" className="mb-6" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Filters Toolbar */}
      <OpportunityFilters
        filters={filters}
        onChange={setFilters}
        onReset={handleResetFilters}
        categories={CATEGORIES}
      />

      {/* Results Section */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs sm:text-sm font-medium text-slate-500">
            Showing <strong className="text-slate-800">{opportunities.length}</strong> active published opportunities
          </p>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Skeleton className="h-80 w-full" count={6} />
          </div>
        ) : opportunities.length === 0 ? (
          /* Empty / No-Results State */
          <EmptyState
            icon={<FilterX className="w-8 h-8 text-slate-400" />}
            title="No Opportunities Found"
            description="We could not find any active opportunities matching your current search or filter criteria."
            actionLabel="Reset All Filters"
            onAction={handleResetFilters}
          />
        ) : (
          /* Multi-column grid on desktop, single-column on mobile */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {opportunities.map(opp => (
              <OpportunityCard
                key={opp.id}
                opportunity={opp}
                onViewDetails={id => onNavigate('opportunity-details', { id })}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
