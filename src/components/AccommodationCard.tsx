import React from 'react';
import {
  MapPin,
  Footprints,
  Car,
  Bookmark,
  Scale,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  Users,
  Wifi,
  Bed,
  Layers,
  ChevronRight,
  Info
} from 'lucide-react';
import { AccommodationListing } from '../types/accommodation';
import { formatKES } from '../utils/distance';

interface AccommodationCardProps {
  listing: AccommodationListing;
  onViewDetails: (listing: AccommodationListing) => void;
  onToggleSave: (listingId: string) => void;
  isSaved: boolean;
  onToggleCompare: (listing: AccommodationListing) => void;
  isCompared: boolean;
}

export const AccommodationCard: React.FC<AccommodationCardProps> = ({
  listing,
  onViewDetails,
  onToggleSave,
  isSaved,
  onToggleCompare,
  isCompared,
}) => {
  // Format furnishing label
  const furnishingLabel =
    listing.furnishingStatus === 'fully_furnished'
      ? 'Fully Furnished'
      : listing.furnishingStatus === 'semi_furnished'
      ? 'Semi-Furnished'
      : 'Unfurnished';

  // Availability styling (without room counts)
  const availabilityBadge = () => {
    switch (listing.availabilityStatus) {
      case 'available':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Available
          </span>
        );
      case 'few_rooms_left':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Few Rooms Left
          </span>
        );
      case 'fully_booked':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
            Fully Booked
          </span>
        );
      case 'contact_landlord':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            <Info className="w-3 h-3" />
            Contact Landlord
          </span>
        );
    }
  };

  // Primary room type summary
  const primaryRoom = listing.roomTypes[0];

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 hover:border-amber-300 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden">
      {/* Top Image Section */}
      <div className="relative aspect-16/10 overflow-hidden bg-slate-100">
        <img
          src={listing.images[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80'}
          alt={listing.propertyName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

        {/* Top Badges & Quick Action Buttons */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-black/40 backdrop-blur-md p-1 rounded-xl border border-white/20">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(listing);
            }}
            title={isCompared ? 'Remove from compare' : 'Add to compare'}
            className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
              isCompared
                ? 'bg-blue-600 text-white'
                : 'text-white/90 hover:text-white hover:bg-white/20'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(listing.listingId);
            }}
            title={isSaved ? 'Saved in favourites' : 'Save to favourites'}
            className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
              isSaved
                ? 'bg-amber-600 text-white'
                : 'text-white/90 hover:text-white hover:bg-white/20'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom Image Overlay: Neighbourhood & Distance */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-xs">
          <div className="flex items-center gap-1.5 font-medium drop-shadow-md">
            <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="font-semibold text-amber-100">{listing.neighbourhood}</span>
            <span className="text-white/80">•</span>
            <span>{listing.distanceFromUSIUA} km from USIU-A</span>
          </div>
          {listing.walkingTimeMin && (
            <div className="flex items-center gap-1 bg-black/40 backdrop-blur-md px-2 py-0.5 rounded-md text-[11px] font-medium border border-white/10">
              <Footprints className="w-3 h-3 text-emerald-300" />
              <span>{listing.walkingTimeMin}m walk</span>
            </div>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Title & Category */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <h3 className="font-bold text-base text-slate-900 group-hover:text-amber-800 transition-colors line-clamp-1">
                {listing.propertyName}
              </h3>
              <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                <span className="capitalize font-medium text-slate-600">
                  {listing.accommodationCategory === 'student_hostel' ? 'Student Hostel' : 'Private Accommodation'}
                </span>
                <span>•</span>
                <span>{primaryRoom ? primaryRoom.roomName : 'Various Room Types'}</span>
              </p>
            </div>
            {availabilityBadge()}
          </div>

          {/* Pricing */}
          <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-100 mb-3">
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-extrabold text-slate-900">
                From {listing.monthlyPrice.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-slate-500">/ month</span>
            </div>
          </div>

          {/* Key Facilities / Amenities Preview */}
          <div className="space-y-1.5 mb-3 text-xs text-slate-600">
            <div className="flex items-center gap-1.5 text-slate-700 font-medium">
              <Bed className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span>{furnishingLabel}</span>
              <span className="text-slate-300">•</span>
              <span className="truncate">
                {listing.furnishingDetails[0] || 'Standard room furnishings included'}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {listing.amenities.slice(0, 4).map((amenity) => (
                <span
                  key={amenity}
                  className="inline-flex items-center gap-1 text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium"
                >
                  <span className="w-1 h-1 rounded-full bg-amber-500"></span>
                  {amenity}
                </span>
              ))}
              {listing.amenities.length > 4 && (
                <span className="text-[10px] text-slate-500 font-medium self-center">
                  +{listing.amenities.length - 4} more
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-2 flex items-center gap-2">
          <button
            onClick={() => onViewDetails(listing)}
            className="flex-1 flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-amber-800 text-white font-semibold text-xs py-2.5 px-3 rounded-xl transition-colors shadow-xs"
          >
            <span>View Full Details</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onToggleSave(listing.listingId)}
            className={`p-2.5 rounded-xl border text-xs font-semibold transition-colors ${
              isSaved
                ? 'bg-amber-50 border-amber-300 text-amber-700'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
            title={isSaved ? 'Remove from Saved' : 'Save Property'}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current text-amber-600' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
};
