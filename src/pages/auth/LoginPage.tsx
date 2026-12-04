import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';
import { HeartHandshake, LogIn, Sparkles, User, Building2, Lock, Mail } from 'lucide-react';

interface LoginPageProps {
  onNavigate: (page: string, params?: any) => void;
  returnTo?: string;
  returnParams?: any;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate, returnTo, returnParams }) => {
  const { login, signInWithGoogle, switchDemoUser } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSuccessfulAuth = (role?: string) => {
    if (returnTo) {
      onNavigate(returnTo, returnParams);
    } else if (role === 'NGO') {
      onNavigate('ngo-dashboard');
    } else {
      onNavigate('volunteer-dashboard');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please provide both email and password.');
      return;
    }

    setIsLoading(true);
    const result = await login(email.trim(), password);
    setIsLoading(false);

    if (result.success) {
      showToast('Logged in successfully', 'success');
      handleSuccessfulAuth();
    } else {
      setErrorMessage(result.error || 'Authentication failed. Please verify your credentials.');
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    const result = await signInWithGoogle();
    setIsLoading(false);

    if (result.success) {
      showToast('Signed in with Google', 'success');
      handleSuccessfulAuth();
    } else {
      setErrorMessage(result.error || 'Google authentication could not be completed.');
    }
  };

  const handleQuickDemo = (role: 'VOLUNTEER' | 'NGO') => {
    if (role === 'VOLUNTEER') {
      switchDemoUser('VOLUNTEER', 'alex.rivera@example.com');
      showToast('Switched to Demo Volunteer: Alex Rivera', 'success');
      onNavigate('volunteer-dashboard');
    } else {
      switchDemoUser('NGO', 'contact@greenroots.org');
      showToast('Switched to Demo NGO: GreenRoots Environmental Action', 'success');
      onNavigate('ngo-dashboard');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-20">
      
      {/* Brand Header */}
      <div className="text-center mb-8">
        <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto mb-4 shadow-sm">
          <HeartHandshake className="w-7 h-7" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Welcome Back
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
          Sign in to your VolunteerConnect account
        </p>
      </div>

      <Card className="p-6 sm:p-8 shadow-sm">
        
        {/* Quick Viva / Demo Switcher Banner */}
        <div className="mb-6 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <div className="flex items-center justify-between gap-1 mb-2">
            <span className="font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Demo Quick Sign-In</span>
            </span>
            <span className="text-[10px] text-slate-400">For Viva / Evaluation</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemo('VOLUNTEER')}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-500 text-slate-700 font-medium text-left transition-colors cursor-pointer"
            >
              <span className="block font-bold text-[11px] text-emerald-700">Alex Rivera</span>
              <span className="block text-[10px] text-slate-500">Volunteer Demo</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('NGO')}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-500 text-slate-700 font-medium text-left transition-colors cursor-pointer"
            >
              <span className="block font-bold text-[11px] text-emerald-700">GreenRoots NGO</span>
              <span className="block text-[10px] text-slate-500">Verified NGO Demo</span>
            </button>
          </div>
        </div>

        {errorMessage && (
          <Alert type="error" className="mb-5" onClose={() => setErrorMessage(null)}>
            {errorMessage}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="login-email"
            type="email"
            label="Email Address"
            required
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            leftIcon={<Mail className="w-4 h-4 text-slate-400" />}
          />

          <Input
            id="login-password"
            type="password"
            label="Password"
            required
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            leftIcon={<Lock className="w-4 h-4 text-slate-400" />}
          />

          <Button
            id="login-submit-btn"
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={isLoading}
            leftIcon={<LogIn className="w-4 h-4" />}
          >
            Sign In
          </Button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-slate-400 font-semibold">Or continue with</span>
          </div>
        </div>

        {/* Google OAuth button */}
        <Button
          type="button"
          variant="outline"
          className="w-full justify-center"
          onClick={handleGoogleLogin}
          disabled={isLoading}
        >
          <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          Google Authentication
        </Button>

        {/* Footer link to sign up */}
        <div className="mt-6 text-center text-xs text-slate-500">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={() => onNavigate('signup')}
            className="font-bold text-emerald-700 hover:text-emerald-800 underline cursor-pointer"
          >
            Create an account
          </button>
        </div>

      </Card>
    </div>
  );
};
