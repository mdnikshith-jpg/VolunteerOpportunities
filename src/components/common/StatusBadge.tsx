import React from 'react';
import { OpportunityStatus, RegistrationStatus } from '../../types';
import { Badge } from './Badge';
import { CheckCircle, AlertCircle, Clock, ShieldCheck, XCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: OpportunityStatus | RegistrationStatus | 'VERIFIED_NGO' | 'FULL' | 'EXPIRED';
  className?: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '', size = 'md' }) => {
  switch (status) {
    case 'PUBLISHED':
      return (
        <Badge variant="primary" size={size} icon={<CheckCircle className="w-3.5 h-3.5 text-emerald-600" />} className={className}>
          Published
        </Badge>
      );
    case 'DRAFT':
      return (
        <Badge variant="warning" size={size} icon={<Clock className="w-3.5 h-3.5 text-amber-600" />} className={className}>
          Draft
        </Badge>
      );
    case 'CLOSED':
      return (
        <Badge variant="neutral" size={size} icon={<XCircle className="w-3.5 h-3.5 text-slate-500" />} className={className}>
          Closed
        </Badge>
      );
    case 'REGISTERED':
      return (
        <Badge variant="primary" size={size} icon={<CheckCircle className="w-3.5 h-3.5 text-emerald-600" />} className={className}>
          Registered
        </Badge>
      );
    case 'CANCELLED':
      return (
        <Badge variant="danger" size={size} icon={<XCircle className="w-3.5 h-3.5 text-rose-600" />} className={className}>
          Cancelled
        </Badge>
      );
    case 'VERIFIED_NGO':
      return (
        <Badge variant="primary" size={size} icon={<ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />} className={`bg-emerald-100/70 border-emerald-300 text-emerald-900 font-semibold ${className}`}>
          Verified NGO
        </Badge>
      );
    case 'FULL':
      return (
        <Badge variant="warning" size={size} icon={<AlertCircle className="w-3.5 h-3.5 text-amber-700" />} className={`bg-amber-100 border-amber-300 text-amber-900 ${className}`}>
          Registration Full
        </Badge>
      );
    case 'EXPIRED':
      return (
        <Badge variant="neutral" size={size} icon={<Clock className="w-3.5 h-3.5 text-slate-500" />} className={className}>
          Registration Closed
        </Badge>
      );
    default:
      return null;
  }
};
