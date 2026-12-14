import React from 'react';
import {
  X,
  Scale,
  Check,
  Minus,
  Footprints,
  ShieldCheck,
  Trash2,
  ExternalLink
} from 'lucide-react';
import { AccommodationListing } from '../types/accommodation';
import { formatKES } from '../utils/distance';

interface ComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  properties: AccommodationListing[];
  onRemoveProperty: (listingId: string) => void;
  onViewProperty: (listing: AccommodationListing) => void;
}

export const ComparisonModal: React.FC<ComparisonModalProps> = ({
  isOpen,
  onClose,
  properties,
  onRemoveProperty,
  onViewProperty,
}) => {
  if (!isOpen) return null;

  const hasFacility = (listing: AccommodationListing, keyword: string) => {
    return listing.amenities.some((a) => a.toLowerCase().includes(keyword.toLowerCase()));
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="relative bg-white w-full max-w-6xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Compare Accommodations ({properties.length}/4)
              </h2>
              <p className="text-xs text-slate-500">
                Side-by-side comparison of rent, distance, and amenities near USIU-A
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
        <div className="overflow-x-auto p-4 sm:p-6">
          {properties.length === 0 ? (
            <div className="text-center py-16">
              <Scale className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-700">No properties selected for comparison</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Click the compare icon on any accommodation card to select up to 4 hostels or apartments to evaluate side-by-side.
              </p>
            </div>
          ) : (
            <div className="min-w-[760px]">
              {/* Properties Cards Top Row */}
              <div className="grid grid-cols-5 gap-3 pb-6 border-b border-slate-200">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider self-end pb-2">
                  Key Metrics
                </div>

                {properties.map((p) => {
                  return (
                    <div
                      key={p.listingId}
                      className="bg-slate-50 rounded-2xl p-3 border border-slate-200 flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative aspect-16/10 rounded-xl overflow-hidden mb-2 bg-slate-200">
                          <img
                            src={p.images[0]}
                            alt={p.propertyName}
                            className="w-full h-full object-cover"
                          />
                          <button
                            onClick={() => onRemoveProperty(p.listingId)}
                            className="absolute top-1.5 right-1.5 p-1 bg-black/60 hover:bg-rose-600 text-white rounded-lg transition-colors"
                            title="Remove from comparison"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <h4 className="font-bold text-xs text-slate-900 line-clamp-2">{p.propertyName}</h4>
                        <span className="text-[11px] text-amber-700 font-medium block mt-0.5">
                          {p.neighbourhood}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          onClose();
                          onViewProperty(p);
                        }}
                        className="mt-3 w-full bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold py-1.5 rounded-lg transition-colors flex items-center justify-center gap-1"
                      >
                        <span>View Details</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}

                {/* Empty slots placeholders */}
                {Array.from({ length: 4 - properties.length }).map((_, idx) => (
                  <div
                    key={idx}
                    className="border-2 border-dashed border-slate-200 rounded-2xl p-4 flex flex-col items-center justify-center text-center text-slate-400 text-xs"
                  >
                    <span>+ Add property to compare</span>
                  </div>
                ))}
              </div>

              {/* Rows Comparison Matrix */}
              <div className="divide-y divide-slate-100 text-xs">
                {/* Distance From USIU-A */}
                <div className="grid grid-cols-5 py-3 items-center">
                  <span className="font-bold text-slate-700">Distance from USIU-A</span>
                  {properties.map((p) => (
                    <div key={p.listingId} className="px-2">
                      <strong className="text-slate-900">{p.distanceFromUSIUA} km</strong>
                      <span className="text-[11px] text-emerald-700 block">
                        🚶 {p.walkingTimeMin}m walk ({p.walkingDistanceKm} km)
                      </span>
                    </div>
                  ))}
                </div>

                {/* Monthly Rent */}
                <div className="grid grid-cols-5 py-3 items-center bg-slate-50/50">
                  <span className="font-bold text-slate-700">Monthly Rent</span>
                  {properties.map((p) => (
                    <div key={p.listingId} className="px-2 font-extrabold text-sm text-slate-900">
                      From {p.monthlyPrice.toLocaleString()}
                      <span className="text-[10px] font-normal text-slate-500 block">
                        / month
                      </span>
                    </div>
                  ))}
                </div>

                {/* Accommodation Category */}
                <div className="grid grid-cols-5 py-3 items-center">
                  <span className="font-bold text-slate-700">Category</span>
                  {properties.map((p) => (
                    <div key={p.listingId} className="px-2 capitalize text-slate-800 font-medium">
                      {p.accommodationCategory.replace('_', ' ')}
                    </div>
                  ))}
                </div>

                {/* Furnishing */}
                <div className="grid grid-cols-5 py-3 items-center bg-slate-50/50">
                  <span className="font-bold text-slate-700">Furnishing</span>
                  {properties.map((p) => (
                    <div key={p.listingId} className="px-2 capitalize text-slate-800 font-medium">
                      {p.furnishingStatus.replace('_', ' ')}
                    </div>
                  ))}
                </div>

                {/* Wi-Fi */}
                <div className="grid grid-cols-5 py-3 items-center">
                  <span className="font-bold text-slate-700">Wi-Fi Internet</span>
                  {properties.map((p) => (
                    <div key={p.listingId} className="px-2">
                      {hasFacility(p, 'wi-fi') || hasFacility(p, 'internet') ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Minus className="w-4 h-4 text-slate-300" />
                      )}
                    </div>
                  ))}
                </div>

                {/* 24-hr Security & CCTV */}
                <div className="grid grid-cols-5 py-3 items-center bg-slate-50/50">
                  <span className="font-bold text-slate-700">Security & CCTV</span>
                  {properties.map((p) => (
                    <div key={p.listingId} className="px-2">
                      {hasFacility(p, 'security') || hasFacility(p, 'cctv') ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Minus className="w-4 h-4 text-slate-300" />
                      )}
                    </div>
                  ))}
                </div>

                {/* Water Supply */}
                <div className="grid grid-cols-5 py-3 items-center">
                  <span className="font-bold text-slate-700">Constant Water</span>
                  {properties.map((p) => (
                    <div key={p.listingId} className="px-2">
                      {hasFacility(p, 'water') || hasFacility(p, 'borehole') ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Minus className="w-4 h-4 text-slate-300" />
                      )}
                    </div>
                  ))}
                </div>

                {/* Study Facilities */}
                <div className="grid grid-cols-5 py-3 items-center bg-slate-50/50">
                  <span className="font-bold text-slate-700">Study Facilities</span>
                  {properties.map((p) => (
                    <div key={p.listingId} className="px-2">
                      {hasFacility(p, 'study') || hasFacility(p, 'library') ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Minus className="w-4 h-4 text-slate-300" />
                      )}
                    </div>
                  ))}
                </div>

                {/* Meals */}
                <div className="grid grid-cols-5 py-3 items-center">
                  <span className="font-bold text-slate-700">Meals / Dining</span>
                  {properties.map((p) => (
                    <div key={p.listingId} className="px-2">
                      {hasFacility(p, 'meal') || hasFacility(p, 'cafeteria') || hasFacility(p, 'dining') ? (
                        <span className="text-emerald-700 font-semibold">Available</span>
                      ) : (
                        <span className="text-slate-400">Self-catering</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
