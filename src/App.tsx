import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { Sidebar } from './components/common/Sidebar';
import { DatabaseStatusModal } from './components/database/DatabaseStatusModal';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { OpportunitiesPage } from './pages/public/OpportunitiesPage';
import { OpportunityDetailsPage } from './pages/public/OpportunityDetailsPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';

// Attendance & Verification Page
import { AttendancePage } from './pages/attendance/AttendancePage';

// Volunteer Pages
import { VolunteerDashboardPage } from './pages/volunteer/VolunteerDashboardPage';
import { VolunteerRegistrationsPage } from './pages/volunteer/VolunteerRegistrationsPage';
import { VolunteerProfilePage } from './pages/volunteer/VolunteerProfilePage';
import { VolunteerSettingsPage } from './pages/volunteer/VolunteerSettingsPage';

// NGO Pages
import { NgoDashboardPage } from './pages/ngo/NgoDashboardPage';
import { NgoOpportunitiesPage } from './pages/ngo/NgoOpportunitiesPage';
import { NgoCreateOpportunityPage } from './pages/ngo/NgoCreateOpportunityPage';
import { NgoEditOpportunityPage } from './pages/ngo/NgoEditOpportunityPage';
import { NgoRegistrationsPage } from './pages/ngo/NgoRegistrationsPage';
import { NgoVolunteersPage } from './pages/ngo/NgoVolunteersPage';
import { NgoProfilePage } from './pages/ngo/NgoProfilePage';
import { NgoSettingsPage } from './pages/ngo/NgoSettingsPage';

