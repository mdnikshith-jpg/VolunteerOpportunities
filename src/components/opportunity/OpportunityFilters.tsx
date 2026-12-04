import React from 'react';
import { OpportunityFiltersState } from '../../types';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { Search, Filter, RotateCcw } from 'lucide-react';

interface OpportunityFiltersProps {
  filters: OpportunityFiltersState;
  onChange: (newFilters: OpportunityFiltersState) => void;
  onReset: () => void;
  categories: string[];
}

export const OpportunityFilters: React.FC<OpportunityFiltersProps> = ({
  filters,
  onChange,
  onReset,
  categories,
}) => {
  const handleTextChange = (field: keyof OpportunityFiltersState, value: string) => {
    onChange({ ...filters, [field]: value });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs mb-6">
      <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Filter className="w-4 h-4 text-emerald-600" />
          <span>Discover & Filter Opportunities</span>
        </div>
        <button
          onClick={onReset}
          className="text-xs text-slate-500 hover:text-emerald-700 flex items-center gap-1.5 font-medium cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear Filters</span>
        </button>
      </div>

      {/* Primary Search Input */}
      <div className="mb-4">
        <Input
          id="filter-search-input"
          placeholder="Search by title, organization, or keyword..."
          value={filters.search}
          onChange={e => handleTextChange('search', e.target.value)}
          leftIcon={<Search className="w-4 h-4 text-slate-400" />}
        />
      </div>

      {/* Filter Select Controls Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Select
          id="filter-category-select"
          label="Category"
          value={filters.category}
          onChange={e => handleTextChange('category', e.target.value)}
        >
          <option value="all">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </Select>

        <Input
          id="filter-location-input"
          label="Location"
          placeholder="City, park, or venue..."
          value={filters.location}
          onChange={e => handleTextChange('location', e.target.value)}
        />

        <Select
          id="filter-availability-select"
          label="Capacity Availability"
          value={filters.availability}
          onChange={e => handleTextChange('availability', e.target.value as any)}
        >
          <option value="all">All Opportunities</option>
          <option value="available">Spots Remaining</option>
          <option value="full">Registration Full</option>
        </Select>

        <Select
          id="filter-sort-select"
          label="Sort By"
          value={filters.sortBy}
          onChange={e => handleTextChange('sortBy', e.target.value as any)}
        >
          <option value="date_asc">Event Date (Soonest first)</option>
          <option value="date_desc">Event Date (Furthest first)</option>
          <option value="deadline_asc">Registration Deadline</option>
          <option value="title_asc">Title (A to Z)</option>
        </Select>
      </div>
    </div>
  );
};
