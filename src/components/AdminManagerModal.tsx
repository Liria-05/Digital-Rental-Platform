import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Building,
  Edit,
  Save,
  AlertTriangle,
  CheckCircle,
  Plus,
  History,
  FileCheck
} from 'lucide-react';
import {
  AccommodationListing,
  PriceVerificationStatus,
  AvailabilityStatus
} from '../types/accommodation';
import { updateListingPriceAndAvailability } from '../services/accommodationService';
import { formatKES } from '../utils/distance';

interface AdminManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  listings: AccommodationListing[];
  onRefreshListings?: () => void;
}

export const AdminManagerModal: React.FC<AdminManagerModalProps> = ({
  isOpen,
  onClose,
  listings,
}) => {
  const [selectedListing, setSelectedListing] = useState<AccommodationListing | null>(
    listings[0] || null
  );
  const [monthlyPrice, setMonthlyPrice] = useState<number>(listings[0]?.monthlyPrice || 10000);
  const [availability, setAvailability] = useState<AvailabilityStatus>(
    listings[0]?.availabilityStatus || 'available'
  );
  const [verificationStatus, setVerificationStatus] = useState<PriceVerificationStatus>(
    listings[0]?.priceVerificationStatus || 'recently_confirmed'
  );
  const [priceSource, setPriceSource] = useState<string>(
    listings[0]?.priceSource || 'Official Landlord Submission'
  );
  const [updaterName, setUpdaterName] = useState<string>('USIU-A Housing Administrator');
  const [reason, setReason] = useState<string>('Rates review and vacancy verification');
  const [saving, setSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSelectProperty = (listing: AccommodationListing) => {
    setSelectedListing(listing);
    setMonthlyPrice(listing.monthlyPrice);
    setAvailability(listing.availabilityStatus);
    setVerificationStatus(listing.priceVerificationStatus);
    setPriceSource(listing.priceSource);
    setSaveSuccess(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedListing) return;

    setSaving(true);
    setSaveSuccess(false);

    try {
      await updateListingPriceAndAvailability(
        selectedListing.listingId,
        {
          monthlyPrice,
          availabilityStatus: availability,
          priceVerificationStatus: verificationStatus,
          priceSource,
          updatedBy: updaterName,
          reason,
        },
        selectedListing
      );

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to update listing:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="relative bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-800 text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Landlord & Administrator Price Verification Portal
              </h2>
              <p className="text-xs text-slate-500">
                Audit, update rental rates, confirm availability, and flag outdated prices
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
        <div className="overflow-y-auto p-5 sm:p-7 flex flex-col md:flex-row gap-6">
          {/* Properties Selector Column */}
          <div className="w-full md:w-1/3 space-y-2 border-r md:pr-4 border-slate-200">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              Select Accommodation ({listings.length})
            </label>
            <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
              {listings.map((l) => {
                const isSelected = selectedListing?.listingId === l.listingId;
                return (
                  <button
                    key={l.listingId}
                    onClick={() => handleSelectProperty(l)}
                    className={`w-full text-left p-3 rounded-xl border text-xs transition-all ${
                      isSelected
                        ? 'border-amber-600 bg-amber-50/60 font-semibold text-slate-900 shadow-xs'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="font-bold line-clamp-1">{l.propertyName}</div>
                    <div className="flex justify-between items-center text-[11px] text-slate-500 mt-1">
                      <span>{l.neighbourhood}</span>
                      <span className="font-mono text-slate-900">{formatKES(l.monthlyPrice)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Edit Form Column */}
          <div className="w-full md:w-2/3">
            {selectedListing ? (
              <form onSubmit={handleSave} className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <span className="text-[11px] uppercase font-bold text-slate-400">
                    Currently Editing
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    {selectedListing.propertyName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedListing.physicalAddress} • {selectedListing.distanceFromUSIUA} km from USIU-A
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Monthly Rent */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Monthly Rent (KSh)
                    </label>
                    <input
                      type="number"
                      required
                      value={monthlyPrice}
                      onChange={(e) => setMonthlyPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Availability Status */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Current Room Availability
                    </label>
                    <select
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value as AvailabilityStatus)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="available">Available Rooms</option>
                      <option value="few_rooms_left">Few Rooms Left</option>
                      <option value="fully_booked">Fully Booked</option>
                      <option value="contact_landlord">Contact Landlord Directly</option>
                    </select>
                  </div>

                  {/* Verification Status */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Price Verification Status
                    </label>
                    <select
                      value={verificationStatus}
                      onChange={(e) =>
                        setVerificationStatus(e.target.value as PriceVerificationStatus)
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="recently_confirmed">Recently Confirmed</option>
                      <option value="awaiting_confirmation">Awaiting Confirmation</option>
                      <option value="price_outdated">Price Outdated (Flagged)</option>
                    </select>
                  </div>
                </div>

                {/* Price Source */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Price Verification Source
                  </label>
                  <input
                    type="text"
                    required
                    value={priceSource}
                    onChange={(e) => setPriceSource(e.target.value)}
                    placeholder="e.g. USIU-A Housing Office Inspection, Landlord Direct Submission"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                {/* Audit Information */}
                <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200/70 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                    <History className="w-4 h-4 text-amber-700" />
                    Required Audit Details (Firestore Audit Log)
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Updated By (Name or Role)
                      </label>
                      <input
                        type="text"
                        required
                        value={updaterName}
                        onChange={(e) => setUpdaterName(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Reason for Change
                      </label>
                      <input
                        type="text"
                        required
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                </div>

                {saveSuccess && (
                  <div className="flex items-center gap-2 p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 text-xs font-semibold">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span>Price and availability successfully updated and logged to Firestore audit!</span>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 bg-slate-900 hover:bg-amber-800 text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Saving...' : 'Save & Publish Updates'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <p className="text-slate-400 text-xs">Please select a property from the left</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
