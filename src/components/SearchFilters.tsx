import React, { useState } from 'react';
import {
  Search,
  MapPin,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  ChevronDown,
  ShieldCheck,
  CheckCircle2,
  DollarSign
} from 'lucide-react';
import { FilterState, AccommodationCategory, FurnishingStatus } from '../types/accommodation';

interface SearchFiltersProps {
  filters: FilterState;
  onFilterChange: (filters: Partial<FilterState>) => void;
  onClearFilters: () => void;
  totalResultsCount: number;
}

const NEIGHBOURHOODS = [
  'All Neighbourhoods',
  'USIU Road',
  'Mirema',
  'Roysambu',
  'Thome',
  'Garden Estate',
  'Kasarani',
  'Ruaraka',
  'Lumumba Drive',
];

const BUDGET_PRESETS = [
  { label: 'All Budgets', min: null, max: null },
  { label: 'Below KSh 5,000', min: null, max: 5000 },
  { label: 'KSh 5,000–8,000', min: 5000, max: 8000 },
  { label: 'KSh 8,001–10,000', min: 8001, max: 10000 },
  { label: 'KSh 10,001–15,000', min: 10001, max: 15000 },
  { label: 'KSh 15,001–20,000', min: 15001, max: 20000 },
  { label: 'KSh 20,001–25,000', min: 20001, max: 25000 },
  { label: 'KSh 25,001–30,000', min: 25001, max: 30000 },
  { label: 'Above KSh 30,000', min: 30001, max: null },
];

const DISTANCE_OPTIONS = [
  { label: 'Any Distance', value: null },
  { label: 'Within 500 m', value: 0.5 },
  { label: 'Within 1 km', value: 1 },
  { label: 'Within 2 km', value: 2 },
  { label: 'Within 3 km', value: 3 },
  { label: 'Within 5 km', value: 5 },
  { label: 'Within 10 km', value: 10 },
];

