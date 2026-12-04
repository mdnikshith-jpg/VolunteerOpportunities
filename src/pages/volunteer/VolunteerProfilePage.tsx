import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { dataService } from '../../services/dataService';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';
import { User, Phone, CheckCircle2, Save, Mail } from 'lucide-react';

export const VolunteerProfilePage: React.FC = () => {
  const { user, volunteerProfile, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(volunteerProfile?.phone || '');
  const [skillsInput, setSkillsInput] = useState(volunteerProfile?.skills?.join(', ') || '');
  const [interestsInput, setInterestsInput] = useState(volunteerProfile?.interests?.join(', ') || '');

  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (user) setFullName(user.full_name);
    if (volunteerProfile) {
      setPhone(volunteerProfile.phone || '');
      setSkillsInput(volunteerProfile.skills?.join(', ') || '');
      setInterestsInput(volunteerProfile.interests?.join(', ') || '');
    }
  }, [user, volunteerProfile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!fullName.trim()) {
      setMessage({ type: 'error', text: 'Full name is required.' });
      return;
    }

    setIsSaving(true);
    setMessage(null);

    const skills = skillsInput.split(',').map(s => s.trim()).filter(Boolean);
    const interests = interestsInput.split(',').map(s => s.trim()).filter(Boolean);

    const result = await dataService.updateVolunteerProfile(user.id, {
      full_name: fullName.trim(),
      phone: phone.trim(),
      skills,
      interests,
    });

    setIsSaving(false);

    if (result.success) {
      showToast('Profile updated successfully', 'success');
      setMessage({ type: 'success', text: 'Your volunteer profile details have been saved.' });
      await refreshProfile();
    } else {
      setMessage({ type: 'error', text: result.error || 'Failed to update profile.' });
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Volunteer Profile
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Keep your contact information, community skills, and civic interests up to date.
        </p>
      </div>

      {message && (
        <Alert type={message.type} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSave} className="space-y-5">
          
          <Input
            id="prof-fullname"
            label="Full Name"
            required
            value={fullName}
            onChange={e => setFullName(e.target.value)}
            leftIcon={<User className="w-4 h-4 text-slate-400" />}
          />

          <Input
            id="prof-email"
            label="Email Address"
            disabled
            value={user?.email || ''}
            helperText="Email is managed via your central authentication account."
            leftIcon={<Mail className="w-4 h-4 text-slate-400" />}
          />

          <Input
            id="prof-phone"
            label="Phone Number"
            placeholder="e.g. +1 (555) 234-5678"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            helperText="Allows NGOs to contact you with urgent schedule or venue changes."
            leftIcon={<Phone className="w-4 h-4 text-slate-400" />}
          />

          <Input
            id="prof-skills"
            label="Volunteer Skills (Comma-separated)"
            placeholder="First Aid, Translation, Carpentry, Event Logistics"
            value={skillsInput}
            onChange={e => setSkillsInput(e.target.value)}
            helperText="Separate multiple skills with commas."
          />

          <Input
            id="prof-interests"
            label="Causes of Interest (Comma-separated)"
            placeholder="Environment, Youth Mentorship, Senior Care, Animal Welfare"
            value={interestsInput}
            onChange={e => setInterestsInput(e.target.value)}
            helperText="Separate multiple causes with commas."
          />

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <Button
              type="submit"
              variant="primary"
              isLoading={isSaving}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Save Profile Changes
            </Button>
          </div>

        </form>
      </Card>
    </div>
  );
};