function AppContent() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [currentPage, setCurrentPage] = useState<string>('home');
  const [pageParams, setPageParams] = useState<any>({});
  const [isDbModalOpen, setIsDbModalOpen] = useState<boolean>(false);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  // Hash-based sync for browser history & direct links
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (!hash) {
        setCurrentPage('home');
        setPageParams({});
        return;
      }
      const [page, queryString] = hash.split('?');
      const params: any = {};
      if (queryString) {
        const searchParams = new URLSearchParams(queryString);
        searchParams.forEach((val, key) => {
          params[key] = val;
        });
      }
      setCurrentPage(page || 'home');
      setPageParams(params);
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (page: string, params: any = {}) => {
    setCurrentPage(page);
    setPageParams(params);

    // Build hash
    const queryParts = Object.entries(params)
      .filter(([_, v]) => v !== undefined && v !== null && typeof v !== 'object')
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
    const hash = queryParts.length > 0 ? `#${page}?${queryParts.join('&')}` : `#${page}`;
    window.location.hash = hash;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Role guarding
  const isVolunteerPage = currentPage.startsWith('volunteer-');
  const isNgoPage = currentPage.startsWith('ngo-');
  const isDashboardLayout = isVolunteerPage || isNgoPage;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Initializing VolunteerConnect...
          </p>
        </div>
      </div>
    );
  }

  // Render current view
  const renderCurrentPage = () => {
    // Unauthenticated access protection
    if (isVolunteerPage) {
      if (!isAuthenticated) {
        return (
          <LoginPage
            onNavigate={navigate}
            returnTo={currentPage}
            returnParams={pageParams}
          />
        );
      }
      if (user?.role !== 'VOLUNTEER') {
        return (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
            <h2 className="text-base font-bold text-slate-900">Access Restricted</h2>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              This section is reserved for volunteer accounts. You are currently logged in as an NGO.
            </p>
            <button
              onClick={() => navigate('ngo-dashboard')}
              className="text-xs font-bold text-emerald-700 underline"
            >
              Go to NGO Dashboard
            </button>
          </div>
        );
      }

      switch (currentPage) {
        case 'volunteer-dashboard':
          return <VolunteerDashboardPage key={refreshKey} onNavigate={navigate} />;
        case 'volunteer-registrations':
          return <VolunteerRegistrationsPage key={refreshKey} onNavigate={navigate} />;
        case 'volunteer-profile':
          return <VolunteerProfilePage key={refreshKey} />;
        case 'volunteer-attendance':
          return <AttendancePage initialRole="VOLUNTEER" onNavigate={navigate} />;
        case 'volunteer-settings':
          return <VolunteerSettingsPage onOpenDbModal={() => setIsDbModalOpen(true)} />;
        default:
          return <VolunteerDashboardPage key={refreshKey} onNavigate={navigate} />;
      }
    }

    if (isNgoPage) {
      if (!isAuthenticated) {
        return (
          <LoginPage
            onNavigate={navigate}
            returnTo={currentPage}
            returnParams={pageParams}
          />
        );
      }
      if (user?.role !== 'NGO') {
        return (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
            <h2 className="text-base font-bold text-slate-900">Access Restricted</h2>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              This section is reserved for NGO organizer accounts.
            </p>
            <button
              onClick={() => navigate('volunteer-dashboard')}
              className="text-xs font-bold text-emerald-700 underline"
            >
              Go to Volunteer Dashboard
            </button>
          </div>
        );
      }

      switch (currentPage) {
        case 'ngo-dashboard':
          return <NgoDashboardPage key={refreshKey} onNavigate={navigate} />;
        case 'ngo-opportunities':
          return <NgoOpportunitiesPage key={refreshKey} onNavigate={navigate} />;
        case 'ngo-create-opportunity':
          return <NgoCreateOpportunityPage onNavigate={navigate} />;
        case 'ngo-edit-opportunity':
          return (
            <NgoEditOpportunityPage
              key={pageParams.id}
              opportunityId={pageParams.id}
              onNavigate={navigate}
            />
          );
        case 'ngo-registrations':
          return (
            <NgoRegistrationsPage
              key={pageParams.opportunityId || 'all'}
              initialOpportunityId={pageParams.opportunityId}
              onNavigate={navigate}
            />
          );
        case 'ngo-attendance':
          return (
            <AttendancePage
              initialRole="NGO"
              initialOpportunityId={pageParams.opportunityId}
              onNavigate={navigate}
            />
          );
        case 'ngo-volunteers':
          return <NgoVolunteersPage key={refreshKey} />;
        case 'ngo-profile':
          return <NgoProfilePage key={refreshKey} />;
        case 'ngo-settings':
          return <NgoSettingsPage onOpenDbModal={() => setIsDbModalOpen(true)} />;
        default:
          return <NgoDashboardPage key={refreshKey} onNavigate={navigate} />;
      }
    }

    // Public & Auth Pages
    switch (currentPage) {
      case 'home':
        return <HomePage key={refreshKey} onNavigate={navigate} />;
      case 'attendance':
        return (
          <AttendancePage
            initialOpportunityId={pageParams.opportunityId}
            onNavigate={navigate}
          />
        );
      case 'opportunities':
        return <OpportunitiesPage key={refreshKey} onNavigate={navigate} />;
      case 'opportunity-details':
        return (
          <OpportunityDetailsPage
            key={pageParams.id}
            opportunityId={pageParams.id}
            onNavigate={navigate}
          />
        );
      case 'how-it-works':
        return <HowItWorksPage onNavigate={navigate} />;
      case 'about':
        return <AboutPage onNavigate={navigate} onOpenDbModal={() => setIsDbModalOpen(true)} />;
      case 'contact':
        return <ContactPage />;
      case 'login':
        return (
          <LoginPage
            onNavigate={navigate}
            returnTo={pageParams.returnTo}
            returnParams={pageParams.returnParams}
          />
        );
      case 'signup':
        return (
          <SignupPage
            onNavigate={navigate}
            defaultRole={pageParams.defaultRole}
          />
        );
      default:
        return <HomePage key={refreshKey} onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 font-sans antialiased selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* Universal Top Navigation */}
      <Navbar
        currentPage={currentPage}
        onNavigate={navigate}
        onOpenDbModal={() => setIsDbModalOpen(true)}
      />

      {/* Main Body Layout */}
      {isDashboardLayout ? (
        <div className="flex-1 flex flex-col md:flex-row bg-slate-50/60 min-h-[calc(100vh-4rem)]">
          <Sidebar currentPage={currentPage} onNavigate={navigate} />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl">
            {renderCurrentPage()}
          </main>
        </div>
      ) : (
        <main className="flex-1">
          {renderCurrentPage()}
        </main>
      )}

      {/* Universal Footer */}
      <Footer
        onNavigate={navigate}
        onOpenDbModal={() => setIsDbModalOpen(true)}
      />

      {/* Database Schema & Viva Evaluation Modal */}
      <DatabaseStatusModal
        isOpen={isDbModalOpen}
        onClose={() => setIsDbModalOpen(false)}
        onDataReset={() => setRefreshKey(prev => prev + 1)}
      />

    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ToastProvider>
  );
}
