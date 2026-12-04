import React from 'react';
import { Opportunity } from '../../types';
import { Card } from '../common/Card';
import { StatusBadge } from '../common/StatusBadge';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { motion } from 'motion/react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Building2, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

interface OpportunityCardProps {
  opportunity: Opportunity;
  onViewDetails: (id: string) => void;
  showNgoActions?: boolean;
  onEdit?: (id: string) => void;
  onCloseOpportunity?: (id: string) => void;
}

export const OpportunityCard: React.FC<OpportunityCardProps> = ({
  opportunity,
  onViewDetails,
  showNgoActions = false,
  onEdit,
  onCloseOpportunity,
}) => {
  const isFull = opportunity.max_volunteers !== null && (opportunity.registered_count || 0) >= opportunity.max_volunteers;
  const isExpired = new Date(opportunity.registration_deadline) < new Date(new Date().toISOString().split('T')[0]);
  const isClosed = opportunity.status === 'CLOSED';
  const isDraft = opportunity.status === 'DRAFT';

  return (
    <Card 
      id={`opportunity-card-${opportunity.id}`}
      className="flex flex-col justify-between h-full group border border-slate-200/90 hover:border-slate-300"
    >
      <div>
        {/* Top Header: Category & Status */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <Badge variant="default" size="sm">
            {opportunity.category}
          </Badge>

          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            {isDraft && <StatusBadge status="DRAFT" size="sm" />}
            {isClosed && <StatusBadge status="CLOSED" size="sm" />}
            {!isDraft && !isClosed && isExpired && <StatusBadge status="EXPIRED" size="sm" />}
            {!isDraft && !isClosed && !isExpired && isFull && <StatusBadge status="FULL" size="sm" />}
            {opportunity.user_registration_status === 'REGISTERED' && (
              <StatusBadge status="REGISTERED" size="sm" />
            )}
          </div>
        </div>

        {/* Opportunity Title */}
        <h3 
          onClick={() => onViewDetails(opportunity.id)}
          className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-2 cursor-pointer leading-snug mb-2"
        >
          {opportunity.title}
        </h3>

        {/* NGO Organization Info */}
        <div className="flex items-center gap-2 mb-3 text-xs text-slate-600">
          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="font-semibold text-slate-800 truncate">
            {opportunity.ngo_name || 'Community Organization'}
          </span>
          {opportunity.ngo_is_verified && (
            <span 
              title="Verified NGO" 
              className="inline-flex items-center text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded text-[10px] font-semibold border border-emerald-200"
            >
              <ShieldCheck className="w-3 h-3 mr-0.5 text-emerald-600" />
              Verified NGO
            </span>
          )}
        </div>

        {/* Description snippet */}
        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
          {opportunity.description}
        </p>

        {/* Details Grid */}
        <div className="space-y-1.5 text-xs text-slate-600 mb-4 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-medium text-slate-700">Date:</span>
            <span>{opportunity.event_date}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-medium text-slate-700">Time:</span>
            <span>{opportunity.start_time} - {opportunity.end_time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-medium text-slate-700">Location:</span>
            <span className="truncate">{opportunity.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-medium text-slate-700">Capacity:</span>
            {opportunity.max_volunteers ? (
              <span className={isFull ? 'text-amber-700 font-semibold' : 'text-slate-700'}>
                {opportunity.registered_count || 0} / {opportunity.max_volunteers} registered
              </span>
            ) : (
              <span className="text-slate-700">Open registration (no limit)</span>
            )}
          </div>
        </div>
      </div>

      {/* Card Actions */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        {showNgoActions ? (
          <div className="flex items-center gap-2 w-full">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => onViewDetails(opportunity.id)}
            >
              Manage
            </Button>
            {onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(opportunity.id)}
              >
                Edit
              </Button>
            )}
            {onCloseOpportunity && opportunity.status !== 'CLOSED' && (
              <Button
                variant="ghost"
                size="sm"
                className="text-rose-600 hover:bg-rose-50"
                onClick={() => onCloseOpportunity(opportunity.id)}
              >
                Close
              </Button>
            )}
          </div>
        ) : (
          <Button
            variant={opportunity.user_registration_status === 'REGISTERED' ? 'secondary' : 'primary'}
            size="sm"
            className="w-full justify-between"
            onClick={() => onViewDetails(opportunity.id)}
          >
            <span>
              {opportunity.user_registration_status === 'REGISTERED'
                ? 'Registered (View Details)'
                : isClosed
                ? 'View Closed Event'
                : isFull
                ? 'View Details (Capacity Full)'
                : isExpired
                ? 'View Details (Deadline Passed)'
                : 'View & Register'}
            </span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        )}
      </div>
    </Card>
  );
};
