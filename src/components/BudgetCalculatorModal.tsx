import React, { useState, useMemo } from 'react';
import {
  X,
  Calculator,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { AccommodationListing, FurnishingStatus } from '../types/accommodation';
import { formatKES } from '../utils/distance';

interface BudgetCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  listings: AccommodationListing[];
  onSelectListing: (listing: AccommodationListing) => void;
}

export const BudgetCalculatorModal: React.FC<BudgetCalculatorModalProps> = ({
  isOpen,
  onClose,
  listings,
  onSelectListing,
}) => {
  const [monthlyBudget, setMonthlyBudget] = useState<number>(15000);
  const [preferredNeighbourhood, setPreferredNeighbourhood] = useState<string>('all');
  const [sharingPreference, setSharingPreference] = useState<'all' | 'single' | 'double_twin' | 'multi_sharing' | 'apartment'>('all');
  const [furnishingPreference, setFurnishingPreference] = useState<'all' | FurnishingStatus>('all');
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(5);
  const [sortBy, setSortBy] = useState<'best_match' | 'lowest_price' | 'closest'>('best_match');

  if (!isOpen) return null;

  // Filter and score properties
  const results = useMemo(() => {
    return listings
      .filter((p) => {
        // 1. Must fit within monthly budget
        if (p.monthlyPrice > monthlyBudget) return false;

        // 2. Neighbourhood filter
        if (preferredNeighbourhood !== 'all' && p.neighbourhood !== preferredNeighbourhood) return false;

        // 3. Distance filter
        if (p.distanceFromUSIUA > maxDistanceKm) return false;

        // 4. Furnishing filter
        if (furnishingPreference !== 'all' && p.furnishingStatus !== furnishingPreference) return false;

        // 5. Sharing preference filter
        if (sharingPreference !== 'all') {
          const hasMatchingRoom = p.roomTypes.some((room) => {
            if (sharingPreference === 'single') return room.occupants === 1;
            if (sharingPreference === 'double_twin') return room.occupants === 2;
            if (sharingPreference === 'multi_sharing') return room.occupants >= 3;
            if (sharingPreference === 'apartment') return p.accommodationCategory === 'private_accommodation';
            return true;
          });
          if (!hasMatchingRoom) return false;
        }

        return true;
      })
      .map((p) => {
        let score = 100;
        // Closer to USIU-A is better
        score -= p.distanceFromUSIUA * 8;
        return {
          ...p,
          score,
        };
      })
      .sort((a, b) => {
        if (sortBy === 'lowest_price') return a.monthlyPrice - b.monthlyPrice;
        if (sortBy === 'closest') return a.distanceFromUSIUA - b.distanceFromUSIUA;
        return b.score - a.score;
      });
  }, [
    listings,
    monthlyBudget,
    preferredNeighbourhood,
    sharingPreference,
    furnishingPreference,
    maxDistanceKm,
    sortBy,
  ]);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="relative bg-white w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-md">
              <Calculator className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Find Accommodation Within Budget
              </h2>
              <p className="text-xs text-slate-500">
                Filter properties near USIU-A matching your monthly rent
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 hover:text-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-6">
          {/* Controls Form */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4">
            {/* Monthly Budget Slider & Input */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Maximum Monthly Budget (KES)
                </label>
                <span className="text-lg font-extrabold text-slate-900">
                  {formatKES(monthlyBudget)}
                </span>
              </div>
              <input
                type="range"
                min="4000"
                max="35000"
                step="500"
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(Number(e.target.value))}
                className="w-full accent-slate-900 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium mt-1">
                <span>KSh 4,000</span>
                <span>KSh 15,000</span>
                <span>KSh 35,000</span>
              </div>
            </div>

            {/* Second row of preferences */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-200/80">
              {/* Preferred Neighbourhood */}
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Neighbourhood
                </label>
                <select
                  value={preferredNeighbourhood}
                  onChange={(e) => setPreferredNeighbourhood(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 font-medium"
                >
                  <option value="all">Any Near USIU-A</option>
                  <option value="Roysambu">Roysambu</option>
                  <option value="Thome">Thome</option>
                  <option value="Kasarani">Kasarani</option>
                  <option value="Ruaraka">Ruaraka</option>
                </select>
              </div>

              {/* Sharing Preference */}
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Room Sharing
                </label>
                <select
                  value={sharingPreference}
                  onChange={(e) => setSharingPreference(e.target.value as any)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 font-medium"
                >
                  <option value="all">Any Room Type</option>
                  <option value="single">Single Rooms (Private)</option>
                  <option value="double_twin">Double / Twin Sharing</option>
                  <option value="multi_sharing">Multi-Sharing (4/6-bed)</option>
                  <option value="apartment">Bedsitter / Studio</option>
                </select>
              </div>

              {/* Furnishing Preference */}
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Furnishing
                </label>
                <select
                  value={furnishingPreference}
                  onChange={(e) => setFurnishingPreference(e.target.value as any)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 font-medium"
                >
                  <option value="all">Any Furnishing</option>
                  <option value="fully_furnished">Fully Furnished</option>
                  <option value="semi_furnished">Semi-Furnished</option>
                  <option value="unfurnished">Unfurnished</option>
                </select>
              </div>

              {/* Max Distance */}
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Max Distance
                </label>
                <select
                  value={maxDistanceKm}
                  onChange={(e) => setMaxDistanceKm(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 font-medium"
                >
                  <option value="1">Within 1 km of Campus</option>
                  <option value="2">Within 2 km</option>
                  <option value="3">Within 3 km</option>
                  <option value="5">Within 5 km</option>
                  <option value="10">Within 10 km</option>
                </select>
              </div>
            </div>

            {/* Sort controls */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-xs">
              <span className="text-slate-500 font-medium">
                Found {results.length} properties matching your budget:
              </span>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-700">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-2 py-1 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900"
                >
                  <option value="best_match">Best Match</option>
                  <option value="lowest_price">Lowest Rent</option>
                  <option value="closest">Closest to Campus</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results List */}
          {results.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6">
              <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-2" />
              <h3 className="text-base font-bold text-slate-800">No accommodations within this budget</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Try increasing your monthly budget or expanding your distance radius from USIU-A campus.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {results.map((p) => (
                <div
                  key={p.listingId}
                  className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 hover:border-slate-400 transition-all shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  {/* Property snapshot */}
                  <div className="flex items-center gap-4 w-full md:w-auto">
                    <img
                      src={p.images[0]}
                      alt={p.propertyName}
                      className="w-18 h-18 rounded-xl object-cover shrink-0"
                    />
                    <div>
                      <h4 className="font-bold text-base text-slate-900">{p.propertyName}</h4>
                      <span className="text-xs text-slate-500 block mt-0.5">
                        {p.neighbourhood} • {p.distanceFromUSIUA} km from campus (~{p.walkingTimeMin}m walk)
                      </span>
                      <span className="text-xs text-slate-600 capitalize font-medium">
                        {p.furnishingStatus.replace('_', ' ')} • {p.roomTypes[0]?.roomName || 'Student Room'}
                      </span>
                    </div>
                  </div>

                  {/* Pricing & action */}
                  <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Monthly Rent
                      </span>
                      <span className="text-lg font-extrabold text-slate-900 block">
                        From {p.monthlyPrice.toLocaleString()}
                        <small className="text-xs font-normal text-slate-500"> /mo</small>
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        onClose();
                        onSelectListing(p);
                      }}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl transition-colors flex items-center gap-1.5 self-end md:self-auto"
                    >
                      <span>View</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
