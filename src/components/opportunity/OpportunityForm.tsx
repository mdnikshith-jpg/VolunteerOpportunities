import React, { useState } from 'react';
import { OpportunityFormData, OpportunityStatus } from '../../types';
import { Input } from '../common/Input';
import { Textarea } from '../common/Textarea';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { Alert } from '../common/Alert';
import { Card } from '../common/Card';
import { Calendar, Clock, MapPin, Users, FileText, CheckCircle2, Save } from 'lucide-react';

interface OpportunityFormProps {
  initialData?: Partial<OpportunityFormData>;
  onSubmit: (formData: OpportunityFormData) => Promise<{ success: boolean; error?: string }>;
  onCancel: () => void;
  isEditMode?: boolean;
}

const CATEGORIES = [
  'Environment',
  'Education',
  'Community Support',
  'Healthcare & Wellness',
  'Youth & Senior Care',
  'Disaster Relief',
  'Animal Welfare',
];

export const OpportunityForm: React.FC<OpportunityFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isEditMode = false,
}) => {
  const [formData, setFormData] = useState<OpportunityFormData>({
    title: initialData?.title || '',
    description: initialData?.description || '',
    category: initialData?.category || CATEGORIES[0],
    event_date: initialData?.event_date || '',
    start_time: initialData?.start_time || '09:00',
    end_time: initialData?.end_time || '13:00',
    location: initialData?.location || '',
    requirements: initialData?.requirements || '',
    registration_deadline: initialData?.registration_deadline || '',
    max_volunteers: initialData?.max_volunteers ?? 20,
    status: initialData?.status || 'PUBLISHED',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!formData.title.trim()) {
      errs.title = 'Opportunity title is required.';
    } else if (formData.title.trim().length < 5) {
      errs.title = 'Title must be at least 5 characters.';
    }

    if (!formData.description.trim()) {
      errs.description = 'Please provide an activity description.';
    }

    if (!formData.location.trim()) {
      errs.location = 'Physical or venue location is required.';
    }

    if (!formData.event_date) {
      errs.event_date = 'Event date is required.';
    }

    if (!formData.registration_deadline) {
      errs.registration_deadline = 'Registration deadline is required.';
    }

    if (formData.event_date && formData.registration_deadline) {
      if (formData.registration_deadline > formData.event_date) {
        errs.registration_deadline = 'Registration deadline must be on or before the event date.';
      }
    }

    if (!formData.start_time) {
      errs.start_time = 'Start time is required.';
    }

    if (!formData.end_time) {
      errs.end_time = 'End time is required.';
    }

    if (formData.start_time && formData.end_time) {
      if (formData.start_time >= formData.end_time) {
        errs.end_time = 'End time must be later than start time.';
      }
    }

    if (formData.max_volunteers !== '' && formData.max_volunteers !== null) {
      const val = Number(formData.max_volunteers);
      if (isNaN(val) || val <= 0) {
        errs.max_volunteers = 'Maximum volunteers must be a positive number (leave blank for unlimited).';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleFieldChange = (field: keyof OpportunityFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  const handleSubmitWithStatus = async (targetStatus: OpportunityStatus) => {
    setGeneralError(null);
    const updatedData = { ...formData, status: targetStatus };

    if (!validate()) {
      setGeneralError('Please resolve the highlighted validation errors before submitting.');
      return;
    }

    setIsSubmitting(true);
    const res = await onSubmit(updatedData);
    setIsSubmitting(false);

    if (!res.success) {
      setGeneralError(res.error || 'Failed to save opportunity.');
    }
  };

  return (
    <Card className="max-w-3xl mx-auto border-slate-200 shadow-sm p-6 sm:p-8">
      <div className="mb-6 pb-4 border-b border-slate-100">
        <h2 className="text-xl font-bold text-slate-900">
          {isEditMode ? 'Edit Volunteering Opportunity' : 'Create Volunteering Opportunity'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Provide complete, accurate activity details. Published opportunities will be immediately visible for community volunteer registrations.
        </p>
      </div>

      {generalError && (
        <Alert type="error" className="mb-6" onClose={() => setGeneralError(null)}>
          {generalError}
        </Alert>
      )}

      <form onSubmit={e => e.preventDefault()} className="space-y-6">
        {/* Title */}
        <Input
          id="opp-title"
          label="Opportunity Title"
          required
          placeholder="e.g. Weekend Lake Cleanup & Tree Planting"
          value={formData.title}
          onChange={e => handleFieldChange('title', e.target.value)}
          error={errors.title}
        />

        {/* Category & Capacity Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            id="opp-category"
            label="Cause Category"
            required
            value={formData.category}
            onChange={e => handleFieldChange('category', e.target.value)}
          >
            {CATEGORIES.map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>

          <Input
            id="opp-capacity"
            type="number"
            label="Maximum Volunteers (Capacity Limit)"
            placeholder="e.g. 25 (Leave blank for no limit)"
            value={formData.max_volunteers ?? ''}
            onChange={e => handleFieldChange('max_volunteers', e.target.value === '' ? null : e.target.value)}
            error={errors.max_volunteers}
            helperText="System automatically stops registrations when capacity is reached."
            leftIcon={<Users className="w-4 h-4 text-slate-400" />}
          />
        </div>

        {/* Description */}
        <Textarea
          id="opp-description"
          label="Detailed Description"
          required
          rows={4}
          placeholder="Describe the purpose of the activity, what volunteers will do, and community impact..."
          value={formData.description}
          onChange={e => handleFieldChange('description', e.target.value)}
          error={errors.description}
        />

        {/* Date and Time Group */}
        <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span>Schedule & Deadlines</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="opp-event-date"
              type="date"
              label="Event Date"
              required
              value={formData.event_date}
              onChange={e => handleFieldChange('event_date', e.target.value)}
              error={errors.event_date}
            />

            <Input
              id="opp-deadline"
              type="date"
              label="Registration Deadline"
              required
              value={formData.registration_deadline}
              onChange={e => handleFieldChange('registration_deadline', e.target.value)}
              error={errors.registration_deadline}
              helperText="Must be on or before the event date."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="opp-start-time"
              type="time"
              label="Start Time"
              required
              value={formData.start_time}
              onChange={e => handleFieldChange('start_time', e.target.value)}
              error={errors.start_time}
              leftIcon={<Clock className="w-4 h-4 text-slate-400" />}
            />

            <Input
              id="opp-end-time"
              type="time"
              label="End Time"
              required
              value={formData.end_time}
              onChange={e => handleFieldChange('end_time', e.target.value)}
              error={errors.end_time}
              helperText="Must be after start time."
              leftIcon={<Clock className="w-4 h-4 text-slate-400" />}
            />
          </div>
        </div>

        {/* Location */}
        <Input
          id="opp-location"
          label="Event Location / Address"
          required
          placeholder="e.g. Pine Lake Park, North Pavilion, 1200 Lake Dr"
          value={formData.location}
          onChange={e => handleFieldChange('location', e.target.value)}
          error={errors.location}
          leftIcon={<MapPin className="w-4 h-4 text-slate-400" />}
        />

        {/* Requirements */}
        <Textarea
          id="opp-requirements"
          label="Volunteer Requirements & What to Bring (Optional)"
          rows={3}
          placeholder="e.g. Closed-toe shoes, reusable water bottle, minimum age 16..."
          value={formData.requirements}
          onChange={e => handleFieldChange('requirements', e.target.value)}
          helperText="Communicates guidelines and equipment needed to prospective volunteers."
        />

        {/* Actions Bar */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleSubmitWithStatus('DRAFT')}
              disabled={isSubmitting}
              isLoading={isSubmitting && formData.status === 'DRAFT'}
              leftIcon={<Save className="w-4 h-4" />}
              className="w-full sm:w-auto"
            >
              Save Draft
            </Button>

            <Button
              type="button"
              variant="primary"
              onClick={() => handleSubmitWithStatus('PUBLISHED')}
              disabled={isSubmitting}
              isLoading={isSubmitting && formData.status === 'PUBLISHED'}
              leftIcon={<CheckCircle2 className="w-4 h-4" />}
              className="w-full sm:w-auto"
            >
              {isEditMode ? 'Update & Publish' : 'Publish Opportunity'}
            </Button>
          </div>
        </div>
      </form>
    </Card>
  );
};
