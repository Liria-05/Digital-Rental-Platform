import React, { useState } from 'react';
import { AccommodationCard } from '../AccommodationCard';
import { LeafletMapView } from '../LeafletMapView';
import { AccommodationListing, FilterState } from '../../types/accommodation';
import { List, Map, Building2 } from 'lucide-react';

interface BrowsePropertiesPageProps {
  listings: AccommodationListing[];
  filteredListings: AccommodationListing[];
  filters: FilterState;
  onFilterChange: (newFilters: Partial<FilterState>) => void;
  onClearFilters: () => void;
  onViewDetails: (listing: AccommodationListing) => void;
  onToggleSave: (listingId: string) => void;
  savedListingIds: string[];
  onToggleCompare: (listing: AccommodationListing) => void;
  compareListingIds: string[];
  loading: boolean;
}

export const BrowsePropertiesPage: React.FC<BrowsePropertiesPageProps> = ({
  listings,
  filteredListings,
  filters,
  onFilterChange,
  onClearFilters,
  onViewDetails,
  onToggleSave,
  savedListingIds,
  onToggleCompare,
  compareListingIds,
  loading,
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  return (
    <div className="space-y-5 pb-12">
      {/* Clean Top Header & View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Browse Accommodations
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {filteredListings.length} {filteredListings.length === 1 ? 'property' : 'properties'} available
          </p>
        </div>

        {/* View Switcher (List vs Map) */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-auto">
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'list'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>List</span>
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'map'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>Map</span>
          </button>
        </div>
      </div>



      {/* View Presentation */}
      {viewMode === 'map' ? (
        <div>
          <LeafletMapView
            listings={filteredListings}
            onSelectListing={onViewDetails}
            selectedRadiusKm={filters.maxDistanceKm}
            onSelectRadius={(radius) => onFilterChange({ maxDistanceKm: radius })}
          />
        </div>
      ) : loading ? (
        <div className="text-center py-20">
          <div className="inline-block w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mb-3"></div>
          <p className="text-sm font-semibold text-slate-600">Loading accommodations...</p>
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-lg mx-auto shadow-xs my-6">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-3">
            <Building2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">No properties found</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4 leading-relaxed">
            No properties found in this location. Select "All Locations" to view all available listings.
          </p>
          <button
            onClick={onClearFilters}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Show All
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListings.map((listing) => (
            <AccommodationCard
              key={listing.listingId}
              listing={listing}
              onViewDetails={onViewDetails}
              onToggleSave={onToggleSave}
              isSaved={savedListingIds.includes(listing.listingId)}
              onToggleCompare={onToggleCompare}
              isCompared={compareListingIds.includes(listing.listingId)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
