import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { dataService } from '../../services/dataService';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Textarea } from '../../components/common/Textarea';
import { Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';
import { StatusBadge } from '../../components/common/StatusBadge';
import { 
  Building2, 
  Phone, 
  Globe, 
  ShieldCheck, 
  Save, 
  User, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

export const NgoProfilePage: React.FC = () => {
  const { user, ngoProfile, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [orgName, setOrgName] = useState(ngoProfile?.organization_name || '');
  const [description, setDescription] = useState(ngoProfile?.description || '');
  const [phone, setPhone] = useState(ngoProfile?.phone || '');
  const [website, setWebsite] = useState(ngoProfile?.website || '');
  const [representativeName, setRepresentativeName] = useState(user?.full_name || '');

  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (ngoProfile) {
      setOrgName(ngoProfile.organization_name || '');
      setDescription(ngoProfile.description || '');
      setPhone(ngoProfile.phone || '');
      setWebsite(ngoProfile.website || '');
    }
    if (user) {
      setRepresentativeName(user.full_name);
    }
  }, [ngoProfile, user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!orgName.trim() || !description.trim()) {
      setFeedback({ type: 'error', text: 'Organization name and description are required.' });
      return;
    }

    setIsSaving(true);
    setFeedback(null);

    const result = await dataService.updateNgoProfile(user.id, {
      organization_name: orgName.trim(),
      description: description.trim(),
      phone: phone.trim(),
      website: website.trim(),
    });

    setIsSaving(false);

    if (result.success) {
      showToast('Organization profile updated successfully', 'success');
      setFeedback({ type: 'success', text: 'Organization details have been saved.' });
      await refreshProfile();
    } else {
      setFeedback({ type: 'error', text: result.error || 'Failed to update organization profile.' });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Organization Profile
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Maintain your NGO details, public mission, contact channels, and official verification state.
        </p>
      </div>

      {/* Verification Status Card */}
      <Card className="p-5 border-slate-200 bg-slate-50/70">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${ngoProfile?.is_verified ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm">Official Platform Verification</span>
                {ngoProfile?.is_verified ? (
                  <StatusBadge status="VERIFIED_NGO" size="sm" />
                ) : (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                    Standard Profile
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1 max-w-xl leading-relaxed">
                {ngoProfile?.is_verified
                  ? 'This organization is verified in the database (is_verified = true). The "Verified NGO" badge is displayed alongside all published initiatives.'
                  : 'This organization is currently in standard unverified state (is_verified = false). Verification status is directly managed in the PostgreSQL database table.'}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {feedback && (
        <Alert type={feedback.type} onClose={() => setFeedback(null)}>
          {feedback.text}
        </Alert>
      )}

      {/* Form */}
      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSave} className="space-y-5">
          
          <Input
            id="ngo-prof-orgname"
            label="Organization Name"
            required
            value={orgName}
            onChange={e => setOrgName(e.target.value)}
            leftIcon={<Building2 className="w-4 h-4 text-slate-400" />}
          />

          <Input
            id="ngo-prof-representative"
            label="Account Representative Name"
            disabled
            value={representativeName}
            helperText="The user account currently administering this organization."
            leftIcon={<User className="w-4 h-4 text-slate-400" />}
          />

          <Textarea
            id="ngo-prof-description"
            label="Organization Description & Mission"
            required
            rows={4}
            value={description}
            onChange={e => setDescription(e.target.value)}
            helperText="Communicates your organization's purpose to prospective volunteers."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="ngo-prof-phone"
              label="Contact Phone"
              placeholder="+1 (555) 019-2834"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              leftIcon={<Phone className="w-4 h-4 text-slate-400" />}
            />

            <Input
              id="ngo-prof-website"
              label="Official Website"
              placeholder="https://greenroots.org"
              value={website}
              onChange={e => setWebsite(e.target.value)}
              leftIcon={<Globe className="w-4 h-4 text-slate-400" />}
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <Button
              type="submit"
              variant="primary"
              isLoading={isSaving}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Save Organization Changes
            </Button>
          </div>

        </form>
      </Card>

    </div>
  );
};
