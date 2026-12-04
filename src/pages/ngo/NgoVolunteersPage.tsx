import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dataService } from '../../services/dataService';
import { Registration } from '../../types';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { Skeleton } from '../../components/common/Skeleton';
import { Users, Mail, Phone, CalendarCheck2, Award } from 'lucide-react';

interface VolunteerSummary {
  id: string;
  name: string;
  email: string;
  phone?: string;
  registrationCount: number;
  opportunities: string[];
}

export const NgoVolunteersPage: React.FC = () => {
  const { user } = useAuth();
  const [volunteers, setVolunteers] = useState<VolunteerSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadVolunteers() {
      if (!user) return;
      setIsLoading(true);
      const res = await dataService.getNgoRegistrations(user.id);
      const regs = res.data || [];
      
      const map = new Map<string, VolunteerSummary>();
      for (const r of regs) {
        const existing = map.get(r.volunteer_id);
        if (existing) {
          existing.registrationCount += 1;
          if (r.opportunity?.title && !existing.opportunities.includes(r.opportunity.title)) {
            existing.opportunities.push(r.opportunity.title);
          }
        } else {
          map.set(r.volunteer_id, {
            id: r.volunteer_id,
            name: r.volunteer_name || 'Volunteer',
            email: r.volunteer_email || '',
            phone: r.volunteer_phone || undefined,
            registrationCount: 1,
            opportunities: r.opportunity?.title ? [r.opportunity.title] : [],
          });
        }
      }

      setVolunteers(Array.from(map.values()));
      setIsLoading(false);
    }
    loadVolunteers();
  }, [user?.id]);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
          <Users className="w-4 h-4" />
          <span>Community Directory</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Registered Volunteers
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Unique community participants who have signed up for your organization's initiatives.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-24 w-full" count={3} />
        </div>
      ) : volunteers.length === 0 ? (
        <EmptyState
          icon={<Users className="w-8 h-8 text-slate-400" />}
          title="No Volunteers Registered Yet"
          description="As soon as volunteers sign up for your published initiatives, their profiles will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {volunteers.map(vol => (
            <Card key={vol.id} className="p-5 border-slate-200">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{vol.name}</h3>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {vol.email}
                    </span>
                    {vol.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        {vol.phone}
                      </span>
                    )}
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {vol.registrationCount} {vol.registrationCount === 1 ? 'signup' : 'signups'}
                </span>
              </div>

              <div className="pt-3 border-t border-slate-100 text-xs">
                <span className="font-semibold text-slate-500 block mb-1">Enrolled Activities:</span>
                <div className="flex flex-wrap gap-1.5">
                  {vol.opportunities.map(oppTitle => (
                    <span key={oppTitle} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px]">
                      {oppTitle}
                    </span>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
