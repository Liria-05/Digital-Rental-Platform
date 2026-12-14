import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  Footprints,
  Car,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Phone,
  Mail,
  MessageCircle,
  Wifi,
  Tv,
  ShowerHead,
  Dumbbell,
  BookOpen,
  CarFront,
  Zap,
  Utensils,
  Check,
  Bed,
  Users,
  Layers,
  History,
  Lock,
  Calendar,
  Share2
} from 'lucide-react';
import { AccommodationListing, PriceAuditRecord, RoomType } from '../types/accommodation';
import { formatKES } from '../utils/distance';
import { fetchPriceAudits } from '../services/accommodationService';

interface PropertyDetailModalProps {
  listing: AccommodationListing | null;
  onClose: () => void;
  onToggleSave?: (listingId: string) => void;
  isSaved?: boolean;
  onToggleCompare?: (listing: AccommodationListing) => void;
  isCompared?: boolean;
  onOpenAdminEdit?: (listing: AccommodationListing) => void;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  listing,
  onClose,
  onOpenAdminEdit,
}) => {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedRoom, setSelectedRoom] = useState<RoomType | null>(null);
  const [auditHistory, setAuditHistory] = useState<PriceAuditRecord[]>([]);
  const [showAudits, setShowAudits] = useState(false);
  const [loadingAudits, setLoadingAudits] = useState(false);

  useEffect(() => {
    if (listing) {
      setSelectedImageIdx(0);
      setSelectedRoom(listing.roomTypes[0] || null);
      // Fetch audits
      setLoadingAudits(true);
      fetchPriceAudits(listing.listingId)
        .then((records) => setAuditHistory(records))
        .finally(() => setLoadingAudits(false));
    }
  }, [listing]);

  if (!listing) return null;

  // Icon mapping for amenities
  const getAmenityIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('wi-fi') || lower.includes('internet')) return <Wifi className="w-4 h-4 text-amber-600" />;
    if (lower.includes('security') || lower.includes('guard') || lower.includes('cctv')) return <ShieldCheck className="w-4 h-4 text-emerald-600" />;
    if (lower.includes('water') || lower.includes('shower')) return <ShowerHead className="w-4 h-4 text-blue-600" />;
    if (lower.includes('gym') || lower.includes('fitness')) return <Dumbbell className="w-4 h-4 text-orange-600" />;
    if (lower.includes('study') || lower.includes('library')) return <BookOpen className="w-4 h-4 text-indigo-600" />;
    if (lower.includes('generator') || lower.includes('power')) return <Zap className="w-4 h-4 text-yellow-600" />;
    if (lower.includes('kitchen') || lower.includes('meal') || lower.includes('dining')) return <Utensils className="w-4 h-4 text-rose-600" />;
    if (lower.includes('parking')) return <CarFront className="w-4 h-4 text-slate-600" />;
    return <Check className="w-4 h-4 text-amber-600" />;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="relative bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Sticky Header Bar */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-white/95 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
              {listing.accommodationCategory === 'student_hostel' ? 'Student Hostel' : 'Private Accommodation'}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-7">
          {/* Photos Gallery */}
          <div className="space-y-3">
            <div className="aspect-16/9 sm:aspect-21/9 rounded-2xl overflow-hidden bg-slate-900 relative">
              <img
                src={listing.images[selectedImageIdx] || listing.images[0]}
                alt={listing.propertyName}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-2.5 py-1 rounded-lg backdrop-blur-md font-medium">
                Photo {selectedImageIdx + 1} of {listing.images.length}
              </div>
            </div>

            {/* Thumbnail selector */}
            {listing.images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {listing.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`shrink-0 w-20 h-14 rounded-xl overflow-hidden border-2 transition-all ${
                      selectedImageIdx === idx ? 'border-amber-600 scale-95' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Verified Distance Header */}
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {listing.propertyName}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-600 mt-2">
              <span className="flex items-center gap-1 font-semibold text-slate-900">
                <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
                {listing.neighbourhood}
              </span>
              <span>•</span>
              <span className="text-slate-700">{listing.physicalAddress}</span>
            </div>
            {listing.landmark && (
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Landmark: <span className="text-slate-800">{listing.landmark}</span>
              </p>
            )}

            {/* Verified Campus Distance Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200/70">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-amber-800 block">
                    Straight-Line (Haversine)
                  </span>
                  <span className="font-extrabold text-slate-900 text-sm">
                    {listing.distanceFromUSIUA} km from USIU-A
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <Footprints className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-emerald-800 block">
                    Walking Route
                  </span>
                  <span className="font-extrabold text-slate-900 text-sm">
                    {listing.walkingDistanceKm} km (~{listing.walkingTimeMin} mins walk)
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center shrink-0">
                  <Car className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-blue-800 block">
                    Boda / Matatu Route
                  </span>
                  <span className="font-extrabold text-slate-900 text-sm">
                    {listing.drivingDistanceKm} km (~{listing.drivingTimeMin} mins)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Price Verification Banner */}
          {listing.priceVerificationStatus === 'recently_confirmed' ? (
            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-emerald-900 text-xs">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-bold text-sm block">Price Verified as of {listing.priceVerifiedAt}</span>
                  <span className="text-emerald-700">Source: {listing.priceSource}</span>
                </div>
              </div>
              <button
                onClick={() => setShowAudits(!showAudits)}
                className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline self-end sm:self-auto"
              >
                {showAudits ? 'Hide Price Audit' : 'View Price Audit Trail'}
              </button>
            </div>
          ) : (
            <div className="bg-amber-50 border border-amber-300 p-4 rounded-2xl flex items-start gap-3 text-amber-900 text-xs">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-sm block">Price Needs Confirmation</span>
                <p className="mt-0.5 text-amber-800">
                  Please call 0743572697 or email boniellaigiraneza@gmail.com using the buttons below to confirm current rental rates and room booking availability.
                </p>
              </div>
            </div>
          )}

          {/* Price Audit Trail Box */}
          {showAudits && (
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <History className="w-4 h-4 text-slate-500" />
                Price & Availability Verification History
              </h4>
              {auditHistory.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Initial verification on file: {listing.priceVerifiedAt} ({listing.priceSource}). No subsequent modifications recorded.
                </p>
              ) : (
                <div className="space-y-2 text-xs">
                  {auditHistory.map((a) => (
                    <div key={a.auditId} className="bg-white p-2.5 rounded-xl border border-slate-200 text-slate-700">
                      <div className="flex justify-between font-semibold">
                        <span>Updated by {a.updatedBy}</span>
                        <span className="text-slate-400">{new Date(a.timestamp).toLocaleDateString()}</span>
                      </div>
                      <p className="text-slate-600 mt-1">{a.reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Description */}
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-2">About This Property</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{listing.description}</p>
          </div>

          {/* Room Categories & Configurations */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Bed className="w-5 h-5 text-amber-600" />
                Available Room Types & Pricing
              </h3>
              <span className="text-xs text-slate-500">
                Select a room type to view details
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {listing.roomTypes.map((room) => {
                const isSelected = selectedRoom?.roomTypeId === room.roomTypeId;
                return (
                  <div
                    key={room.roomTypeId}
                    onClick={() => setSelectedRoom(room)}
                    className={`cursor-pointer rounded-2xl p-4 border-2 transition-all ${
                      isSelected
                        ? 'border-amber-600 bg-amber-50/40 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-slate-900">{room.roomName}</h4>
                          {isSelected && (
                            <span className="bg-amber-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded">
                              Selected
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          {room.occupants === 1
                            ? 'Single Occupancy'
                            : `${room.occupants} Students Sharing`}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="text-base font-extrabold text-slate-900">
                          From {room.pricePerPerson.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-slate-500 block font-medium">
                          / month
                        </span>
                      </div>
                    </div>

                    {/* Room Specifics Matrix */}
                    <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
                      <div>
                        <span className="text-slate-400 text-[10px] block uppercase">Bed & Setup</span>
                        <span className="font-medium">{room.bedType}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] block uppercase">Bathroom</span>
                        <span className="font-medium capitalize">{room.bathroomType} Bathroom</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] block uppercase">Kitchen Arrangement</span>
                        <span className="font-medium capitalize">
                          {room.kitchenType.replace('_', ' ')}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] block uppercase">Status</span>
                        <span className="font-bold text-emerald-700">Available</span>
                      </div>
                    </div>

                    {/* Quick features checklist */}
                    <div className="flex flex-wrap gap-2 mt-3 text-[11px] text-slate-600">
                      {room.hasStudyDesk && (
                        <span className="bg-slate-100 px-2 py-0.5 rounded font-medium text-slate-700">
                          ✓ Personal Study Desk
                        </span>
                      )}
                      {room.hasWardrobe && (
                        <span className="bg-slate-100 px-2 py-0.5 rounded font-medium text-slate-700">
                          ✓ Wardrobe
                        </span>
                      )}
                      {room.hasBalcony && (
                        <span className="bg-slate-100 px-2 py-0.5 rounded font-medium text-slate-700">
                          ✓ Private Balcony
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Furnishing Checklist */}
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Furnishings & Inventory Provided</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              {listing.furnishingDetails.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Amenities Grid */}
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-3">Confirmed Property Facilities & Amenities</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 text-xs">
              {listing.amenities.map((amenity) => (
                <div
                  key={amenity}
                  className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200/90 bg-white"
                >
                  {getAmenityIcon(amenity)}
                  <span className="font-medium text-slate-800">{amenity}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Direct Booking & Inquiries Bar */}
        <div className="px-5 py-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-600">
            <span className="font-semibold text-slate-700 block">Direct Booking & Student Inquiries:</span>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-0.5">
              <a href="tel:0743572697" className="font-mono font-bold text-slate-900 text-sm hover:text-amber-700">
                0743572697
              </a>
              <span className="text-slate-300 hidden sm:inline">•</span>
              <a href="mailto:boniellaigiraneza@gmail.com" className="text-slate-600 hover:text-amber-700 font-medium">
                boniellaigiraneza@gmail.com
              </a>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <a
              href="tel:0743572697"
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors"
            >
              <Phone className="w-4 h-4" />
              Call 0743572697
            </a>
            <a
              href={`https://wa.me/254743572697?text=Hello%2C%20I%20am%20inquiring%20about%20booking%20at%20${encodeURIComponent(listing.propertyName)}.`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
            <a
              href={`mailto:boniellaigiraneza@gmail.com?subject=Booking Inquiry: ${encodeURIComponent(listing.propertyName)}&body=Hello%2C%20I%20am%20interested%20in%20booking%20at%20${encodeURIComponent(listing.propertyName)}.`}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-semibold text-xs transition-colors"
            >
              <Mail className="w-4 h-4 text-slate-600" />
              Email
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