export const SearchFilters: React.FC<SearchFiltersProps> = ({
  filters,
  onFilterChange,
  onClearFilters,
  totalResultsCount,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Check which preset is active
  const isPresetActive = (preset: typeof BUDGET_PRESETS[0]) => {
    return filters.minMonthlyBudget === preset.min && filters.maxMonthlyBudget === preset.max;
  };

  const handleApplyBudgetPreset = (preset: typeof BUDGET_PRESETS[0]) => {
    onFilterChange({
      minMonthlyBudget: preset.min,
      maxMonthlyBudget: preset.max,
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6 mb-8">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 mb-5 border-b border-slate-100 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-600"></span>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Find Accommodation Near USIU-A
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Search verified student hostels, bedsitters and private apartments around USIU Road, Roysambu, Mirema & Thome.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            {totalResultsCount} {totalResultsCount === 1 ? 'Property' : 'Properties'} Found
          </span>
          <button
            onClick={onClearFilters}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-amber-700 px-3 py-1.5 rounded-lg hover:bg-amber-50/50 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear Filters
          </button>
        </div>
      </div>

      {/* Primary Search Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 mb-4">
        {/* Keyword / Property Name */}
        <div className="md:col-span-5 relative">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Hostel or Apartment Name
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.searchQuery}
              onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
              placeholder="e.g. Qwetu, Priwanna, Topace, Aberdare..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50/70 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-600 transition-all placeholder:text-slate-400 font-medium"
            />
          </div>
        </div>

        {/* Neighbourhood */}
        <div className="md:col-span-4">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Neighbourhood Area
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={filters.neighbourhood}
              onChange={(e) => onFilterChange({ neighbourhood: e.target.value })}
              className="w-full pl-9 pr-8 py-2 text-sm bg-slate-50/70 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-600 transition-all font-medium appearance-none cursor-pointer"
            >
              {NEIGHBOURHOODS.map((item) => (
                <option key={item} value={item === 'All Neighbourhoods' ? 'all' : item}>
                  {item}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Distance from USIU-A */}
        <div className="md:col-span-3">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Distance from USIU-A
          </label>
          <div className="relative">
            <select
              value={filters.maxDistanceKm === null ? 'all' : String(filters.maxDistanceKm)}
              onChange={(e) =>
                onFilterChange({
                  maxDistanceKm: e.target.value === 'all' ? null : Number(e.target.value),
                })
              }
              className="w-full px-3 py-2 text-sm bg-slate-50/70 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-600 transition-all font-medium appearance-none cursor-pointer"
            >
              {DISTANCE_OPTIONS.map((opt) => (
                <option key={opt.label} value={opt.value === null ? 'all' : opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Quick Budget Filters in KES */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
            <span>Quick Budget Filter (KES / Month)</span>
            <span className="text-slate-400 font-normal lowercase">(Per Person or Unit)</span>
          </label>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Custom:</span>
            <input
              type="number"
              placeholder="Min KSh"
              value={filters.minMonthlyBudget ?? ''}
              onChange={(e) =>
                onFilterChange({
                  minMonthlyBudget: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="w-24 px-2 py-1 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
            <span>–</span>
            <input
              type="number"
              placeholder="Max KSh"
              value={filters.maxMonthlyBudget ?? ''}
              onChange={(e) =>
                onFilterChange({
                  maxMonthlyBudget: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="w-24 px-2 py-1 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* Preset Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {BUDGET_PRESETS.map((preset) => {
            const active = isPresetActive(preset);
            return (
              <button
                key={preset.label}
                onClick={() => handleApplyBudgetPreset(preset)}
                className={`whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  active
                    ? 'bg-amber-600 text-white font-semibold shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Secondary Quick Category & Sharing Toggles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
        {/* Accommodation Category */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Category
          </label>
          <select
            value={filters.accommodationCategory}
            onChange={(e) =>
              onFilterChange({
                accommodationCategory: e.target.value as 'all' | AccommodationCategory,
              })
            }
            className="w-full px-3 py-1.5 text-xs bg-slate-50 hover:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-medium cursor-pointer"
          >
            <option value="all">All Categories</option>
            <option value="student_hostel">Student Hostels</option>
            <option value="private_accommodation">Private Accommodation</option>
          </select>
        </div>

        {/* Room Sharing Preference */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Room Type / Sharing
          </label>
          <select
            value={filters.roomSharing}
            onChange={(e) =>
              onFilterChange({
                roomSharing: e.target.value as FilterState['roomSharing'],
              })
            }
            className="w-full px-3 py-1.5 text-xs bg-slate-50 hover:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-medium cursor-pointer"
          >
            <option value="all">All Room Types</option>
            <option value="single">Single Rooms (Private)</option>
            <option value="double_twin">Double / Twin Sharing</option>
            <option value="multi_sharing">Multi-Sharing (4/6/8 Beds)</option>
            <option value="apartment">Bedsitter / 1-Bed Apartment</option>
          </select>
        </div>

        {/* Furnishing Preference */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Furnishing
          </label>
          <select
            value={filters.furnishing}
            onChange={(e) =>
              onFilterChange({
                furnishing: e.target.value as 'all' | FurnishingStatus,
              })
            }
            className="w-full px-3 py-1.5 text-xs bg-slate-50 hover:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-medium cursor-pointer"
          >
            <option value="all">Any Furnishing</option>
            <option value="fully_furnished">Fully Furnished</option>
            <option value="semi_furnished">Semi-Furnished</option>
            <option value="unfurnished">Unfurnished</option>
          </select>
        </div>

        {/* Pricing Period / Availability */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Pricing Term
          </label>
          <select
            value={filters.pricingPeriod}
            onChange={(e) =>
              onFilterChange({
                pricingPeriod: e.target.value as 'all' | 'monthly' | 'semester',
              })
            }
            className="w-full px-3 py-1.5 text-xs bg-slate-50 hover:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-medium cursor-pointer"
          >
            <option value="all">Both Monthly & Semester</option>
            <option value="monthly">Monthly Rent Only</option>
            <option value="semester">Semester Packages Available</option>
          </select>
        </div>
      </div>

      {/* Checkboxes row: Available only, USIU Recommended only */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 mt-3 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
            <input
              type="checkbox"
              checked={filters.availability === 'available_only'}
              onChange={(e) =>
                onFilterChange({
                  availability: e.target.checked ? 'available_only' : 'all',
                })
              }
              className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4 cursor-pointer"
            />
            <span>Show Available Rooms Only</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
            <input
              type="checkbox"
              checked={filters.universityRecommendedOnly}
              onChange={(e) =>
                onFilterChange({
                  universityRecommendedOnly: e.target.checked,
                })
              }
              className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4 cursor-pointer"
            />
            <span className="flex items-center gap-1 text-amber-900 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
              USIU-A Recommended Hostels
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
            <input
              type="checkbox"
              checked={filters.verifiedOnly}
              onChange={(e) =>
                onFilterChange({
                  verifiedOnly: e.target.checked,
                })
              }
              className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
            />
            <span className="flex items-center gap-1 text-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Verified Listings Only
            </span>
          </label>
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium">Sort By:</span>
          <select
            value={filters.sortBy}
            onChange={(e) =>
              onFilterChange({
                sortBy: e.target.value as FilterState['sortBy'],
              })
            }
            className="px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium cursor-pointer"
          >
            <option value="distance_asc">Closest to USIU-A Campus</option>
            <option value="price_asc">Lowest Monthly Price</option>
            <option value="price_desc">Highest Monthly Price</option>
            <option value="rating_desc">Highest Rating</option>
          </select>
        </div>
      </div>
    </div>
  );
};
