import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { UserRole } from '../../types';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Textarea } from '../../components/common/Textarea';
import { Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';
import { 
  HeartHandshake, 
  UserCheck, 
  Building2, 
  Mail, 
  Lock, 
  Phone, 
  Globe, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

interface SignupPageProps {
  onNavigate: (page: string, params?: any) => void;
  defaultRole?: UserRole;
}

export const SignupPage: React.FC<SignupPageProps> = ({ onNavigate, defaultRole = 'VOLUNTEER' }) => {
  const { signup, signInWithGoogle } = useAuth();
  const { showToast } = useToast();

  const [role, setRole] = useState<UserRole>(defaultRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Volunteer fields
  const [phone, setPhone] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [interestsInput, setInterestsInput] = useState('');

  // NGO fields
  const [orgName, setOrgName] = useState('');
  const [orgDescription, setOrgDescription] = useState('');
  const [website, setWebsite] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!fullName.trim()) errs.fullName = 'Full name is required.';
    if (!email.trim() || !email.includes('@')) errs.email = 'A valid email address is required.';
    if (!password || password.length < 6) errs.password = 'Password must be at least 6 characters.';
    if (password !== confirmPassword) errs.confirmPassword = 'Passwords do not match.';

    if (role === 'NGO') {
      if (!orgName.trim()) errs.orgName = 'Organization name is required.';
      if (!orgDescription.trim()) errs.orgDescription = 'Please provide an organization description.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    if (!validate()) {
      setGeneralError('Please correct the errors in the form.');
      return;
    }

    setIsLoading(true);

    const skills = skillsInput
      ? skillsInput.split(',').map(s => s.trim()).filter(Boolean)
      : [];
    const interests = interestsInput
      ? interestsInput.split(',').map(s => s.trim()).filter(Boolean)
      : [];

    const extraData =
      role === 'VOLUNTEER'
        ? { phone, skills, interests }
        : {
            organization_name: orgName,
            description: orgDescription,
            phone,
            website,
          };

    const result = await signup({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      role,
      organizationName: role === 'NGO' ? orgName.trim() : undefined,
    });
    setIsLoading(false);

    if (result.success) {
      showToast(`Account created successfully as ${role}!`, 'success');
      if (role === 'NGO') {
        onNavigate('ngo-dashboard');
      } else {
        onNavigate('volunteer-dashboard');
      }
    } else {
      setGeneralError(result.error || 'Failed to create account.');
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12 sm:py-16">
      
      {/* Brand Header */}
      <div className="text-center mb-8">
        <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto mb-4 shadow-sm">
          <HeartHandshake className="w-7 h-7" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Create an Account
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
          Join VolunteerConnect to discover or manage volunteering initiatives
        </p>
      </div>

      <Card className="p-6 sm:p-8 shadow-sm">
        
        {/* Role Selector Tabs (Mandatory 2 roles in MVP) */}
        <div className="mb-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Select Your Role
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              id="role-select-volunteer"
              onClick={() => setRole('VOLUNTEER')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                role === 'VOLUNTEER'
                  ? 'border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-600/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <UserCheck className={`w-5 h-5 mb-2 ${role === 'VOLUNTEER' ? 'text-emerald-600' : 'text-slate-400'}`} />
              <div className="text-sm font-bold text-slate-900">Volunteer</div>
              <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                Discover causes, register for events, and manage participations.
              </div>
            </button>

            <button
              type="button"
              id="role-select-ngo"
              onClick={() => setRole('NGO')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                role === 'NGO'
                  ? 'border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-600/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <Building2 className={`w-5 h-5 mb-2 ${role === 'NGO' ? 'text-emerald-600' : 'text-slate-400'}`} />
              <div className="text-sm font-bold text-slate-900">NGO Organization</div>
              <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                Publish opportunities, set capacity limits, and review registrations.
              </div>
            </button>
          </div>
        </div>

        {generalError && (
          <Alert type="error" className="mb-6" onClose={() => setGeneralError(null)}>
            {generalError}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Common Account Fields */}
          <div className="space-y-4">
            <Input
              id="signup-fullname"
              label={role === 'NGO' ? 'Representative Full Name' : 'Your Full Name'}
              required
              placeholder={role === 'NGO' ? 'e.g. Sarah Jenkins' : 'e.g. Alex Rivera'}
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              error={errors.fullName}
            />

            <Input
              id="signup-email"
              type="email"
              label="Email Address"
              required
              placeholder="you@domain.org"
              value={email}
              onChange={e => setEmail(e.target.value)}
              error={errors.email}
              leftIcon={<Mail className="w-4 h-4 text-slate-400" />}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="signup-password"
                type="password"
                label="Password"
                required
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                error={errors.password}
                leftIcon={<Lock className="w-4 h-4 text-slate-400" />}
              />

              <Input
                id="signup-confirm-password"
                type="password"
                label="Confirm Password"
                required
                placeholder="••••••••"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                error={errors.confirmPassword}
                leftIcon={<Lock className="w-4 h-4 text-slate-400" />}
              />
            </div>
          </div>

          {/* Role-Specific Fields */}
          {role === 'VOLUNTEER' ? (
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Volunteer Profile Details
              </div>

              <Input
                id="signup-phone"
                label="Phone Number (Optional)"
                placeholder="e.g. +1 (555) 234-5678"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                leftIcon={<Phone className="w-4 h-4 text-slate-400" />}
              />

              <Input
                id="signup-skills"
                label="Skills (Comma-separated)"
                placeholder="e.g. First Aid, Event Planning, Tree Planting, Tutoring"
                value={skillsInput}
                onChange={e => setSkillsInput(e.target.value)}
                helperText="Helps organizers understand your background."
              />

              <Input
                id="signup-interests"
                label="Causes / Interests (Comma-separated)"
                placeholder="e.g. Environment, Education, Senior Care"
                value={interestsInput}
                onChange={e => setInterestsInput(e.target.value)}
              />
            </div>
          ) : (
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Organization Details
              </div>

              <Input
                id="signup-orgname"
                label="Organization Name"
                required
                placeholder="e.g. Hope Harvest Community Center"
                value={orgName}
                onChange={e => setOrgName(e.target.value)}
                error={errors.orgName}
                leftIcon={<Building2 className="w-4 h-4 text-slate-400" />}
              />

              <Textarea
                id="signup-orgdescription"
                label="Organization Mission & Description"
                required
                rows={3}
                placeholder="Briefly describe your organization's mission and regular community operations..."
                value={orgDescription}
                onChange={e => setOrgDescription(e.target.value)}
                error={errors.orgDescription}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="signup-orgphone"
                  label="Contact Phone"
                  placeholder="e.g. +1 (555) 019-2834"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  leftIcon={<Phone className="w-4 h-4 text-slate-400" />}
                />

                <Input
                  id="signup-orgwebsite"
                  label="Website URL"
                  placeholder="https://organization.org"
                  value={website}
                  onChange={e => setWebsite(e.target.value)}
                  leftIcon={<Globe className="w-4 h-4 text-slate-400" />}
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  All newly registered NGOs start with <code className="bg-slate-200/60 px-1 py-0.5 rounded">is_verified = false</code>. Verification status is granted by administrators in the database.
                </span>
              </div>
            </div>
          )}

          <Button
            id="signup-submit-btn"
            type="submit"
            variant="primary"
            className="w-full mt-6"
            isLoading={isLoading}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Create {role === 'NGO' ? 'NGO' : 'Volunteer'} Account
          </Button>

        </form>

        <div className="mt-6 text-center text-xs text-slate-500">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-bold text-emerald-700 hover:text-emerald-800 underline cursor-pointer"
          >
            Sign in
          </button>
        </div>

      </Card>
    </div>
  );
};
