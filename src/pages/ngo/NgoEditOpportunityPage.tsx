import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { dataService } from '../../services/dataService';
import { Opportunity, OpportunityFormData } from '../../types';
import { OpportunityForm } from '../../components/opportunity/OpportunityForm';
import { Skeleton } from '../../components/common/Skeleton';
import { Alert } from '../../components/common/Alert';

interface NgoEditOpportunityPageProps {
  opportunityId: string;
  onNavigate: (page: string, params?: any) => void;
}

export const NgoEditOpportunityPage: React.FC<NgoEditOpportunityPageProps> = ({
  opportunityId,
  onNavigate,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadOpp() {
      setIsLoading(true);
      const opp = await dataService.getOpportunityById(opportunityId, user?.id);
      if (!opp) {
        setError('Opportunity not found.');
      } else if (opp.ngo_id !== user?.id) {
        setError('Access denied: You do not own this opportunity.');
      } else {
        setOpportunity(opp);
      }
      setIsLoading(false);
    }
    loadOpp();
  }, [opportunityId, user?.id]);

  const handleSubmit = async (formData: OpportunityFormData) => {
    if (!user) return { success: false, error: 'Unauthorized' };
    const result = await dataService.updateOpportunity(opportunityId, user.id, formData);
    if (result.success) {
      showToast('Opportunity updated successfully', 'success');
      onNavigate('ngo-opportunities');
      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto py-8 space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !opportunity) {
    return (
      <div className="max-w-3xl mx-auto py-12">
        <Alert type="error">{error || 'Opportunity could not be loaded.'}</Alert>
      </div>
    );
  }

  return (
    <div className="py-2">
      <OpportunityForm
        initialData={{
          title: opportunity.title,
          description: opportunity.description,
          category: opportunity.category,
          event_date: opportunity.event_date,
          start_time: opportunity.start_time,
          end_time: opportunity.end_time,
          location: opportunity.location,
          requirements: opportunity.requirements || '',
          registration_deadline: opportunity.registration_deadline,
          max_volunteers: opportunity.max_volunteers,
          status: opportunity.status,
        }}
        onSubmit={handleSubmit}
        onCancel={() => onNavigate('ngo-opportunities')}
        isEditMode
      />
    </div>
  );
};
