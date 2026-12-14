import React from 'react';
import { X, Bookmark, ExternalLink, Trash2, Footprints } from 'lucide-react';
import { AccommodationListing } from '../types/accommodation';
import { formatKES } from '../utils/distance';

interface SavedPropertiesModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedListings: AccommodationListing[];
  onRemoveSaved: (listingId: string) => void;
  onViewDetails: (listing: AccommodationListing) => void;
}

export const SavedPropertiesModal: React.FC<SavedPropertiesModalProps> = ({
  isOpen,
  onClose,
  savedListings,
  onRemoveSaved,
  onViewDetails,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="relative bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Bookmark className="w-4 h-4 fill-current" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Saved Accommodations ({savedListings.length})
              </h2>
              <p className="text-xs text-slate-500">Your shortlisted hostels and apartments near USIU-A</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 hover:text-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-4 sm:p-6">
          {savedListings.length === 0 ? (
            <div className="text-center py-16">
              <Bookmark className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-700">No saved properties yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                Click the bookmark icon on any hostel or apartment card to save it to your shortlist.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {savedListings.map((p) => {
                return (
                  <div
                    key={p.listingId}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200 gap-3 hover:border-amber-300 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={p.images[0]}
                        alt={p.propertyName}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{p.propertyName}</h4>
                        <span className="text-xs text-slate-500 block">
                          {p.neighbourhood} • {p.distanceFromUSIUA} km from campus (~{p.walkingTimeMin}m walk)
                        </span>
                        <span className="text-xs font-extrabold text-slate-900 mt-0.5 block">
                          From {p.monthlyPrice.toLocaleString()}
                          <small className="text-slate-500 font-normal"> / month</small>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto w-full sm:w-auto justify-end">
                      <button
                        onClick={() => {
                          onClose();
                          onViewDetails(p);
                        }}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                      >
                        <span>View</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => onRemoveSaved(p.listingId)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                        title="Remove from saved"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
