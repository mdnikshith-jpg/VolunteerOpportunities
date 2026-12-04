import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Alert } from '../../components/common/Alert';
import { Shield, KeyRound, Database, CheckCircle2 } from 'lucide-react';

interface VolunteerSettingsPageProps {
  onOpenDbModal: () => void;
}

export const VolunteerSettingsPage: React.FC<VolunteerSettingsPageProps> = ({ onOpenDbModal }) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setFeedback('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setFeedback('Passwords do not match.');
      return;
    }
    showToast('Password updated successfully', 'success');
    setFeedback(null);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Account Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Manage your volunteer credentials, security options, and platform preferences.
        </p>
      </div>

      {/* Account Info */}
      <Card className="p-6">
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-600" />
          <span>Security & Authorization</span>
        </h3>
        <div className="space-y-3 text-xs">
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">Account Role</span>
            <span className="font-bold text-slate-900">{user?.role}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">Primary Email</span>
            <span className="font-semibold text-slate-900">{user?.email}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">Row Level Security (RLS)</span>
            <span className="text-emerald-700 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Enforced by PostgreSQL
            </span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100">
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenDbModal}
            leftIcon={<Database className="w-3.5 h-3.5 text-emerald-600" />}
          >
            Inspect Local Database & Schema
          </Button>
        </div>
      </Card>

      {/* Password Change Simulation */}
      <Card className="p-6">
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-emerald-600" />
          <span>Update Password</span>
        </h3>

        {feedback && (
          <Alert type="error" className="mb-4" onClose={() => setFeedback(null)}>
            {feedback}
          </Alert>
        )}

        <form onSubmit={handlePasswordUpdate} className="space-y-4">
          <Input
            type="password"
            label="Current Password"
            placeholder="••••••••"
            value={currentPassword}
            onChange={e => setCurrentPassword(e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              type="password"
              label="New Password"
              placeholder="••••••••"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
            />
            <Input
              type="password"
              label="Confirm New Password"
              placeholder="••••••••"
              value={confirmNewPassword}
              onChange={e => setConfirmNewPassword(e.target.value)}
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm">
              Change Password
            </Button>
          </div>
        </form>
      </Card>

    </div>
  );
};
