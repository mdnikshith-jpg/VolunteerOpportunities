import React from 'react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { motion } from 'motion/react';
import { 
  HeartHandshake, 
  Database, 
  ShieldCheck, 
  Layers, 
  Terminal, 
  CheckCircle2, 
  Code2,
  Users
} from 'lucide-react';

interface AboutPageProps {
  onNavigate: (page: string, params?: any) => void;
  onOpenDbModal: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate, onOpenDbModal }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      
      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center max-w-3xl mx-auto space-y-4"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
          <HeartHandshake className="w-3.5 h-3.5 text-emerald-600" />
          <span>Academic Engineering Project</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          About VolunteerConnect
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          VolunteerConnect is a centralized web platform engineered to connect non-governmental organizations (NGOs) and civic volunteers with structured activity discovery, atomic capacity management, and verified data workflows.
        </p>
      </motion.div>

      {/* Core Architectural Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900 mb-2">
            Role-Based Access
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Strict authorization policies ensure that volunteers only manage their own registrations, while NGOs only manage their own opportunities.
          </p>
        </Card>

        <Card className="p-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
            <Database className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900 mb-2">
            Deterministic Capacity
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Automatic capacity tracking stops over-registration when the volunteer ceiling is hit. Unique constraints prevent duplicate registrations.
          </p>
        </Card>

        <Card className="p-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900 mb-2">
            Normalized Schema
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Relational tables for Profiles, Volunteer Profiles, NGO Profiles, Opportunities, and Registrations linked by foreign keys and constraints.
          </p>
        </Card>
      </div>

      {/* Academic Engineering Context & Viva Demonstration */}
      <Card className="p-6 sm:p-8 border-slate-200 bg-slate-50/70">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Code2 className="w-5 h-5 text-emerald-600" />
              <span>Engineering & Viva Demonstration Notes</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Comprehensive full-stack architecture designed for peer review and academic examination.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenDbModal}
            leftIcon={<Database className="w-4 h-4 text-emerald-600" />}
          >
            Inspect Local Database Schema
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600 leading-relaxed">
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900">Database Layer</h4>
            <p>
              Normalized local relational tables with ACID triggers and constraints (<code className="bg-slate-200/70 px-1 py-0.5 rounded">registration_deadline &le; event_date</code>, <code className="bg-slate-200/70 px-1 py-0.5 rounded">start_time &lt; end_time</code>).
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900">Security Architecture</h4>
            <p>
              Role-level checks prevent unauthorized data leakage. All client operations pass through authenticated, validated data services.
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900">UI / UX Standards</h4>
            <p>
              Built strictly without generic AI clichés. Proper responsive breakpoints, consistent typography, accessible color contrasts, and real user feedback.
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900">Live Demonstration</h4>
            <p>
              Includes pre-configured demo users for Alex Rivera (Volunteer) and GreenRoots (Verified NGO) to immediately showcase both sides of the platform.
            </p>
          </div>
        </div>
      </Card>

    </div>
  );
};
