import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { dataService } from '../../services/dataService';
import { OpportunityFormData } from '../../types';
import { OpportunityForm } from '../../components/opportunity/OpportunityForm';

interface NgoCreateOpportunityPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const NgoCreateOpportunityPage: React.FC<NgoCreateOpportunityPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const handleSubmit = async (formData: OpportunityFormData) => {
    if (!user) return { success: false, error: 'User session expired.' };

    const result = await dataService.createOpportunity(user.id, formData);
    if (result.success) {
      showToast(
        formData.status === 'PUBLISHED'
          ? 'Opportunity successfully published!'
          : 'Opportunity saved as draft.',
        'success'
      );
      onNavigate('ngo-opportunities');
      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  };

  return (
    <div className="py-2">
      <OpportunityForm
        onSubmit={handleSubmit}
        onCancel={() => onNavigate('ngo-opportunities')}
      />
    </div>
  );
};
